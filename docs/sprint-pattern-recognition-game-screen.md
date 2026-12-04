# Sprint — Pattern Recognition game screen

Carry the Brain Skills Map's visual style into Pattern Recognition and give each question a clear time limit.

## Game screen

- Use the same dark navy background as `/play/`. Render the supplied 3D brain behind the game panel at low opacity and keep it slowly rotating through the questions and results.
- Make the background model decorative and ignore pointer input. Honor reduced-motion preferences with a static view. Keep the game usable if the model cannot load.
- Make the centered game panel wider than the current panel. Give the question, answer field, and timer enough room to read at a glance. Keep the panel within the viewport on narrow screens.
- Put a back arrow in the top-left corner of the screen. Give it the accessible name “Return to brain” and link it to the Brain Skills Map.

## Question timer

- Start with **20 seconds per question** as the sprint's proposed default. Keep the duration in one place so it can be tuned after playtesting.
- Show the countdown as soon as a question is ready for input. Restart it for each new question and stop it when the game ends or the player leaves.
- When time runs out, record whatever is currently in the answer field and advance immediately. If the field is empty, record a blank answer. On the last question, open the results instead.
- Keep manual submission available before time runs out. Make the timeout and manual submit use the same scoring and advancement path. Guard against both firing together so a question is recorded once and the next question is never skipped.
- Show blank answers as unanswered in the results and award them zero points. Keep the existing scoring and progress behavior for other answers.

## Acceptance criteria

- [ ] Opening Pattern Recognition shows a larger centered game panel over a dim, slowly rotating brain on the dark navy background.
- [ ] The top-left back arrow returns to the Brain Skills Map by mouse or keyboard.
- [ ] A question starts with 20 seconds. When time runs out, the answer currently in the field is recorded and the next question starts with a fresh timer.
- [ ] Letting the timer run out on an empty field records an unanswered question. Timing out on the final question shows the results.
- [ ] Submitting as the timer expires records one answer and advances once. The game remains playable at narrow widths and with reduced motion enabled.
