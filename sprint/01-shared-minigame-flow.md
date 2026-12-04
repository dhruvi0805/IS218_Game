# Sprint 01 — Shared minigame flow

Use Pattern Recognition as the UI reference. Prepare a small shared play shell for skill entry, intro, play, round feedback, and results. Bind each existing skill tile when its complete game is ready. Reuse the existing CSS, demo session keys, and Brain Skills Map return path.

Define the run result with minigame ID, skill ID, score, max score, accuracy, correct and incorrect counts, duration in seconds, XP earned, completion status, and game-specific statistics. Render the completed-run snapshot using the shared results page. Use a configurable completion reward and performance bonus that update the existing XP total once per completed run, including across result revisits or reloads. Retry starts fresh without replaying the intro. Stop pending timers, animations, and run-specific listeners on exit or reset.

## Acceptance checks

- [ ] Exercise intro, play, feedback, results, Retry, and Continue using the shared flow as each game is connected.
- [ ] Rapid activation, reload, and revisiting results cannot award XP twice. Leaving an incomplete run awards none.
- [ ] Feedback uses labels, shapes, or outlines alongside color. Native controls have visible focus and meaningful states across supported screen sizes.

## Shared results page

Use **Start** for the intro action and implement the final presentation in the shared results sprint. Keep secondary run statistics available for its expandable details. Follow [Sprint 01.1 — Shared minigame results page](./01.1-shared-results-page.md).

Use the shared navy-blue minigame CSS for screens, panels, and controls. Keep game-specific signals distinguishable.
