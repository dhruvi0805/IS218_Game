# NeuroNet minigame sprints

Start at 01 and complete each sprint's acceptance checks before moving to the next. The plans follow the [minigame specification](../neuronet_minigame_mechanics_codex.md). The shared results sprint and revised Memory Matrix sprints supersede the corresponding layout and level defaults in the brief. Reaction Speed is one run with three consecutive stages.

## Existing tech stack and why

- **HTML, CSS, and vanilla JavaScript ES modules** in `docs/public/play/` handle the new gameplay. Native controls, CSS animations, and browser timers cover the mechanics and reuse the current Brain Skills Map, styling, and navigation.
- **Browser sessionStorage** keeps the demo's existing `neuronet-xp` total for the current tab session. The minigames award XP through that same progression path.
- **Node.js 22+, VitePress 1.6.4, and GitHub Pages** keep the existing docs and static browser demo build and publishing workflow.
- **Python, Flask 3.1, and SQLite** continue to serve the local account-backed preview, private attempt history, and server-side Pattern Recognition scoring. These sprints target the browser demo because it already has the required skill tiles and XP. Account-backed minigame scoring and history would be separate work.
- **Manual browser playtests and the existing pytest suite** cover the new interactions and the local Flask regression checks using the repository's current tools.

Use local assets and plain configuration data. Keep new dependencies, frameworks, services, and build changes out of these sprints.

All minigames use the shared navy-blue palette in `docs/public/play/play.css`. Keep semantic game signals and brain-region highlights distinguishable.

## Execution order

- [Sprint 01 — Shared minigame flow](./01-shared-minigame-flow.md)
- [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md)
- [Sprint 02 — Memory Matrix level 1](./02-memory-matrix-round-1.md)
- [Sprint 03 — Memory Matrix levels 2–3](./03-memory-matrix-rounds-2-5.md)
- [Sprint 04 — Reaction Speed stage 1, Don't Blink](./04-reaction-dont-blink.md)
- [Sprint 05 — Reaction Speed stage 2, Target Smash](./05-reaction-target-smash.md)
- [Sprint 06 — Reaction Speed stage 3, Color Reflex](./06-reaction-color-reflex.md)
- [Sprint 07 — Spot the Difference round 1](./07-spot-the-difference-round-1.md)
- [Sprint 08 — Spot the Difference rounds 2–5](./08-spot-the-difference-rounds-2-5.md)
- [Sprint 09 — Shell Game round 1](./09-shell-game-round-1.md)
- [Sprint 10 — Shell Game rounds 2–5](./10-shell-game-rounds-2-5.md)
- [Sprint 11 — Word Scramble round 1](./11-word-scramble-round-1.md)
- [Sprint 12 — Word Scramble rounds 2–5](./12-word-scramble-rounds-2-5.md)
- [Sprint 13 — End-to-end playtest](./13-final-playtest.md)
- [Sprint 14 — Show XP totals on the Brain Skills Map](./14-brain-map-xp-totals.md)
- [Sprint 15 — Award XP from minigame scores](./15-score-based-minigame-xp.md)
