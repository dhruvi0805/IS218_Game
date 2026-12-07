# IS218 Game · NeuroNet

[Play NeuroNet](https://dhruvi0805.github.io/IS218_Game/play/) · [Visit the live NeuroNet research site](https://dhruvi0805.github.io/IS218_Game/)

NeuroNet is an IS218 project that explores how introductory college students read their progress in a practice game. The GitHub Pages demo runs in the browser. The local Flask preview adds accounts, private attempt history, and server-side scoring with SQLite.

## Repository contents

- [Research notebook](docs/) covers the comparison with Chemistry Alchemy, NeuroNet's game components and architecture, research sources and methods, and the classroom review process.
- [Project planning](docs/plan.md) includes the first-release scope, five user stories, planned tests, the network-versus-list experiment, and peer-review tasks.
- [CI and Pages workflow](.github/workflows/ci.yml) tests pull requests and publishes successful builds from `main`.

## Local development

### Account-backed game

Run these commands in a shell with Python 3.12 and then open [the local game](http://localhost:5050/play/).

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m flask --app app run --port 5050
```

The game stores its local data in `instance/neuronet.sqlite3`. For a persistent signing key across server restarts, set `NEURONET_SECRET_KEY` in your environment. Set `NEURONET_HTTPS=1` when serving behind HTTPS.

For a local assignment walkthrough, start Flask with `NEURONET_LOCAL_DEMO=1` on the default loopback address. Sign in with any registered username and the demo password `NeuroNet`. Use only sample accounts and data in demo mode.

Windows PowerShell users can activate the environment with `.venv\Scripts\Activate.ps1`. For a runtime-only environment, install `requirements.txt`.

Run the backend checks from the repository root.

```sh
ruff check .
ruff format --check .
mypy app.py
python -m pytest -q
```

The pytest suite creates a temporary SQLite database for each test. It covers account creation, password hashing, sessions, CSRF validation, scoring, and private attempt history.

### Research site

Use Node.js 22 or later.

```sh
npm ci
npm run docs:dev
```

Run `npm run docs:build` to build the site, then `npm run docs:preview` to preview that build locally.

### Production preview and browser tests

Build with the Pages base path to verify the same URLs the deployed site uses.

```sh
npm run lint
export DOCS_BASE=/IS218_Game/
npm run docs:build
npm run docs:preview
```

Open [the production preview](http://localhost:4173/IS218_Game/) or [the static game](http://localhost:4173/IS218_Game/play/). In PowerShell, set the base path with `$env:DOCS_BASE = '/IS218_Game/'`.

Stop the manual preview before running Playwright. Keep the Python virtual environment active.

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright starts the production preview on port 4173 and Flask with a disposable SQLite database on port 4174. Chromium runs the same journeys at mobile (390 × 844), tablet (768 × 1024), and desktop (1440 × 900) sizes. Axe scans target WCAG 2.2 Level AA and fail the suite on serious or critical findings. The HTML report includes scan details, and failed browser journeys retain screenshots and traces.

### GitHub Actions and Pages

The CI workflow runs on pull requests targeting `main` and pushes to `main`. The Python job runs Ruff, mypy, and pytest. The frontend job installs from the npm lockfile, runs ESLint, builds VitePress, and runs Playwright and Axe against that build. Test reports are available in the workflow run's artifacts.

GitHub Pages uses GitHub Actions as its source. On a push to `main`, deployment waits for both CI jobs and publishes the tested `docs/.vitepress/dist` artifact. This artifact contains the research notebook and browser game, which keeps demo progress in session storage. The Flask application runs separately and uses SQLite for account records and attempt history.

## Testing sprint baseline

The original six Flask tests passed after installing the runtime dependencies and pytest in a repository virtual environment. The ambient Python environment initially failed test collection because Flask dependencies were missing. The VitePress production build succeeded under the `/IS218_Game/` base path. The original Pages workflow rebuilt and deployed immediately on pushes to `main` and supported a manual dispatch. The working tree already had a whitespace finding in the player-flow spec.
