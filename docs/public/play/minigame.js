import { showBenchmark } from './results-benchmark.js';
import { mountBackgroundBrain } from './brain.js';
import { displayNameKey, xpKey } from './session.js';

const shellMarkup = `
  <a class="brain-back" href="./" aria-label="Return to brain">←</a>
  <section class="card minigame-card" aria-labelledby="minigame-title" hidden>
    <h1 id="minigame-title" tabindex="-1"></h1>
    <p data-intro></p>
    <button type="button" data-start>Start</button>
    <div data-play hidden></div>
    <p class="feedback" role="status" data-feedback></p>
    <button type="button" data-next hidden>Next round</button>
  </section>
  <section class="card training-results" aria-labelledby="results-title" hidden>
    <h1 id="results-title" tabindex="-1">Results</h1>
    <div class="results-summary">
      <div id="results-brain" aria-hidden="true"><canvas id="training-brain"></canvas></div>
      <dl class="results-stats">
        <div><dt>Score</dt><dd data-score></dd></div>
        <div><dt>Time</dt><dd data-time></dd></div>
        <div><dt>XP Earned</dt><dd id="result-xp"></dd></div>
      </dl>
    </div>
    <div class="results-complete">
      <span aria-hidden="true">✓</span>
      <div data-message></div>
    </div>
    <div class="results-actions">
      <button type="button" data-retry><span aria-hidden="true">↻</span> Retry</button>
      <a class="results-continue" href="./">Continue <span aria-hidden="true">›</span></a>
    </div>
    <dl class="results-stats results-reaction" data-result-recap hidden></dl>
    <section class="results-benchmark" data-benchmark></section>
    <details class="results-review">
      <summary>View details</summary>
      <dl data-stats></dl>
    </details>
  </section>
`;

function createStatRow([label, value]) {
  const row = document.createElement('div');
  const term = document.createElement('dt');
  const detail = document.createElement('dd');
  term.textContent = label;
  detail.textContent = value;
  row.append(term, detail);
  return row;
}

export function mountMinigame(root, game) {
  const returnUrl = game.returnUrl ?? './';
  if (!sessionStorage.getItem(displayNameKey)) {
    location.replace(returnUrl);
    return;
  }

  root.innerHTML = shellMarkup;
  root.querySelectorAll('a').forEach(link => { link.href = returnUrl; });
  const [training, results] = root.querySelectorAll(':scope > section');
  const title = training.querySelector('h1');
  const intro = root.querySelector('[data-intro]');
  const start = root.querySelector('[data-start]');
  const play = root.querySelector('[data-play]');
  const feedback = root.querySelector('[data-feedback]');
  const next = root.querySelector('[data-next]');
  const resultTitle = results.querySelector('h1');
  const stats = root.querySelector('[data-stats]');
  const resultKey = `neuronet-result:${game.minigameId}`;
  let activeRun;
  let resultBrain;

  function showResults(result) {
    training.hidden = true;
    results.hidden = false;
    const canvas = root.querySelector('#training-brain');
    canvas.dataset.highlightSector = game.brainSector;
    canvas.hidden = false;
    resultBrain = new AbortController();
    mountBackgroundBrain(canvas, resultBrain.signal);

    const minutes = Math.floor(result.durationSeconds / 60);
    const seconds = result.durationSeconds % 60;
    const time = [minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
    root.querySelector('[data-score]').textContent = `${result.score} / ${result.maxScore}`;
    root.querySelector('[data-time]').textContent = time;
    root.querySelector('#result-xp').textContent = `+${result.xpEarned} XP`;

    const recap = root.querySelector('[data-result-recap]');
    const reactionRows = typeof result.recap === 'string'
      ? { 'Reaction time': /^Reaction time: ([^.]+)\./.exec(result.recap)?.[1] ?? 'Unavailable', ...result.statistics }
      : result.recap;
    recap.replaceChildren(...Object.entries(reactionRows ?? {}).map(createStatRow));
    recap.hidden = !reactionRows;
    const benchmark = game.benchmark;
    showBenchmark(root.querySelector('[data-benchmark]'),
      benchmark ? { ...benchmark.metric, value: result.benchmarkValue } : { label: 'Score', value: result.score },
      benchmark?.reference);

    const rows = [
      ['Accuracy', `${Math.round(result.accuracy * 100)}%`],
      ['Correct', result.correctCount],
      ['Incorrect', result.incorrectCount],
      ...Object.entries(result.statistics).filter(([label]) => !Object.hasOwn(reactionRows ?? {}, label)),
    ];
    stats.replaceChildren(...rows.map(createStatRow));
    const encouragement = result.accuracy === 1
      ? game.perfectMessage ?? 'Perfect run. Nicely done!'
      : game.completionMessage ?? 'Great job seeing it through!';
    root.querySelector('[data-message]').textContent = `You completed ${game.name}! ${encouragement}`;
    root.querySelector('details').open = false;
    resultTitle.focus();
  }

  function begin() {
    if (activeRun && !activeRun.signal.aborted) return;
    resultBrain?.abort();
    sessionStorage.removeItem(resultKey);
    const run = new AbortController();
    activeRun = run;
    const startedAt = performance.now();
    let advance;

    training.hidden = false;
    results.hidden = true;
    intro.hidden = true;
    start.hidden = true;
    play.hidden = false;
    play.replaceChildren();
    feedback.textContent = '';
    next.hidden = true;
    title.focus();

    next.addEventListener('click', () => {
      if (!advance) return;
      const action = advance;
      advance = undefined;
      next.hidden = true;
      feedback.textContent = '';
      play.inert = false;
      title.focus();
      action();
    }, { signal: run.signal });

    // Use the signal for run listeners and cancel game timers or animations on abort.
    game.start({
      play,
      signal: run.signal,
      showFeedback(message, onNext, label = 'Next round') {
        if (run.signal.aborted || advance) return;
        advance = onNext;
        play.inert = true;
        feedback.textContent = message;
        next.textContent = label;
        next.hidden = false;
        next.focus();
      },
      finish({ score, maxScore, accuracy, correctCount, incorrectCount, statistics = {}, recap, benchmarkValue }) {
        if (run.signal.aborted) return;
        const performanceRatio = maxScore > 0 ? Math.min(1, Math.max(0, score / maxScore)) : 0;
        const result = {
          minigameId: game.minigameId,
          skillId: game.skillId,
          score, maxScore, accuracy, correctCount, incorrectCount,
          durationSeconds: Math.ceil((performance.now() - startedAt) / 1000),
          xpEarned: game.completionXp + Math.round(game.performanceXp * performanceRatio),
          completed: true,
          statistics,
          recap,
          benchmarkValue,
        };
        run.abort();
        sessionStorage.setItem(resultKey, JSON.stringify(result));
        const xp = Number(sessionStorage.getItem(xpKey)) || 0;
        try {
          sessionStorage.setItem(xpKey, String(xp + result.xpEarned));
        } catch (error) {
          sessionStorage.removeItem(resultKey);
          throw error;
        }
        showResults(result);
      },
    });
  }

  title.textContent = game.name;
  intro.textContent = game.instructions;
  start.addEventListener('click', begin);
  root.querySelector('[data-retry]').addEventListener('click', () => {
    play.inert = false;
    begin();
  });
  addEventListener('pagehide', () => {
    activeRun?.abort();
    resultBrain?.abort();
  });
  addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });

  const saved = sessionStorage.getItem(resultKey);
  if (saved) {
    showResults(JSON.parse(saved));
  } else {
    training.hidden = false;
    title.focus();
  }
}
