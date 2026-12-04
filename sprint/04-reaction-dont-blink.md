# Sprint 04 — Reaction Speed stage 1, Don't Blink

Build five attempts with randomized 1.5–3.5 s waits. Label the ready and GO states clearly. Use the browser's monotonic clock to measure valid clicks from GO. Score faster valid clicks higher and give false starts zero by default. Keep a configurable response deadline so an unanswered attempt can advance. Show stage 1 of 3, average and best valid time, and false starts.

Link **Reaction Speed** on the Cerebellum card to the playable Stage 1 preview. Use the shared results page with zero XP until the full three-stage run is connected.

## Acceptance checks

- [ ] A pre-GO click registers once as a false start. A valid click records one time. A timeout advances once.
- [ ] An attempt's rejected or late input cannot affect the next attempt, and a stage with no valid clicks displays a sensible empty-time state.

## Shared results page

Keep the Don't Blink recap within the run and pass its metrics to the final Cerebellum results. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
