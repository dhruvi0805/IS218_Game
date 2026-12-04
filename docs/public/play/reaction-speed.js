import { startDontBlink } from './dont-blink.js?v=benchmark-rows';
import { mountMinigame } from './minigame.js?v=benchmark-rows';

mountMinigame(document.querySelector('#reaction-speed'), {
  minigameId: 'reaction-speed-stage-1',
  skillId: 'reaction-speed',
  brainSector: 5,
  benchmark: { metric: { label: 'Average reaction time', unit: ' ms', lowerIsBetter: true } },
  name: 'Reaction Speed',
  instructions: 'Stage 1 of 3 · Don’t Blink. Wait for GO, then click or press Enter as quickly as you can. Five attempts are available in this preview.',
  completionXp: 0,
  performanceXp: 0,
  start(run) {
    startDontBlink(run, run.finish);
  },
});
