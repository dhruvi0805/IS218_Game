# Sprint 12 — Word Scramble rounds 2–5

Add 4–5 letter words with a category, 5–6 letters with a short definition, 6–7 letters with a less direct clue, and 7–8 letters with a minimal or optional clue. Choose familiar words with clues that distinguish common alternative answers. Prevent repeats within a run. Score +20 for a first-attempt solve, +10 for a later solve, zero per incorrect attempt, and +10 for run completion. Report words solved, incorrect attempts, first-try solves, and time. Connect the Language tile.

## Acceptance checks

- [ ] Each round uses its configured length and clue. A perfect run scores 110 and reports five first-try solves.
- [ ] Later solves and exhausted words affect the results correctly. Retry resets attempts, used words, slots, and score.

## Shared results page

Open the shared Temporal lobe results after the last word. Put game-specific metrics in expandable details. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
