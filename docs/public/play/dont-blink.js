const attemptCount = 5;
const minWaitMs = 1500;
const maxWaitMs = 3500;
const responseMs = 1500;
const pointsPerAttempt = 100;

function formatTime(milliseconds) {
  return milliseconds === null ? 'No valid reactions' : `${Math.round(milliseconds)} ms`;
}

export function startDontBlink({ play, signal, showFeedback }, onComplete) {
  const reactionTimes = [];
  let attempt = 0;
  let falseStarts = 0;
  let timeouts = 0;
  let score = 0;
  let phase;
  let goAt;
  let timer;

  const stage = document.createElement('p');
  stage.className = 'eyebrow';
  stage.textContent = 'Stage 1 of 3 · Don’t Blink';

  const progress = document.createElement('p');
  const prompt = document.createElement('p');
  prompt.setAttribute('role', 'status');

  const target = document.createElement('button');
  target.type = 'button';
  target.className = 'reaction-target';
  target.addEventListener('keydown', event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) respond(event.timeStamp);
  }, { signal });
  target.addEventListener('click', event => respond(event.timeStamp), { signal });
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  play.append(stage, progress, prompt, target);

  function respond(inputTime) {
    if (phase === 'waiting') {
      record('early');
    } else if (phase === 'go') {
      const elapsed = inputTime - goAt;
      if (elapsed < 0) record('early');
      else if (elapsed >= responseMs) record('timeout');
      else record('hit', elapsed);
    }
  }

  function startAttempt() {
    attempt += 1;
    phase = 'waiting';
    progress.textContent = `Attempt ${attempt} of ${attemptCount}`;
    prompt.textContent = 'Wait for it…';
    target.textContent = 'Wait';
    target.dataset.state = 'waiting';
    target.disabled = false;
    target.focus();

    const wait = minWaitMs + Math.random() * (maxWaitMs - minWaitMs);
    timer = setTimeout(() => {
      phase = 'go';
      prompt.textContent = 'Go! Activate the target now.';
      target.textContent = 'GO';
      target.dataset.state = 'go';
      goAt = performance.now();
      timer = setTimeout(() => record('timeout'), responseMs);
    }, wait);
  }

  function record(outcome, elapsed) {
    phase = 'recorded';
    clearTimeout(timer);
    target.disabled = true;
    target.dataset.state = outcome;

    let feedback;
    if (outcome === 'hit') {
      reactionTimes.push(elapsed);
      score += Math.max(1, Math.round(pointsPerAttempt * (1 - elapsed / responseMs)));
      feedback = `Reaction time: ${formatTime(elapsed)}.`;
    } else if (outcome === 'early') {
      falseStarts += 1;
      feedback = 'False start. Wait for GO before activating the target.';
    } else {
      timeouts += 1;
      feedback = 'Time expired. Try to react before the signal clears.';
    }
    target.textContent = 'Attempt recorded';
    prompt.textContent = '';

    if (attempt < attemptCount) {
      showFeedback(feedback, startAttempt, 'Next attempt');
      return;
    }

    const correctCount = reactionTimes.length;
    const average = correctCount ? reactionTimes.reduce((total, time) => total + time, 0) / correctCount : null;
    const best = correctCount ? Math.min(...reactionTimes) : null;
    const statistics = {
      'Average reaction': formatTime(average),
      'Best reaction': formatTime(best),
      'False starts': falseStarts,
      'Timeouts': timeouts,
    };
    const latest = reactionTimes.at(-1) ?? null;
    const recap = { 'Reaction time': formatTime(latest), ...statistics };
    onComplete({
      recap,
      benchmarkValue: average,
      score,
      maxScore: attemptCount * pointsPerAttempt,
      accuracy: correctCount / attemptCount,
      correctCount,
      incorrectCount: falseStarts + timeouts,
      statistics,
    });
  }

  startAttempt();
}
