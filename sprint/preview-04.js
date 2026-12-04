import { startDontBlink } from '../docs/public/play/dont-blink.js?v=benchmark-rows';
import { mountMinigame } from '../docs/public/play/minigame.js?v=benchmark-rows';
import { displayNameKey } from '../docs/public/play/session.js';

if (!sessionStorage.getItem(displayNameKey)) {
  sessionStorage.setItem(displayNameKey, 'Sprint preview');
}

mountMinigame(document.querySelector('#dont-blink-preview'), {
  minigameId: 'dont-blink-preview',
  skillId: 'reaction-speed',
  brainSector: 5,
  benchmark: { metric: { label: 'Average reaction time', unit: ' ms', lowerIsBetter: true } },
  name: 'Don’t Blink Preview',
  instructions: 'Wait for GO, then click or press Enter as quickly as you can. This preview covers five attempts in Stage 1.',
  returnUrl: '../docs/public/play/',
  completionXp: 0,
  performanceXp: 0,
  start(run) {
    startDontBlink(run, run.finish);
  },
});
