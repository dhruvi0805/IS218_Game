# Sprint — Brain Skills Map responsiveness

All map content must fit within the visible viewport on desktop and mobile without vertical or horizontal scrolling.

## Desktop layout

- Make the brain the visual focus. Give it the largest share of the viewport and resize it to fit the available width and height without clipping as it rotates.
- Place this heading and instruction left-aligned in the top-left corner:

  **Brain Skills Map**

  Hover over a brain region to preview its skills. Click to pin or close its card.

- Stack the grayed-out brain region cards with approximately 80% overlap between neighboring cards, leaving about 20% of each covered card visible.
- Fit the brain, heading, instructions, controls, and cards within the desktop viewport. Keep the preview and pinned card fully visible without vertical or horizontal scrolling.

## Card interactions

- Preserve the current hover behavior. Hovering over a brain region makes its card pop out near the center of the screen, as it does today.
- Preserve the current click behavior for pinning and closing the card. The card stack should stay compact as cards open and close.

## Mobile layout

- Keep the brain prominent and let the heading, instructions, controls, and cards reflow to fit the screen width.
- Scale the brain and tighten spacing as needed so the heading, instructions, controls, card stack, and any open card fit within the visible mobile viewport without scrolling.

## Acceptance criteria

- [ ] On desktop, the brain takes up the most space and all map elements fit on screen, including on shorter desktop windows.
- [ ] The heading and instruction appear left-aligned in the top-left corner on desktop.
- [ ] Grayed-out cards overlap by about 80%. Hovering over a region still opens its card near the center, and clicking still pins or closes it.
- [ ] On mobile, all map elements fit on screen without vertical or horizontal scrolling, including when a card is open.
