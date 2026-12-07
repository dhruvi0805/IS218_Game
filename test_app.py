import re
import sqlite3
from contextlib import closing

import pytest
from itsdangerous import TimestampSigner
from werkzeug.security import check_password_hash

from app import create_app


@pytest.fixture
def app(tmp_path):
    return create_app(
        {
            "TESTING": True,
            "DATABASE": tmp_path / "test.sqlite3",
            "DEMO_PASSWORD": False,
            "SESSION_COOKIE_SECURE": False,
        }
    )


def field(response, name):
    match = re.search(f'name="{name}" value="([^"]+)"', response.get_data(as_text=True))
    return match.group(1)


def register(client, username):
    path = "/play/register"
    response = client.post(
        path,
        data={
            "csrf": field(client.get(path), "csrf"),
            "username": username,
            "display_name": username.title(),
            "password": "test-password",
        },
    )
    assert response.status_code == 303


def signin(client, username, password):
    path = "/play/sign-in"
    return client.post(
        path,
        data={
            "csrf": field(client.get(path), "csrf"),
            "username": username,
            "password": password,
        },
    )


def submission(client):
    form = client.get("/play/challenge")
    data = {f"answer_{idx}": answer for idx, answer in enumerate((32, 19, 25, 10, 8), 1)}
    return dict(data, csrf=field(form, "csrf"), submission=field(form, "submission"))


def test_wrong_password(app):
    register(app.test_client(), "alice")
    visitor = app.test_client()
    response = signin(visitor, "alice", "wrong-password")
    assert response.status_code == 401
    assert b"Username or password is incorrect" in response.data
    assert visitor.get("/play/history").location == "/play/sign-in"


def test_second_account_sees_only_own_results(app):
    alice, bob = app.test_client(), app.test_client()
    register(alice, "alice")
    register(bob, "bob")
    alice_result = alice.post("/play/challenge", data=submission(alice)).location
    bob_result = bob.post("/play/challenge", data=submission(bob)).location
    history = bob.get("/play/history").get_data(as_text=True)
    assert bob_result in history
    assert alice_result not in history
    assert bob.get(alice_result).status_code == 404


def test_expired_session_cannot_read_or_save(app, monkeypatch):
    now = 100_000
    monkeypatch.setattr(TimestampSigner, "get_timestamp", lambda self: now)
    player = app.test_client()
    register(player, "alice")
    data = submission(player)
    now += 30 * 60 + 1
    assert player.get("/play/history").location == "/play/sign-in"
    assert player.post("/play/challenge", data=data).location == "/play/sign-in"
    assert signin(player, "alice", "test-password").status_code == 303
    assert b"No attempts yet" in player.get("/play/history").data


def test_repeated_save_returns_original_result(app):
    player = app.test_client()
    register(player, "alice")
    data = submission(player)
    first = player.post("/play/challenge", data=data)
    repeat = player.post("/play/challenge", data=data)
    assert first.status_code == repeat.status_code == 303
    assert first.location == repeat.location
    assert b"5 / 5" in player.get(first.location).data
    assert player.get("/play/history").get_data(as_text=True).count(first.location) == 1
    another = player.post("/play/challenge", data=submission(player))
    assert another.location != first.location
    assert player.get("/play/history").data.count(b"/play/result/") == 2


def test_profile_and_result_persist_across_signins(app):
    player = app.test_client()
    register(player, "alice")
    path = "/play/settings"
    csrf = field(player.get(path), "csrf")
    result = player.post("/play/challenge", data=submission(player)).location
    assert (
        player.post(
            path, data={"csrf": csrf, "action": "name", "display_name": "New Name"}
        ).status_code
        == 303
    )
    assert (
        player.post(
            path,
            data={
                "csrf": csrf,
                "action": "password",
                "current_password": "test-password",
                "new_password": "new-test-password",
            },
        ).status_code
        == 303
    )
    assert (
        player.post("/play/sign-out", data={"csrf": field(player.get(path), "csrf")}).status_code
        == 303
    )
    assert signin(player, "alice", "test-password").status_code == 401
    assert signin(player, "alice", "new-test-password").status_code == 303
    assert b"New Name" in player.get(path).data
    assert result in player.get("/play/history").get_data(as_text=True)


def test_demo_password_is_shared_on_loopback(app):
    register(app.test_client(), "existing")
    app.config["DEMO_PASSWORD"] = True
    demo = app.test_client()
    path = "/play/register"
    form = demo.get(path)
    assert b"Demo password: NeuroNet" in form.data
    assert (
        demo.post(
            path,
            data={
                "csrf": field(form, "csrf"),
                "username": "new-demo",
                "display_name": "Demo Player",
                "password": "x",
            },
        ).status_code
        == 303
    )
    for username in ("existing", "new-demo"):
        assert signin(app.test_client(), username, "NeuroNet").status_code == 303
    assert signin(app.test_client(), "existing", "anything-else").status_code == 401
    remote = app.test_client()
    remote.environ_base["REMOTE_ADDR"] = "192.0.2.1"
    assert b"Demo password" not in remote.get("/play/sign-in").data
    assert signin(remote, "existing", "NeuroNet").status_code == 401


@pytest.fixture
def client(app):
    return app.test_client()


def test_isolated_schema_and_password_hash(app, client, tmp_path):
    database = tmp_path / "test.sqlite3"
    assert app.testing and app.config["DATABASE"] == database
    register(client, "alice")
    with closing(sqlite3.connect(database)) as connection:
        tables = connection.execute("SELECT name FROM sqlite_master WHERE type = 'table'")
        assert {name for (name,) in tables} == {"users", "attempts"}
        foreign_keys = connection.execute("PRAGMA foreign_key_list(attempts)").fetchall()
        assert any(row[2:5] == ("users", "user_id", "id") for row in foreign_keys)
        username, display_name, password_hash = connection.execute(
            "SELECT username, display_name, password_hash FROM users"
        ).fetchone()
        assert (username, display_name) == ("alice", "Alice")
        assert password_hash != "test-password"
        assert check_password_hash(password_hash, "test-password")


def test_duplicate_and_invalid_registration(app):
    register(app.test_client(), "alice")
    visitor = app.test_client()
    path = "/play/register"
    data = {
        "csrf": field(visitor.get(path), "csrf"),
        "username": " Alice ",
        "display_name": "Other",
        "password": "test-password",
    }
    assert visitor.post(path, data=data).status_code == 409
    assert visitor.post(path, data={**data, "username": "a"}).status_code == 400
    assert visitor.get("/play/history").status_code == 303
    assert signin(visitor, "alice", "test-password").status_code == 303
    assert b"Alice" in visitor.get("/play/settings").data


def test_session_cookie_csrf_and_logout(app, client):
    anonymous = client.get("/play/challenge")
    assert anonymous.status_code == 303
    assert anonymous.location == "/play/sign-in"
    assert client.post("/play/register", data={"username": "alice"}).status_code == 400
    register(client, "alice")
    cookie = client.get_cookie(app.config["SESSION_COOKIE_NAME"])
    assert cookie is not None and cookie.http_only and cookie.same_site == "Lax"
    assert not app.config["SESSION_REFRESH_EACH_REQUEST"]
    assert client.get("/play/history").headers["Cache-Control"] == "no-store"
    path = "/play/sign-out"
    assert client.post(path, data={"csrf": "invalid"}).status_code == 400
    assert client.get("/play/history").status_code == 200
    csrf = field(client.get("/play/settings"), "csrf")
    assert client.post(path, data={"csrf": csrf}).status_code == 303
    with client.session_transaction() as session:
        assert "user_id" not in session
    assert client.get("/play/history").status_code == 303


def test_invalid_attempt_then_partial_score(app, client):
    register(client, "alice")
    assert b"Ready" in client.get("/play/").data
    data = submission(client)
    path = "/play/challenge"
    assert client.post(path, data={**data, "submission": "invalid"}).status_code == 400
    assert client.post(path, data={**data, "answer_1": "1.5"}).status_code == 400
    assert b"No attempts yet" in client.get("/play/history").data
    saved = client.post(path, data={**data, "answer_1": "0"})
    assert saved.status_code == 303
    result = client.get(saved.location)
    assert b"4 / 5" in result.data
    assert b"Your answer was 0" in result.data
    assert b"Completed" in client.get("/play/").data
    with closing(sqlite3.connect(app.config["DATABASE"])) as connection:
        assert connection.execute(
            """SELECT username, submission_id, score, answers
               FROM attempts JOIN users ON attempts.user_id = users.id"""
        ).fetchall() == [("alice", data["submission"], 4, "0,19,25,10,8")]


def test_database_connections_close_after_app_context(tmp_path, monkeypatch):
    connect = sqlite3.connect
    opened = []

    def track_connection(database):
        connection = connect(database)
        opened.append(connection)
        return connection

    monkeypatch.setattr(sqlite3, "connect", track_connection)
    app = create_app({"TESTING": True, "DATABASE": tmp_path / "teardown.sqlite3"})
    player = app.test_client()
    register(player, "alice")
    assert player.get("/play/history").status_code == 200
    assert len(opened) == 3
    for connection in opened:
        with pytest.raises(sqlite3.ProgrammingError, match="closed database"):
            connection.execute("SELECT 1")
