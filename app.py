import os
import secrets
import sqlite3
from collections.abc import Mapping
from datetime import timedelta
from pathlib import Path
from typing import cast

from flask import Flask, abort, g, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.wrappers import Response

QUESTIONS = (
    ("2, 4, 8, 16", 32, "Double the previous number."),
    ("3, 7, 11, 15", 19, "Add four each time."),
    ("1, 4, 9, 16", 25, "These are consecutive squares. Five squared is 25."),
    ("30, 25, 20, 15", 10, "Subtract five each time."),
    ("1, 1, 2, 3, 5", 8, "Add the previous two numbers."),
)


def create_app(config: Mapping[str, object] | None = None) -> Flask:
    app = Flask(__name__, static_folder="docs/public/play", static_url_path="/assets/play")
    app.config.from_mapping(
        SECRET_KEY=os.getenv("NEURONET_SECRET_KEY") or secrets.token_hex(32),
        DATABASE=Path(app.instance_path) / "neuronet.sqlite3",
        PERMANENT_SESSION_LIFETIME=timedelta(minutes=30),
        SESSION_REFRESH_EACH_REQUEST=False,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.getenv("NEURONET_HTTPS") == "1",
        MAX_CONTENT_LENGTH=16_384,
        DEMO_PASSWORD=os.getenv("NEURONET_LOCAL_DEMO") == "1",
    )
    app.config.update(config or {})
    Path(app.config["DATABASE"]).parent.mkdir(parents=True, exist_ok=True)

    def db() -> sqlite3.Connection:
        if "db" not in g:
            g.db = sqlite3.connect(app.config["DATABASE"])
            g.db.row_factory = sqlite3.Row
            g.db.execute("PRAGMA foreign_keys = ON")
        return cast(sqlite3.Connection, g.db)

    @app.teardown_appcontext
    def close_db(error: BaseException | None) -> None:
        connection = g.pop("db", None)
        if connection is not None:
            connection.close()

    with app.app_context():
        db().executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                username TEXT NOT NULL UNIQUE,
                display_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                session_version INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS attempts (
                user_id INTEGER NOT NULL REFERENCES users(id),
                submission_id TEXT NOT NULL,
                activity TEXT NOT NULL,
                score INTEGER NOT NULL,
                answers TEXT NOT NULL,
                completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, submission_id)
            );
        """)

    @app.before_request
    def load_account() -> Response | None:
        if request.endpoint is None or request.endpoint == "static":
            return None
        user_id = session.get("user_id")
        g.user = None
        if user_id is not None:
            g.user = (
                db()
                .execute(
                    "SELECT * FROM users WHERE id = ? AND session_version = ?",
                    (user_id, session.get("session_version")),
                )
                .fetchone()
            )
            if g.user is None:
                session.clear()
        if request.endpoint not in {"signin", "register"} and g.user is None:
            return redirect(url_for("signin"), code=303)
        if request.method == "POST":
            expected = session.get("csrf", "")
            submitted = request.form.get("csrf", "")
            if not expected or not secrets.compare_digest(expected.encode(), submitted.encode()):
                abort(400)
        return None

    @app.after_request
    def prevent_private_caching(response: Response) -> Response:
        if request.endpoint != "static":
            response.headers["Cache-Control"] = "no-store"
        return response

    def page(
        view: str, title: str, error: str | None = None, status: int = 200, **context: object
    ) -> tuple[str, int]:
        if "csrf" not in session:
            session["csrf"] = secrets.token_urlsafe(32)
        return render_template("play.html", view=view, title=title, error=error, **context), status

    def start_session(user_id: int, version: int = 0) -> Response:
        session.clear()
        session.permanent = True
        session.update(user_id=user_id, session_version=version)
        return redirect(url_for("home"), code=303)

    def local_demo() -> bool:
        return bool(app.config["DEMO_PASSWORD"]) and request.remote_addr in {"127.0.0.1", "::1"}

    @app.route("/play/sign-in", methods=["GET", "POST"])
    @app.route("/play/register", methods=["GET", "POST"], endpoint="register")
    def signin() -> Response | tuple[str, int]:
        registering = request.endpoint == "register"
        title = "Create account" if registering else "Sign in"
        demo = local_demo()
        if g.user is not None:
            return redirect(url_for("home"), code=303)
        if request.method == "GET":
            return page("auth", title, registering=registering, demo=demo)
        username = request.form.get("username", "").strip().lower()
        password = request.form.get("password", "")
        if registering:
            name = request.form.get("display_name", "").strip()
            if demo:
                password = secrets.token_urlsafe(32)
            if not (
                1 <= len(name) <= 40 and 3 <= len(username) <= 40 and 8 <= len(password) <= 128
            ):
                return page(
                    "auth",
                    title,
                    "Check the field lengths and try again.",
                    400,
                    registering=True,
                    demo=demo,
                )
            try:
                with db() as connection:
                    result = connection.execute(
                        "INSERT INTO users (username, display_name, password_hash) VALUES (?, ?, ?)",
                        (username, name, generate_password_hash(password)),
                    )
            except sqlite3.IntegrityError:
                return page(
                    "auth",
                    title,
                    "That username is already in use.",
                    409,
                    registering=True,
                    demo=demo,
                )
            assert result.lastrowid is not None
            return start_session(result.lastrowid)
        user = db().execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
        valid = (
            password == "NeuroNet"
            if demo
            else (
                user is not None
                and len(password) <= 128
                and check_password_hash(user["password_hash"], password)
            )
        )
        if user is None or not valid:
            return page(
                "auth",
                title,
                "Username or password is incorrect.",
                401,
                registering=False,
                demo=demo,
            )
        return start_session(user["id"], user["session_version"])

    @app.post("/play/sign-out")
    def signout() -> Response:
        session.clear()
        return redirect(url_for("signin"), code=303)

    @app.get("/")
    @app.get("/play/")
    def home() -> tuple[str, int]:
        layout = "network" if request.args.get("layout") == "network" else "list"
        completed = (
            db()
            .execute("SELECT 1 FROM attempts WHERE user_id = ? LIMIT 1", (g.user["id"],))
            .fetchone()
        )
        return page("home", "Training", layout=layout, completed=bool(completed))

    @app.route("/play/challenge", methods=["GET", "POST"])
    def challenge() -> Response | tuple[str, int]:
        if request.method == "GET":
            return page(
                "challenge",
                "Pattern Recognition",
                questions=QUESTIONS,
                submission=secrets.token_hex(16),
            )
        submission = request.form.get("submission", "")
        if len(submission) != 32 or any(char not in "0123456789abcdef" for char in submission):
            abort(400)
        raw_answers = [
            request.form.get(f"answer_{index}", "") for index in range(1, len(QUESTIONS) + 1)
        ]
        try:
            if any(len(answer) > 32 for answer in raw_answers):
                raise ValueError
            answers = [int(answer) for answer in raw_answers]
        except ValueError:
            return page(
                "challenge",
                "Pattern Recognition",
                "Enter a whole number for each sequence.",
                400,
                questions=QUESTIONS,
                submission=submission,
                answers=raw_answers,
            )
        score = sum(
            answer == question[1] for question, answer in zip(QUESTIONS, answers, strict=True)
        )
        with db() as connection:
            connection.execute(
                """
                INSERT INTO attempts (user_id, submission_id, activity, score, answers)
                VALUES (?, ?, 'Pattern Recognition', ?, ?)
                ON CONFLICT (user_id, submission_id) DO NOTHING
            """,
                (g.user["id"], submission, score, ",".join(map(str, answers))),
            )
        return redirect(url_for("result", submission=submission), code=303)

    @app.get("/play/result/<submission>")
    def result(submission: str) -> tuple[str, int]:
        attempt = (
            db()
            .execute(
                "SELECT * FROM attempts WHERE user_id = ? AND submission_id = ?",
                (g.user["id"], submission),
            )
            .fetchone()
        )
        if attempt is None:
            abort(404)
        feedback = zip(QUESTIONS, map(int, attempt["answers"].split(",")), strict=False)
        return page(
            "result", "Challenge result", attempt=attempt, feedback=feedback, total=len(QUESTIONS)
        )

    @app.get("/play/history")
    def history() -> tuple[str, int]:
        attempts = (
            db()
            .execute(
                "SELECT * FROM attempts WHERE user_id = ? ORDER BY completed_at DESC, rowid DESC",
                (g.user["id"],),
            )
            .fetchall()
        )
        return page("history", "Attempt history", attempts=attempts, total=len(QUESTIONS))

    @app.route("/play/settings", methods=["GET", "POST"])
    def settings() -> Response | tuple[str, int]:
        title = "Account settings"
        if request.method == "GET":
            return page(
                "settings",
                title,
                saved=request.args.get("saved") in {"name", "password"},
                demo=local_demo(),
            )
        if request.form.get("action") == "name":
            name = request.form.get("display_name", "").strip()
            if not 1 <= len(name) <= 40:
                return page(
                    "settings",
                    title,
                    "Enter a display name between 1 and 40 characters.",
                    400,
                    demo=local_demo(),
                )
            with db() as connection:
                connection.execute(
                    "UPDATE users SET display_name = ? WHERE id = ?", (name, g.user["id"])
                )
            return redirect(url_for("settings", saved="name"), code=303)
        if request.form.get("action") != "password":
            abort(400)
        current = request.form.get("current_password", "")
        password = request.form.get("new_password", "")
        valid = (
            current == "NeuroNet"
            if local_demo()
            else (len(current) <= 128 and check_password_hash(g.user["password_hash"], current))
        )
        if not valid:
            return page("settings", title, "Current password is incorrect.", 400, demo=local_demo())
        if not 8 <= len(password) <= 128:
            return page(
                "settings",
                title,
                "Use 8 to 128 characters for your new password.",
                400,
                demo=local_demo(),
            )
        with db() as connection:
            updated = connection.execute(
                """UPDATE users SET password_hash = ?, session_version = session_version + 1
                   WHERE id = ? AND session_version = ?""",
                (generate_password_hash(password), g.user["id"], g.user["session_version"]),
            )
        if not updated.rowcount:
            session.clear()
            return redirect(url_for("signin"), code=303)
        session.clear()
        session.permanent = True
        session.update(user_id=g.user["id"], session_version=g.user["session_version"] + 1)
        return redirect(url_for("settings", saved="password"), code=303)

    return app
