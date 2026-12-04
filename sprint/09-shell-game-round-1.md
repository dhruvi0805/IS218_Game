# Sprint 09 — Shell Game round 1

Show the ball, lower the cups, briefly mark the cup holding it, and animate three slow two-cup swaps across three cups. Track the ball by cup identity and update positions after each swap. Unlock selection only after the final swap, then accept one guess and reveal the ball.

## Acceptance checks

- [ ] Each swap uses two distinct cups, finishes before the next, and preserves exactly one ball owner.
- [ ] The reveal matches the tracked cup. Input during shuffling or after the first guess has no effect. Retry or exit cancels the animation.

## Shared results page

Use the shared **Start** action and pass guess and swap metrics to the final Prefrontal cortex results. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
