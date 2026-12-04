# NeuroNet Minigame Specifications

## Codex Implementation Brief

**Purpose:** Implement the selected NeuroNet minigames as playable,
self-contained activities that fit the existing game's visual style and
progression system.

**Selected games** 1. **Memory:** Memory Matrix 2. **Reaction Speed:** A
three-stage sequence: Don't Blink → Target Smash → Color Reflex 3.
**Visual Processing:** Spot the Difference 4. **Focus:** Shell Game
(track the ball under moving cups) 5. **Language:** Word Scramble

> **Implementation note:** Treat the rules and values below as the
> intended default design. Reuse the project's existing UI components,
> input system, scene flow, score/XP system, and styling wherever
> possible. Do not rebuild existing systems unnecessarily. If the
> project already has equivalent systems, integrate with them rather
> than creating duplicates.

------------------------------------------------------------------------

# 1. Shared Minigame Requirements

## 1.1 Overall flow

Each minigame should follow the same general flow:

1.  Player selects a skill from the NeuroNet skill-selection screen.
2.  Show a short introduction screen explaining the objective and
    controls.
3.  Player starts the minigame.
4.  Play the configured number of rounds or stages.
5.  Show a results screen with:
    -   Minigame name
    -   Score and accuracy
    -   Correct / incorrect count
    -   Time taken, where relevant
    -   XP earned
    -   A short performance message
    -   **Retry** and **Continue** actions
6.  Return the result to the existing progression system.

Do not make the player repeat the introduction every time they retry
unless the existing game flow requires it.

## 1.2 Visual direction

-   Follow the existing NeuroNet visual language: dark navy blue
    backgrounds and panels, cool blue controls and focus states, holographic details, rounded corners,
    and clear high-contrast text.
-   Keep instructions concise and visible during gameplay.
-   Make the active target, selected item, correct answer, and incorrect
    answer visually distinct.
-   Use short transitions and restrained animations. Animations must not
    delay input or make a task unfair.
-   Provide clear feedback after each round.
-   Ensure layouts work at the project's supported screen sizes.

## 1.3 Difficulty and fairness

-   Difficulty should increase gradually, not jump unpredictably.
-   Increase only a small number of difficulty variables at once.
-   Do not use random arrangements that are impossible to track or
    ambiguous.
-   Randomize content while preserving a known correct answer.
-   Provide a configurable way to adjust round count, timing, grid size,
    shuffle speed, and scoring.
-   Avoid relying on color alone to communicate information. Add
    symbols, labels, shapes, or outlines where appropriate.

## 1.4 Input and accessibility

-   Support the input methods already used by the project.
-   Buttons and interactive targets should have clear hover, pressed,
    selected, disabled, and feedback states.
-   Prevent accidental double-submission while an answer is being
    evaluated.
-   Where practical, support keyboard input as well as mouse/touch
    input.
-   Do not use flashing effects or excessively rapid motion.

## 1.5 Results and progression integration

Use the existing NeuroNet score and XP systems if present. Do not create
a second independent XP economy.

Each minigame should return a consistent result object or equivalent
data structure containing:

-   `minigameId`
-   `skillId`
-   `score`
-   `maxScore`
-   `accuracy`
-   `correctCount`
-   `incorrectCount`
-   `durationSeconds`
-   `xpEarned`
-   `completed`
-   Optional game-specific statistics, such as fastest reaction time or
    highest sequence level

If the project uses different naming conventions, follow the project's
conventions.

XP should be calculated from performance, with a configurable completion
reward and performance bonus. Do not award XP repeatedly for the same
completed run due to duplicate button clicks or scene reloads.

------------------------------------------------------------------------

# 2. Memory Minigame --- Memory Matrix

## 2.1 Objective

The player sees a grid in which several cells briefly light up. They
must memorize the highlighted positions and then select those same cells
after the pattern disappears.

The game tests visual short-term memory and spatial recall.

## 2.2 Gameplay flow

1.  Show the grid and a short instruction: **"Memorize the highlighted
    tiles."**
2.  Highlight a set of cells in a distinct glow.
3.  Keep the pattern visible for a short display period.
4.  Hide the highlights and return all cells to their neutral
    appearance.
5.  Show the prompt: **"Recreate the pattern."**
6.  The player clicks/taps the cells they remember.
7.  When the player has selected the required number of cells, enable
    **Submit**. Alternatively, if the project supports it cleanly,
    automatically evaluate once the required number of cells has been
    selected.
8.  Show feedback:
    -   Correct cells
    -   Missed cells
    -   Incorrectly selected cells
9.  Continue to the next round.

The player must not be able to change selections after submitting.

## 2.3 Controls and UI

-   Grid cells are selectable buttons.
-   Clicking a neutral cell selects it.
-   Clicking a selected cell deselects it before submission.
-   A selected cell should have a visible outline or glow.
-   Display the number of required selections and the number currently
    selected, for example `3 / 3`.
-   Provide a Submit button if selection is not automatically evaluated.
-   Display the current round, such as `Round 2 / 5`.

## 2.4 Difficulty progression

Use a configurable progression across five default rounds:

  Round      Grid   Highlighted cells   Display time
  ------- ------- ------------------- --------------
  1         3 × 3                   3        3.0 sec
  2         3 × 3                   4        2.8 sec
  3         4 × 4                   5        2.6 sec
  4         4 × 4                   6        2.3 sec
  5         5 × 5                   7        2.0 sec

These are starting values and should be easy to tune.

Rules: - Never highlight the same cell more than once in a round. -
Generate a new valid pattern for each round. - Keep enough spacing and
contrast so highlighted cells can be identified. - Do not start the
recall phase until the display phase has fully ended.

## 2.5 Scoring

-   Award points for each correctly recalled cell.
-   Deduct points for incorrectly selected cells.
-   A missed highlighted cell receives no correct-cell points.
-   Accuracy should be based on correctly identified target cells
    relative to the total target cells across all rounds.
-   Record the highest round completed and total correct cells.

Suggested scoring: - Correct cell: +10 - Incorrect cell: -5 - Round
completion bonus: +10

Do not allow the score to fall below zero.

## 2.6 Edge cases

-   Prevent submission before the required number of cells is selected.
-   Prevent selecting more cells than required unless the design
    explicitly permits it.
-   Handle rapid clicks without duplicate selection events.
-   Ensure the pattern is cleared when restarting or retrying.
-   If the player leaves the minigame, clean up any active timers and
    input listeners.

------------------------------------------------------------------------

# 3. Reaction Speed --- Three-Stage Challenge

## 3.1 Objective and structure

Reaction Speed is one minigame made up of three consecutive stages, in
this order:

1.  **Stage 1: Don't Blink**
2.  **Stage 2: Target Smash**
3.  **Stage 3: Color Reflex**

The player must complete all three stages. Difficulty increases within
each stage and from one stage to the next.

Show a clear stage indicator, for example `Stage 1 of 3 — Don't Blink`.

## 3.2 Stage 1 --- Don't Blink

### Objective

The player waits for a signal to appear and clicks as quickly as
possible. Clicking before the signal appears counts as a false start.

### Gameplay flow

1.  Show a ready prompt: **"Wait for it..."**
2.  Wait for a randomized delay.
3.  Change the target area to a clear GO state.
4.  Record the time between the GO state appearing and the player's
    valid click.
5.  If the player clicks before GO, record a false start and show
    feedback.
6.  Repeat for the configured number of attempts.
7.  Show the player's average reaction time and false starts before
    continuing.

### Difficulty progression

-   Begin with a single, obvious visual signal.
-   Later rounds can shorten the response window slightly or introduce
    harmless visual distractions.
-   Do not make the GO signal ambiguous.
-   The random wait should vary so the player cannot predict the exact
    moment.

Suggested default: 5 attempts. Use a randomized wait of approximately
1.5--3.5 seconds per attempt.

### Scoring

-   Faster valid reactions earn more points.
-   False starts receive zero points for that attempt or a configurable
    penalty.
-   Track average and best reaction time.
-   Do not reward clicks that occur before the GO state.

## 3.3 Stage 2 --- Target Smash

### Objective

Targets appear in different positions. The player must click the targets
quickly while avoiding decoys.

### Gameplay flow

1.  Show a short instruction: **"Hit the targets. Avoid the decoys."**
2.  Spawn one target at a time in a random valid position.
3.  Keep the target visible for a limited duration.
4.  The player clicks the target to score.
5.  If it disappears before being clicked, count it as missed.
6.  Occasionally spawn a decoy. Clicking a decoy causes a penalty.
7.  Continue until the round timer expires or the target quota is
    reached.
8.  Show hits, misses, decoy clicks, and accuracy.

### Difficulty progression

Increase difficulty gradually across rounds: - Increase target spawn
frequency. - Reduce target visibility duration. - Introduce more
decoys. - Vary target positions while keeping them within the playable
area. - Avoid overlapping targets unless a later difficulty level
explicitly requires it.

Suggested default: 3 rounds of 20 seconds each.

### Scoring

-   Hit target: +10
-   Missed target: 0
-   Clicked decoy: -5
-   Optional streak bonus for consecutive correct hits.

## 3.4 Stage 3 --- Color Reflex

### Objective

The player is given a color rule and must click only the objects that
match it. Incorrect colors act as distractors.

### Gameplay flow

1.  Display a clear instruction, such as **"Click BLUE. Avoid all other
    colors."**
2.  Spawn colored targets in the play area.
3.  The player clicks only targets matching the current rule.
4.  Correct selections score points.
5.  Incorrect selections cause a penalty.
6.  Change the target color rule between rounds, not unexpectedly in the
    middle of an active target.
7.  Increase difficulty as the stage progresses.
8.  Show correct hits, incorrect hits, missed matching targets, and
    accuracy.

### Difficulty progression

-   Early: 2 possible colors, slow spawn rate, one target at a time.
-   Intermediate: 3--4 colors, faster spawn rate, more simultaneous
    distractors.
-   Advanced: 5--6 colors, shorter target lifetime, and more frequent
    target appearances.
-   Keep the current rule visible throughout the round.

### Scoring

-   Correct color: +10
-   Incorrect color: -5
-   Missed matching target: 0
-   Optional streak bonus for consecutive correct selections.

## 3.5 Reaction Speed overall results

After all three stages, show: - Total score - Average reaction time from
Don't Blink - Target Smash hit accuracy - Color Reflex accuracy - False
starts and incorrect clicks - XP earned

Do not show only one combined score. Give the player a compact breakdown
of each stage.

------------------------------------------------------------------------

# 4. Visual Processing --- Spot the Difference

## 4.1 Objective

Show two similar images side by side. The player must identify all
visual differences by clicking the changed areas.

This minigame tests visual scanning and the ability to detect changes in
a scene.

## 4.2 Gameplay flow

1.  Show two images side by side.
2.  Display the instruction: **"Find all the differences."**
3.  The player clicks a location on either image.
4.  If the click falls within a difference's hit area:
    -   Mark that difference as found.
    -   Highlight the corresponding area on both images.
    -   Update the progress counter.
5.  If the click is incorrect:
    -   Provide brief, subtle feedback.
    -   Apply a configurable penalty or hint cost.
6.  When all differences are found, complete the round.
7.  Continue to the next image pair if multiple rounds are configured.

## 4.3 Image and hit-area requirements

-   Each puzzle must have a known set of differences.
-   Store difference locations as normalized coordinates or another
    resolution-independent format.
-   Each difference should have a configurable hit radius or hit region.
-   Clicking the same already-found difference must not award points
    again.
-   The images must remain aligned and use consistent scaling.
-   Use image pairs with clear, fair differences. Avoid differences that
    are too subtle to see at the supported display size.

If original image assets are not yet available, create a small set of
placeholder puzzle scenes or use existing project assets. Keep puzzle
data separate from the game logic so new image pairs can be added
without rewriting the minigame.

## 4.4 Difficulty progression

Suggested five-round progression:

  Round     Number of differences Difficulty
  ------- ----------------------- -----------------------------------------
  1                             3 Large, obvious changes
  2                             4 Clear changes with some detail
  3                             5 Smaller changes
  4                             6 More visual clutter
  5                             7 Smaller details and more complex scenes

Do not increase image complexity and reduce difference size too
aggressively at the same time.

## 4.5 Scoring

-   Found difference: +10
-   Incorrect click: configurable small penalty
-   Hint used: optional score reduction
-   Completion bonus: +20

Track: - Differences found - Total differences - Incorrect clicks - Time
to completion - Hint usage

## 4.6 Edge cases

-   Do not let a found difference be counted more than once.
-   Keep hit areas aligned if images resize.
-   Do not allow clicks outside the image area to count.
-   If a puzzle asset is missing, show a clear fallback rather than a
    broken image.
-   Provide a way to restart the current puzzle.

------------------------------------------------------------------------

# 5. Focus --- Shell Game

## 5.1 Objective

The player sees a ball placed underneath one of three or more cups. The
cups move and swap positions. The player must track the cup hiding the
ball and select its final position.

This game focuses on sustained visual attention and tracking a moving
target.

## 5.2 Gameplay flow

1.  Display three cups in a horizontal row.
2.  Briefly lift or reveal the cups so the player can see the ball
    placed under one cup.
3.  Lower the cups.
4.  Highlight the cup containing the ball briefly, then remove the
    highlight.
5.  Shuffle the cups by swapping their positions.
6.  The player watches the movement without selecting a cup during the
    shuffle.
7.  When the cups stop, show the prompt: **"Where is the ball?"**
8.  The player selects one cup.
9.  Reveal the ball and show whether the answer was correct.
10. Continue to the next round with increased difficulty.

## 5.3 Controls and interaction

-   Cups should be clickable only after the shuffle ends.
-   During the shuffle, disable cup selection.
-   When the player selects a cup, lock further input until the result
    is shown.
-   Animate cups moving between positions rather than teleporting them.
-   The ball must remain logically associated with the correct cup
    object as cups swap positions.
-   The final cup position must always correspond to the actual tracked
    ball location.

## 5.4 Shuffle implementation

Represent each cup as an object with a stable identity. Swapping cups
should update their positions while preserving their identity and
whether they contain the ball.

Do not track the ball only by its original screen position. Track which
cup owns the ball, then determine its final position after all swaps.

Each shuffle should be a sequence of two-cup swaps: 1. Choose two
different cup positions. 2. Animate the cups exchanging positions. 3.
Update their logical positions. 4. Continue until the shuffle sequence
is complete.

Avoid swapping a cup with itself. Avoid overlapping animations that
cause cup positions or ball ownership to become inconsistent.

## 5.5 Difficulty progression

Suggested progression:

  Round     Cups   Swaps Shuffle speed
  ------- ------ ------- ---------------
  1            3       3 Slow
  2            3       5 Moderate
  3            3       7 Faster
  4            4       8 Moderate-fast
  5            4      10 Fast

Additional difficulty options: - Reduce the time the ball is shown
before the cups close. - Use more complex swap paths. - Introduce brief
pauses between some swaps to prevent predictable rhythm. - Increase the
number of cups only when the layout remains clear.

Never move cups so quickly that they become visually impossible to
track.

## 5.6 Scoring

-   Correct cup: +20
-   Incorrect cup: 0
-   Round completion bonus: +10
-   Optional consecutive-correct streak bonus.

Track: - Correct guesses - Incorrect guesses - Highest round completed -
Total swaps observed - Completion time

## 5.7 Edge cases

-   Do not allow selection before shuffling completes.
-   Prevent double selection.
-   Ensure the ball remains under exactly one cup.
-   Reset cup positions and ball ownership correctly on retry.
-   Stop all active animations when restarting or leaving the minigame.

------------------------------------------------------------------------

# 6. Language --- Word Scramble

## 6.1 Objective

The player is shown a scrambled set of letters and must rearrange them
to form the correct word.

This minigame practices word recognition, spelling, and language
retrieval.

## 6.2 Gameplay flow

1.  Display a scrambled word.
2.  Show the number of letters in the answer.
3.  Optionally show a category or short clue.
4.  The player rearranges the letters into the correct order.
5.  The player submits the word.
6.  If correct:
    -   Show positive feedback.
    -   Award points.
    -   Continue to the next word.
7.  If incorrect:
    -   Show brief feedback.
    -   Allow another attempt if attempts remain.
8.  After the configured number of words, show the results screen.

## 6.3 Controls and UI

Support one or both input styles, depending on the project's existing UI
conventions:

**Option A --- Letter tiles** - Display each scrambled letter as a
selectable tile. - The player selects letters in the order they
belong. - Selected letters move into answer slots. - Allow the player to
remove a selected letter and return it to the available tiles. - Provide
a Clear and Submit button.

**Option B --- Text input** - The player types the answer into an input
field. - Normalize case and trim leading/trailing spaces before
checking. - Do not treat letter case as meaningful.

Prefer letter tiles if the project is primarily mouse/touch-driven and
already uses tile-based interactions.

## 6.4 Difficulty progression

Suggested five-round progression:

  Round      Word length Clue
  ------- -------------- --------------------------
  1         3--4 letters Clear category
  2         4--5 letters Category
  3         5--6 letters Short definition
  4         6--7 letters Less direct clue
  5         7--8 letters Optional or minimal clue

Use familiar words at the beginning and less common words later. Avoid
obscure answers that depend on specialist knowledge.

## 6.5 Word data

Keep words in a separate data collection so the content can be expanded
without changing gameplay logic.

Each word entry should support: - Correct answer - Scrambled letters -
Category or clue - Difficulty - Optional definition

Generate scrambled letters from the correct answer. Ensure the scramble
is not identical to the answer unless the word has no meaningful
alternative arrangement. Avoid accidentally generating an invalid letter
count.

## 6.6 Scoring

-   Correct on first attempt: +20
-   Correct on later attempt: +10
-   Incorrect attempt: 0
-   Hint used: optional score reduction
-   Completion bonus: +10

Track: - Correct words - Incorrect attempts - First-try answers - Hints
used - Time to completion

## 6.7 Edge cases

-   Do not accept an empty answer.
-   Prevent duplicate letter selection.
-   Ensure every letter tile can be returned to the available pool.
-   Normalize text input consistently.
-   Handle words with repeated letters correctly.
-   Do not repeat a word within the same run unless explicitly
    configured.

------------------------------------------------------------------------

# 7. Shared Results Screen

Use a consistent result screen across all minigames.

## 7.1 Required information

-   **Training Complete** or **Challenge Complete**
-   Minigame name
-   Large score display, such as `4 / 5` or `80%`
-   XP earned
-   Correct and incorrect totals
-   Time taken, if relevant
-   One short feedback message
-   Retry button
-   Continue button
-   Optional expandable **Review Answers** section

## 7.2 Game-specific statistics

Include relevant secondary statistics without overcrowding the screen:

-   Memory Matrix: cells recalled correctly and highest round
-   Reaction Speed: average reaction time, target hits, color accuracy,
    false starts
-   Spot the Difference: differences found and incorrect clicks
-   Shell Game: correct guesses and highest shuffle round
-   Word Scramble: words solved and first-try answers

## 7.3 Result behavior

-   Retry starts a fresh run and resets the current minigame's temporary
    state.
-   Continue returns to the appropriate NeuroNet progression or skill
    screen.
-   Award XP once per completed run.
-   Ensure the result screen displays the final values from the run, not
    values that can change after returning to the menu.
-   Keep the player's earned XP and skill progression synchronized with
    the existing game state.

------------------------------------------------------------------------

# 8. Implementation and Testing Checklist

## General integration

-   [ ] Reuse the existing project architecture and UI style.
-   [ ] Connect each minigame to the correct skill selection.
-   [ ] Add an introduction/instructions state.
-   [ ] Add gameplay, feedback, and results states.
-   [ ] Connect scoring and XP to the existing progression system.
-   [ ] Ensure Retry and Continue work correctly.
-   [ ] Ensure timers, animations, and input listeners are cleaned up
    when leaving a game.

## Memory Matrix

-   [ ] Grid generation works for all configured sizes.
-   [ ] Highlighted cells are unique.
-   [ ] Recall selection and submission work.
-   [ ] Correct, missed, and incorrect cells are identified accurately.
-   [ ] Difficulty increases across rounds.

## Reaction Speed

-   [ ] Don't Blink detects false starts and records reaction time.
-   [ ] Target Smash spawns targets and decoys correctly.
-   [ ] Color Reflex accepts only the current target color.
-   [ ] Stage transitions happen in the correct order.
-   [ ] Overall results include all three stage summaries.

## Spot the Difference

-   [ ] Both images remain aligned and correctly scaled.
-   [ ] Difference hit areas match the displayed images.
-   [ ] Found differences cannot be scored twice.
-   [ ] Round completion triggers when all differences are found.

## Shell Game

-   [ ] Ball is assigned to exactly one cup.
-   [ ] Cup identity remains consistent through swaps.
-   [ ] Cup animations match logical position updates.
-   [ ] Selection is disabled during shuffling.
-   [ ] The final reveal matches the actual ball location.

## Word Scramble

-   [ ] Scrambled letters match the answer's letter count.
-   [ ] Repeated letters work correctly.
-   [ ] Tiles can be selected, deselected, and rearranged.
-   [ ] Correct and incorrect answers are evaluated accurately.
-   [ ] Word difficulty increases across rounds.

## Final playtest

-   [ ] Complete each minigame from start to finish.
-   [ ] Test every difficulty level.
-   [ ] Test incorrect answers and invalid input.
-   [ ] Test Retry and Continue.
-   [ ] Confirm score and XP are not duplicated.
-   [ ] Confirm there are no stuck timers, animations, or disabled
    controls.
-   [ ] Confirm the experience is understandable without developer
    assistance.

------------------------------------------------------------------------

# 9. Scope Boundaries

Implement only the five selected minigames in this specification:

-   Memory Matrix
-   Reaction Speed (Don't Blink → Target Smash → Color Reflex)
-   Spot the Difference
-   Shell Game
-   Word Scramble

Do not invent or implement additional minigames for Problem Solving,
Creativity, or other skills as part of this task.

Before making structural changes, inspect the existing project and
identify: 1. The current engine/framework and scene or page structure.
2. The existing skill-selection flow. 3. The current minigame
implementation, if any. 4. The current score, XP, and progression logic.
5. Existing reusable UI components and assets.

Then implement these games within the established architecture. Preserve
existing functionality and avoid replacing working systems just to match
this document.
