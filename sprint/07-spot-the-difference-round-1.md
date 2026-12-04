# Sprint 07 — Spot the Difference round 1

Build one local puzzle pair with three obvious changes. Keep puzzle data separate from gameplay and use normalized hit areas. Accept clicks on either image, mark both corresponding locations, and show found progress. Score +10 per new find and use a configurable small penalty for incorrect clicks. Provide a current-puzzle restart and a readable fallback for missing assets.

## Acceptance checks

- [ ] Hits align with both images when resized. Out-of-image clicks and repeat hits cannot affect score.
- [ ] Finding all three ends the puzzle once. Restart clears markers and current-puzzle counters. Missing assets offer a way back or to retry.

## Shared results page

Use the shared **Start** action and pass puzzle metrics to the final Occipital lobe results. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
