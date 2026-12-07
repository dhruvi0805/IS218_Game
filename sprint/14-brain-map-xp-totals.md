# Sprint 14 — Show XP totals on the Brain Skills Map

Players can see how much XP they have earned in each brain area and across the whole brain. Both totals reflect the latest completed game as soon as the player returns to the map, without a manual refresh.

## Implementation tasks

- [ ] Show the cumulative area XP on every brain-region card. Put it on the same row as the region name and align it to the card’s right padding. For example, the card in the screenshot would show **Temporal lobe** on the left and **0 XP** on the right before any XP is earned there.
- [ ] Label the whole-brain counter **Total XP** and anchor it near the lower-right of the visible brain, with a target gap of 20–40 CSS pixels. Keep it visible whenever the Brain Skills Map is open, including during rotation, hover, card selection, and fullscreen. On narrow screens, keep it readable and clear of the model, cards, and controls.
- [ ] Use a shared XP award path for Pattern Recognition and the other minigames. When a game finishes, credit its earned XP once to the existing session-wide total and once to the brain region associated with that game. Save the updated totals before the player can return to the map. A game that awards zero XP leaves both totals unchanged.
- [ ] Read current totals when the map opens or is restored through browser history. Preserve existing session-wide XP. If a session has an older total without area history, carry that XP forward in the whole-brain total and start area totals at zero.

## Acceptance checks

- [ ] In a fresh session, open each region card and verify **0 XP** is right-aligned. Verify **Total XP: 0** is visible near the brain’s lower-right even with no card selected.
- [ ] Finish a game that awards XP and return to the map. Verify that the matching card and whole-brain total each increase by the result’s XP and the other cards retain their values. Complete games in two different regions and verify that the whole-brain total includes both awards.
- [ ] Complete a replay and verify it adds its own award once. Refresh the results page and use browser Back and Forward to verify that the map shows the latest saved totals and a completed run is never counted twice.
- [ ] Rotate the brain, switch cards, and check desktop, narrow, and fullscreen layouts. Verify the whole-brain counter stays visible and the XP values do not overlap region names or controls. In the default desktop layout, measure a gap of 20–40 CSS pixels from the lower-right edge of the visible brain to the counter.
