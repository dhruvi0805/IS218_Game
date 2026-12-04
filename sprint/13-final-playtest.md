# Sprint 13 — End-to-end playtest

Play every game from the existing Brain Skills Map through all rounds and stages. Check expected scores and reported statistics for perfect, mixed, and invalid input. Verify Retry and Continue, skill navigation, reload and back navigation, no duplicate XP, and teardown on exit. Check keyboard, pointer, touch-sized controls, narrow layouts, visible focus, and readable non-color feedback. Confirm the existing Pattern Recognition flow still works.

## Acceptance checks

- [ ] Play all five games end to end in the VitePress demo and verify the existing docs build.
- [ ] Verify the local Flask account, Pattern Recognition scoring, and private-history regression checks with the existing pytest suite.
- [ ] Fix regressions within the affected game or shared flow and repeat the relevant checks.

## Shared results page

Verify the **Start** label, **Results** heading, correct region highlight, Score, Time, XP Earned, and encouraging completion copy for all five games. Check the Pattern Recognition reference page as part of the regression pass. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

- [ ] Verify the shared navy-blue palette on each game's intro, play, and results screens. Check visible focus and game-specific feedback.
