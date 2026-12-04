# Sprint — Continuous hover rotation and center-right cards

Keep the brain turning slowly while the player previews a sector, and bring the revealed game card closer to the model.

## Keep rotating during hover

- Continue slow auto-rotation while the pointer hovers over the brain or its preview card. Keep the highlights attached to their sectors as the model turns.
- Recheck the sector under a stationary pointer against the current model orientation. Update the preview when another sector rotates under the pointer. Keep the existing short grace period for moving from the model to the card.
- Keep the current pause behavior for a pinned card and while the player drags the model. Honor manual pause and reduced-motion preferences.

## Move revealed cards toward center-right

- On desktop, use the game area's horizontal midpoint as the reference. Aim for the center of the revealed card to sit about 10 cm to its right at a typical desktop scale. Use a responsive offset of roughly 380 CSS pixels as a starting point and clamp it to the available space. Physical distance will vary by display and zoom.
- Apply the same horizontal position to every revealed card. Move the open position inward while keeping the dimmed strips at the right edge.
- Give the card and model enough clearance to keep the brain's visible sectors clickable. Keep the card and its game links fully inside the viewport. On narrow screens, retain the stacked layout.

## Acceptance criteria

- [ ] Hovering over the model or preview card leaves slow rotation running when enabled. The highlighted sector follows the rotating mesh and the preview updates when a different sector moves under a stationary pointer.
- [ ] Clicking a sector still pins the card and pauses rotation. Closing it restores slow rotation when enabled. Drag rotation, manual pause, and reduced-motion behavior still work.
- [ ] Every revealed desktop card lands in the center-right area at the same horizontal position. The layout avoids horizontal scrolling and remains usable at narrow widths.
