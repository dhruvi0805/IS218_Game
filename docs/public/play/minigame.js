import { displayNameKey, xpKey } from './session.js';

const shellMarkup = `
  <a class="brain-back" href="./" aria-label="Return to brain">←</a>
  <section class="card minigame-card" aria-labelledby="minigame-title" hidden>
    <h1 id="minigame-title" tabindex="-1"></h1>
    <p data-intro></p>
    <button type="button" data-start>Start training</button>
    <div data-play hidden></div>
    <p class="feedback" role="status" data-feedback></p>
    <button type="button" data-next hidden>Next round</button>
  </section>
  <section class="card training-results" aria-labelledby="minigame-result-title" hidden>
    <h1 id="minigame-result-title" tabindex="-1">Training Complete</h1>
    <p data-result-name></p>
    <dl class="results-stats" data-stats></dl>
    <p class="results-complete" data-message></p>
    <div class="results-actions">
      <button type="button" data-retry>Retry</button>
      <a class="results-continue" href="./">Continue <span aria-hidden="true">›</span></a>
    </div>
  </section>
`;

export function mountMinigame(root, game) {
  const returnUrl = game.returnUrl ?? './';
  if (!sessionStorage.getItem(displayNameKey)) {
    location.replace(returnUrl);
    return;
  }

  root.innerHTML = shellMarkup;
  root.querySelectorAll('a').forEach(link => { link.href = returnUrl; });
  const [training, results] = root.querySelectorAll('section');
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

  function showResults(result) {
    training.hidden = true;
    results.hidden = false;
    root.querySelector('[data-result-name]').textContent = game.name;
    const rows = [
      ['Score', `${result.score} / ${result.maxScore}`],
      ['Accuracy', `${Math.round(result.accuracy * 100)}%`],
      ['Correct', result.correctCount],
      ['Incorrect', result.incorrectCount],
      ['XP earned', `+${result.xpEarned} XP`],
    ];
    if (game.showDuration !== false) rows.push(['Time', `${result.durationSeconds} s`]);
    rows.push(...Object.entries(result.statistics));
    stats.replaceChildren(...rows.map(([label, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      row.append(term, detail);
      return row;
    }));
    root.querySelector('[data-message]').textContent = result.message;
    resultTitle.focus();
  }

  function begin() {
    if (activeRun && !activeRun.signal.aborted) return;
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
      finish({ score, maxScore, accuracy, correctCount, incorrectCount, statistics = {} }) {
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
          message: accuracy === 1 ? 'Every answer was correct.' : 'Run complete. Retry to practice again.',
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
  addEventListener('pagehide', () => activeRun?.abort());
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
