# Sprint 11 — Word Scramble round 1

Use letter tiles for a 3–4 letter word with a clear category. Keep word, clue, and difficulty in a separate local collection. Generate a valid permutation and change the order when a distinct permutation exists. Give each repeated letter its own tile. Support moving tiles back to the pool, Clear, and Submit. Use a configurable attempt limit and feedback before advancing.

## Acceptance checks

- [ ] Empty or incomplete answers cannot submit. A tile can be used once per answer and returned by keyboard or pointer.
- [ ] Repeated letters are counted independently. A correct answer or exhausted attempts advances exactly once.

## Shared results page

Use the shared **Start** action and pass word and attempt metrics to the final Temporal lobe results. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
