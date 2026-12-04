import { mountMinigame } from '../docs/public/play/minigame.js?v=benchmark-rows';
import { displayNameKey } from '../docs/public/play/session.js';

const returnUrl = '../docs/public/play/';
if (!sessionStorage.getItem(displayNameKey)) {
  sessionStorage.setItem(displayNameKey, 'Sprint preview');
}

mountMinigame(document.querySelector('#preview'), {
  minigameId: 'sprint-01-preview',
  skillId: 'pattern-recognition',
  brainSector: 3,
  name: 'Minigame Flow Preview',
  instructions: 'Choose the next number in each of two sequences to try the shared training flow.',
  returnUrl,
  completionXp: 10,
  performanceXp: 20,
  start({ play, signal, showFeedback, finish }) {
    const rounds = [
      { sequence: '2, 4, 8, 16', options: [24, 32], answer: 32 },
      { sequence: '3, 7, 11, 15', options: [19, 20], answer: 19 },
    ];
    let index = 0;
    let correct = 0;

    function renderRound() {
      const round = rounds[index];
      const progress = document.createElement('p');
      progress.textContent = `Round ${index + 1} of ${rounds.length}`;
      const sequence = document.createElement('p');
      sequence.className = 'sequence';
      sequence.textContent = `${round.sequence}, ?`;
      const options = document.createElement('div');
      options.className = 'results-actions';
      const buttons = round.options.map(answer => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = answer;
        button.addEventListener('click', () => {
          buttons.forEach(option => { option.disabled = true; });
          const matched = answer === round.answer;
          if (matched) correct += 1;
          const lastRound = index === rounds.length - 1;
          showFeedback(matched ? 'Correct.' : `Incorrect. The answer is ${round.answer}.`, () => {
            index += 1;
            if (lastRound) {
              finish({
                score: correct,
                maxScore: rounds.length,
                accuracy: correct / rounds.length,
                correctCount: correct,
                incorrectCount: rounds.length - correct,
              });
            } else {
              renderRound();
            }
          }, lastRound ? 'Show results' : 'Next round');
        }, { signal });
        return button;
      });
      options.append(...buttons);
      play.replaceChildren(progress, sequence, options);
      buttons[0].focus();
    }

    renderRound();
  },
});
