# Sprint — Holographic Brain Skills Map

Replace the game-section selector’s visual centerpiece with a slowly rotating 3D brain. Each skill sector should glow when hovered, and players should be able to see which games are available from the map.

## Visual direction

- Use the digital-brain reference for the dark navy backdrop, icy cyan-white contours, fine horizontal scanlines, and subtle magenta edge accents. Keep the folds visible as the model turns.
- Use the Neon Brain Skills Map reference for sector placement, accent colors, and skill callouts. Keep inactive sectors softly tinted so the active sector stands out.
- Start from a three-quarter view that shows several sectors. Keep rotation slow and pause it while a sector or its label is active. Respect reduced-motion preferences with a static starting view and manual rotation.

## Proposed sector mapping

Use the reference as a game navigation metaphor. The final column captures how existing game sections fit into that design.

| Sector | Accent | Reference association | Game sections |
| --- | --- | --- | --- |
| Prefrontal cortex | Pink | Focus, problem solving, decision making | Focus, Problem Solving, Creativity |
| Limbic system | Violet | Memory, emotion | Memory |
| Temporal lobe | Amber | Language, social and emotional skills | Language, Social / Emotional Skills |
| Parietal lobe | Blue | Spatial reasoning, pattern recognition | Spatial Reasoning, Pattern Recognition, Numerical Reasoning |
| Occipital lobe | Green | Visual processing | Visual Processing callout only |
| Cerebellum | Cyan | Motor control, coordination | Reaction Speed |

Creativity, Numerical Reasoning, and Reaction Speed are proposed placements for the game categories. Treat the limbic system as a stylized interior callout or surface marker if the OBJ lacks a separate interior mesh.

## Implementation tasks

- [ ] Prepare `scenes/Brain_OBJ.obj` from `Brain.rar`. Verify the orientation, center the mesh, and set a consistent scale. Create the holographic material in the renderer. The archive lacks the OBJ’s referenced `Brain_uv.mtl`.
- [ ] Author sector masks or mesh groups in model space so the colors and hit areas follow the rotating brain. Pick the visible surface under the pointer and keep sector labels tied to the same sector IDs.
- [ ] Add the holographic treatment with rim lighting, a subtle scanline overlay, and restrained glow. Increase brightness within the active sector while keeping the rest of the brain visible.
- [ ] Make mesh hover and label hover trigger the same highlight. Clear it when the pointer leaves. Support keyboard focus on the labels and tap to select on touch screens. Show the associated skills and their availability in the active callout.
- [ ] Connect callout actions to the existing game routes and availability states. Keep the skill controls usable if the model fails to load or WebGL is unavailable.

## Acceptance criteria

- [ ] The supplied OBJ renders in the game-section selector and rotates smoothly without clipping at desktop and mobile sizes.
- [ ] All six sectors match the reference’s color scheme. Hovering a visible sector or its label lights up only that sector, and the highlight stays attached to the mesh at different angles.
- [ ] Keyboard and touch users can reveal each sector’s skills and use available actions. Reduced-motion users can reach every sector without automatic rotation.
- [ ] Pattern Recognition opens the existing game. Other sections reflect their existing availability, and the selector remains usable if the 3D view cannot load.
