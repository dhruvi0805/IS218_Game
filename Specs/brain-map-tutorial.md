# NeuroNet brain map tutorial

## Goal

Teach first-time players how to rotate the brain, select a region, and open a game. Keep the region and game targets still while the tutorial points to them.

## Scope and entry

Use this flow on the public [Brain Skills Map](../docs/public/play/index.html). It replaces the map and game-selection instructions in steps 2 and 3 of the [older player flow spec](./NeuroNet%20player%20flow%20spec.md) for this page.

Start automatically the first time the player reaches the map after signing in and the map is ready. Remember dismissal or completion in browser-local storage, so returning from a game or reloading the page does not restart it. If storage is unavailable, allow the player to finish or dismiss the tutorial normally. Offer **Skip tutorial** throughout the walkthrough.

## Tutorial sequence

1. **Show how to rotate the brain.** Pause automatic rotation and suppress hover previews during the walkthrough. Show an illustrated computer mouse with its left button highlighted and arrows pointing across the brain. Move the illustrated mouse briefly to demonstrate the gesture. Show “Click and drag to rotate the brain.” Let the player try a real drag or use **Next**. When the drag ends, advance to the region demonstration. On touch screens, show a finger and “Drag to rotate the brain” only if touch dragging is supported. Otherwise, show how to use the region buttons and continue to the region demonstration.
2. **Demonstrate selecting the Limbic system.** Set the brain to a steady orientation with the Limbic system visible and highlight the region. Show “Click on a part of the brain to choose a game.” Animate the illustrated mouse clicking the region, then open the real Limbic system card through the map’s existing selection logic. Highlight the **Limbic system** side button too and show that selecting it also holds the brain still and opens the card. If the player selects the highlighted region or side button before the illustrated click finishes, open the card once and move on.
3. **Show how to open Memory.** Keep the Limbic system card pinned and place the illustrated mouse over its **Memory** tile. Demonstrate a click with a visual pulse and show “Select Memory to play Memory Matrix.” Keep the actual tile clickable. The illustrated click leaves the player on the map so they can choose whether to play.

## Ending the tutorial

- **Player selects Memory.** Mark the tutorial finished and remove its UI before the existing link opens [Memory Matrix](../docs/public/play/memory-matrix.html). A keyboard activation follows the same flow.
- **Player clicks or taps outside the Limbic system card.** Once the card is open and the tutorial is pointing at Memory, dismiss the tutorial, close the example card, and leave the player on the map. A click on the card heading, padding, or other space inside the card leaves the tutorial open. Consume the outside click so that it does not also select another region or open a game.
- **Player selects Skip tutorial or presses Escape.** Dismiss the tutorial from any step, close any card opened by the demo, and leave the player on the map. Return keyboard focus to the map heading when dismissal removes or hides the focused element.

All exit paths clear the illustrated mouse, highlights, pending animations, and tutorial event handlers. Restore normal map controls and rotation behavior, respecting the player's reduced-motion setting.

## Implementation notes

- Use explicit tutorial steps so a drag release, player click, or pending animation cannot advance the tutorial twice. Keep the outside-click handler inactive until the Memory step and ignore the event that opened the card.
- Reuse the canvas and side buttons in [brain.js](../docs/public/play/brain.js). Keep tutorial graphics out of hit testing so the highlighted controls remain usable. If the 3D model fails to load, demonstrate selection with the **Limbic system** side button and keep the same Memory and dismissal behavior.
- Keep instructions visible while their step is active. Announce step changes to screen readers, provide visible keyboard focus, and use static arrows and highlights for reduced motion. Keyboard users can advance with **Next** and select **Memory** with Enter.

## Acceptance criteria

- A first visit to the map opens the walkthrough with a mouse, arrows, and a drag instruction. The map stays stationary between the player's gestures.
- Dragging and releasing or choosing **Next** advances to the Limbic system demonstration. The region demonstration pins the same card the side button opens.
- The Memory demonstration points to the real **Memory** tile and leaves the player on the map. Selecting the tile ends the tutorial and opens Memory Matrix.
- Clicking inside the card leaves the tutorial active. Clicking outside the card ends the tutorial and leaves the player on the map without triggering another selection.
- Skip and Escape dismiss every step. Reloading or returning from Memory Matrix after either completion or dismissal does not replay the walkthrough when browser storage is available.
- The player can complete the walkthrough using the keyboard, on a touch screen, with reduced motion, and with the brain renderer unavailable.
