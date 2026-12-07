# Sprint 15 — Award XP from minigame scores

Every completed minigame awards **1 XP per point earned** in its final gameplay score. For example, a score of 37 points earns 37 XP. The results screen shows the award, and the existing Brain Skills Map displays it in both the whole-brain total and the associated area card.

## Implementation tasks

- [ ] Calculate XP from the completed run's final points after gameplay bonuses and penalties. Use the raw point score when results display a percentage, accuracy, or reaction time. A zero-point result earns zero XP. Replace the completion reward and percentage-based bonus from [Sprint 01](./01-shared-minigame-flow.md) and use the same conversion for Pattern Recognition's point score.
- [ ] Apply the rule to all playable games: Pattern Recognition (Parietal lobe), Memory Matrix (Limbic system), and Reaction Speed (Cerebellum). Use the final combined score when all Reaction Speed stages form one run. Apply the same rule as Spot the Difference (Occipital lobe), Shell Game (Prefrontal cortex), and Word Scramble (Temporal lobe) become playable.
- [ ] Show the exact award in **XP Earned** on results. Use [Sprint 14's existing award path](./14-brain-map-xp-totals.md) to add that amount once to the whole-brain total and once to the game's area before returning to the map. Preserve XP already earned and reuse the existing counters.
- [ ] Award XP only when a run finishes. Handle a completed replay as a new run, and use the saved award when restoring completed results.

## Acceptance checks

- [ ] For each enabled minigame, finish two runs with different point scores. Verify **XP Earned** matches each final score. Confirm a zero-point result awards zero XP and leaving midway awards none.
- [ ] Starting from a fresh session, earn 37 points in one area and 12 in another. On each return to the map, verify the selected area card reflects its cumulative XP and the brain total updates immediately. The final map should show 37 XP and 12 XP on the respective cards and 49 total XP.
- [ ] Replay a game in an area that already has XP. Verify the award increases that card and the brain total by the same amount. Refresh or revisit results and use browser Back and Forward to confirm the award is never counted twice.
- [ ] Start with XP from an older session using the previous scoring rules. Verify the next award adds to the saved totals without recalculating earlier awards.
