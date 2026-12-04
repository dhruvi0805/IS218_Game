# Sprint 05 — Reaction Speed stage 2, Target Smash

After Don't Blink, add three 20-second rounds. Spawn one visible target or decoy at a time within the play area. Gradually increase spawn frequency, shorten visibility, and introduce more decoys. Score +10 for a hit and −5 for a clicked decoy. Count expired real targets as misses. Report hits, misses, decoy clicks, and hit accuracy.

## Acceptance checks

- [ ] All three rounds advance on time. Hit, expiry, and round-end events cannot count an item twice.
- [ ] Targets remain fully inside the play area and the stage summary preserves the Don't Blink results.

## Shared results page

Keep the Target Smash recap within the run and pass its metrics to the final Cerebellum results. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
