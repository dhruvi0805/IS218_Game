# Sprint 02 — Memory Matrix level 1

Build the flash → recall → submit sequence with a 3 × 3 grid, three highlighted tiles, and a 3-second flash. Use blank selectable tiles and a **Submit pattern** button. Lock selection during the flash. Keep tile counts out of the interface so the player relies on recall.

## Acceptance checks

- [ ] Recall starts after the flash clears. Tiles toggle on and off with clear focus and selection states.
- [ ] A submission records one answer. Retry resets the pattern and selection. Exiting clears the flash timer.

## Shared results page

Use the shared **Start** action. Pass Memory Matrix results to the shared shell with the Limbic system highlight. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
