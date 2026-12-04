# Sprint — Full-screen brain map and drag rotation

Give the signed-in Brain Skills Map the full viewport and let players rotate the holographic brain by holding the left mouse button and dragging.

## Full-screen layout

- Make the map fill the browser viewport after sign-in. Remove the centered width cap and outer gutters for the map while keeping internal padding for the heading, brain, controls, and skill cards.
- Give the canvas the larger share of the desktop layout, with skill cards alongside it. Stack the cards beneath the canvas on narrow screens and allow vertical scrolling when content exceeds the viewport.
- Fit the brain within the resized canvas and keep it centered without stretching or clipping as it rotates.

## Drag and auto-rotation

- Keep the existing slow auto-rotation, manual rotation buttons, and reduced-motion behavior.
- Start a drag only when the primary mouse button is held on the canvas. Use horizontal movement for left/right rotation and vertical movement for tilt. Limit tilt so the brain stays upright.
- Pause auto-rotation while dragging. Capture the pointer so the brain keeps following it beyond the canvas edge. Release capture and clear the drag state on pointer release, cancellation, or loss of capture.
- Resume from the new angle after release when auto-rotation is enabled and no existing hover, focus, or selection state is holding it. Keep the current angle when auto-rotation is paused.
- Use a small movement threshold to distinguish dragging from a normal click. Suppress sector picking during a drag and restore hover detection afterward. Keep mesh picking aligned with the current yaw and tilt.

## Acceptance criteria

- [ ] The signed-in map fills the viewport on desktop. On narrow screens, the canvas, controls, and cards fit without horizontal scrolling.
- [ ] Holding the left mouse button and dragging rotates or tilts the brain. Releasing outside the canvas ends the drag, and right-clicking leaves the model orientation alone.
- [ ] Dragging leaves the brain at its new angle and does not select a sector. A normal click still selects the hit sector, and hover highlights match the tilted mesh.
- [ ] Auto-rotation resumes from the new angle when eligible. It stays paused when paused manually, and reduced-motion users can still rotate the brain manually.
- [ ] Skill cards remain keyboard-accessible, and Pattern Recognition still opens from its card.
