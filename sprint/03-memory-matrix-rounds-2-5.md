# Sprint 03 — Memory Matrix levels 2–3

Add a 4 × 4 grid with two patterns at 2 seconds each, then a 5 × 5 grid with three patterns at 1.5 seconds each. Flash one pattern, wait for the player to submit, then flash the next pattern. Use three distinct highlighted tiles per pattern. Keep the Memory tile available from the Limbic system card.

Score +10 per correct tile, −5 per incorrectly selected tile, and +10 per submitted pattern with a zero floor per pattern. Calculate accuracy against all 18 target tiles and report the number of levels completed.

## Acceptance checks

- [ ] All six patterns alternate flash and submission across the three grid sizes. Later levels use shorter flashes.
- [ ] A perfect run scores 240 at 100% accuracy. Show the score after the last pattern, and verify Retry and Continue.

## Shared results page

Show the shared Limbic system results after the last pattern in level 3. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
