# IS218 Game · NeuroNet

[Play NeuroNet](https://dhruvi0805.github.io/IS218_Game/play/) · [Visit the live NeuroNet research site](https://dhruvi0805.github.io/IS218_Game/)

NeuroNet is an IS218 project that explores how introductory college students read their progress in a practice game. The GitHub Pages demo runs in the browser. The local Flask preview adds accounts, private attempt history, and server-side scoring with SQLite.

## Repository contents

- [Research notebook](docs/) covers the comparison with Chemistry Alchemy, NeuroNet's game components and architecture, research sources and methods, and the classroom review process.
- [Project planning](docs/plan.md) includes the first-release scope, five user stories, planned tests, the network-versus-list experiment, and peer-review tasks.
- [GitHub Pages workflow](.github/workflows/pages.yml) builds the VitePress site and publishes changes pushed to `main`.

## Local development

### Account-backed game

Run these commands in a shell with Python 3 and then open [the local game](http://localhost:5050/play/).

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m flask --app app run --port 5050
```

The game stores its local data in `instance/neuronet.sqlite3`. For a persistent signing key across server restarts, set `NEURONET_SECRET_KEY` in your environment. Set `NEURONET_HTTPS=1` when serving behind HTTPS.

For a local assignment walkthrough, start Flask with `NEURONET_LOCAL_DEMO=1` on the default loopback address. Sign in with any registered username and the demo password `NeuroNet`. Use only sample accounts and data in demo mode.

Run the assignment checks with `python -m pip install pytest` and `python -m pytest -q`.

### Research site

Use Node.js 22 or later.

```sh
npm ci
npm run docs:dev
```

Run `npm run docs:build` to build the site, then `npm run docs:preview` to preview that build locally.

