"""Serve the account-backed game with a disposable database for Playwright."""

from pathlib import Path
from tempfile import TemporaryDirectory

from app import create_app

if __name__ == "__main__":
    with TemporaryDirectory(prefix="neuronet-e2e-") as directory:
        app = create_app(
            {
                "TESTING": True,
                "DATABASE": Path(directory) / "test.sqlite3",
                "DEMO_PASSWORD": False,
                "SESSION_COOKIE_SECURE": False,
            }
        )
        app.run(host="127.0.0.1", port=4174, use_reloader=False)
