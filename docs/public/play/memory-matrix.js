import { mountMinigame } from './minigame.js?v=benchmark-rows';

const levels = [
  { size: 3, patternCount: 1, flashMs: 3000 },
  { size: 4, patternCount: 2, flashMs: 2000 },
  { size: 5, patternCount: 3, flashMs: 1500 },
];
const tilesPerPattern = 3;

function drawPatterns(size, count) {
  const patterns = new Map();
  while (patterns.size < count) {
    const pool = Array.from({ length: size ** 2 }, (_, index) => index);
    const tiles = Array.from({ length: tilesPerPattern }, () => {
      const position = Math.floor(Math.random() * pool.length);
      return pool.splice(position, 1)[0];
    });
    tiles.sort((first, second) => first - second);
    patterns.set(tiles.join(','), new Set(tiles));
  }
  return [...patterns.values()];
}

function startRun({ play, signal, finish }) {
  let timer;
  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let answeredPatterns = 0;

  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });

  function startLevel(levelIndex) {
    const { size, patternCount, flashMs } = levels[levelIndex];
    const patterns = drawPatterns(size, patternCount);
    const selected = new Set();
    let patternIndex = 0;
    let phase = 'preview';

    const progress = document.createElement('p');
    progress.textContent = `Level ${levelIndex + 1} of ${levels.length}`;

    const prompt = document.createElement('p');
    prompt.className = 'matrix-prompt';
    prompt.setAttribute('role', 'status');

    const grid = document.createElement('div');
    grid.className = 'matrix-grid';
    grid.style.setProperty('--matrix-size', size);
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Memory grid');

    const submit = document.createElement('button');
    submit.type = 'button';
    submit.disabled = true;
    submit.textContent = 'Submit pattern';

    const tiles = Array.from({ length: size ** 2 }, (_, index) => {
      const tile = document.createElement('button');
      const name = `Row ${Math.floor(index / size) + 1}, column ${index % size + 1}`;
      tile.type = 'button';
      tile.disabled = true;
      tile.setAttribute('aria-label', name);
      tile.setAttribute('aria-pressed', 'false');
      tile.addEventListener('click', () => {
        if (phase !== 'recall') return;
        if (selected.has(index)) selected.delete(index);
        else selected.add(index);
        tile.setAttribute('aria-pressed', String(selected.has(index)));
      }, { signal });
      return { tile, name };
    });

    function flash() {
      phase = 'preview';
      selected.clear();
      for (const { tile } of tiles) {
        tile.disabled = true;
        tile.setAttribute('aria-pressed', 'false');
      }
      const index = patternIndex;
      prompt.textContent = `Memorize pattern ${index + 1} of ${patternCount}.`;
      for (const tileIndex of patterns[index]) {
        const { tile, name } = tiles[tileIndex];
        tile.dataset.state = 'target';
        tile.setAttribute('aria-label', `${name}, highlighted`);
      }
      timer = setTimeout(() => {
        for (const tileIndex of patterns[index]) {
          const { tile, name } = tiles[tileIndex];
          delete tile.dataset.state;
          tile.setAttribute('aria-label', name);
        }
        beginRecall();
      }, flashMs);
    }

    function beginRecall() {
      phase = 'recall';
      for (const { tile } of tiles) {
        tile.disabled = false;
      }
      submit.disabled = false;
      prompt.textContent = `Recreate pattern ${patternIndex + 1} of ${patternCount}.`;
      tiles[0].tile.focus();
    }

    submit.addEventListener('click', () => {
      if (phase !== 'recall') return;
      phase = 'submitted';
      submit.disabled = true;
      const targets = patterns[patternIndex];
      const correct = [...selected].filter(index => targets.has(index)).length;
      const incorrect = selected.size - correct;
      correctCount += correct;
      incorrectCount += incorrect;
      score += Math.max(0, 10 * correct - 5 * incorrect + 10);
      answeredPatterns += 1;

      if (patternIndex + 1 < patternCount) {
        patternIndex += 1;
        flash();
      } else if (levelIndex + 1 < levels.length) {
        startLevel(levelIndex + 1);
      } else {
        finish({
          score,
          maxScore: answeredPatterns * (10 * tilesPerPattern + 10),
          accuracy: correctCount / (answeredPatterns * tilesPerPattern),
          correctCount,
          incorrectCount,
          statistics: {
            'Missed tiles': answeredPatterns * tilesPerPattern - correctCount,
            'Levels completed': levels.length,
          },
        });
      }
    }, { signal });

    const actions = document.createElement('div');
    actions.className = 'matrix-actions';
    actions.append(submit);
    grid.append(...tiles.map(({ tile }) => tile));
    play.replaceChildren(progress, prompt, grid, actions);
    flash();
  }

  startLevel(0);
}

mountMinigame(document.querySelector('#memory-matrix'), {
  minigameId: 'memory-matrix',
  skillId: 'memory',
  brainSector: 1,
  perfectMessage: 'You had every pattern locked in.',
  name: 'Memory Matrix',
  instructions: 'Watch the highlighted tiles, then recreate the pattern and submit before the next one appears.',
  completionXp: 10,
  performanceXp: 20,
  start: startRun,
});
