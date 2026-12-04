import { showBenchmark } from './results-benchmark.js';
import { displayNameKey, xpKey } from './session.js';
import { mountBackgroundBrain } from './brain.js';

const questions = [
  { sequence: '2, 4, 8, 16', answer: 32, rule: 'Double the previous number.' },
  { sequence: '3, 7, 11, 15', answer: 19, rule: 'Add four each time.' },
  { sequence: '1, 4, 9, 16', answer: 25, rule: 'These are consecutive squares. Five squared is 25.' },
  { sequence: '30, 25, 20, 15', answer: 10, rule: 'Subtract five each time.' },
  { sequence: '1, 1, 2, 3, 5', answer: 8, rule: 'Add the previous two numbers.' },
];

const xpPerAnswer = 50;
const parietalSector = 3;
const questionTimeMs = 20_000;
const explanationTimeMs = 2_500;
const elements = Object.fromEntries(
  ['step', 'play', 'progress', 'sequence',
    'answer-form', 'answer', 'submit', 'feedback', 'training',
    'question-timer', 'timer-seconds', 'answer-review', 'training-brain',
    'training-results', 'results-title', 'results-brain',
    'result-score', 'result-time', 'result-xp']
    .map(id => [id, document.getElementById(id)])
);

let questionIndex = 0;
let score = 0;
let elapsedMs = 0;
let answered = false;
let deadline;
let timer;
let explanationTimer;

function renderCountdown(remaining) {
  const label = `${Math.ceil(remaining / 1000)}s`;
  if (elements['timer-seconds'].textContent !== label) {
    elements['timer-seconds'].textContent = label;
  }
  const timerElement = elements['question-timer'];
  timerElement.style.setProperty('--remaining', 100 * remaining / questionTimeMs);
  timerElement.classList.toggle('timer-urgent', remaining < 5_000);
}

function tick(index) {
  if (index !== questionIndex || answered) return;
  const remaining = deadline - performance.now();
  if (remaining <= 0) {
    recordAnswer(true);
  } else {
    renderCountdown(remaining);
  }
}

function startTimer() {
  clearInterval(timer);
  const index = questionIndex;
  timer = setInterval(() => tick(index), 100);
  tick(index);
}

function showQuestion() {
  answered = false;
  elements.step.textContent = `Question ${questionIndex + 1} of ${questions.length}`;
  elements.sequence.textContent = `${questions[questionIndex].sequence}, ?`;
  elements.progress.value = questionIndex;
  elements.answer.value = '';
  elements.answer.disabled = false;
  elements.submit.disabled = false;
  elements.feedback.textContent = '';
  elements['question-timer'].hidden = false;
  elements.answer.focus({ preventScroll: true });
  deadline = performance.now() + questionTimeMs;
  startTimer();
}

function finishChallenge() {
  const reward = score * xpPerAnswer;
  const xp = Number(sessionStorage.getItem(xpKey)) || 0;
  sessionStorage.setItem(xpKey, String(xp + reward));
  const seconds = Math.ceil(elapsedMs / 1000);
  const time = [Math.floor(seconds / 60), seconds % 60]
    .map(part => String(part).padStart(2, '0')).join(':');
  elements['result-score'].textContent = `${Math.round(score / questions.length * 100)}%`;
  elements['result-time'].textContent = time;
  showBenchmark(document.querySelector('[data-benchmark]'), { label: 'Score', value: score });
  elements['result-xp'].textContent = `+${reward} XP`;
  elements['training-brain'].dataset.highlightSector = parietalSector;
  elements['results-brain'].append(elements['training-brain']);
  elements.training.hidden = true;
  elements['training-results'].hidden = false;
  elements['results-title'].focus();
}

function recordAnswer(timedOut) {
  const answer = elements.answer.valueAsNumber;
  if (answered || questionIndex >= questions.length ||
      (!timedOut && !Number.isInteger(answer))) return;
  answered = true;
  elapsedMs += Math.min(questionTimeMs, Math.max(0, questionTimeMs - (deadline - performance.now())));
  clearInterval(timer);
  elements['question-timer'].hidden = true;
  const question = questions[questionIndex];
  const correct = answer === question.answer;
  if (correct) score += 1;
  const review = document.createElement('li');
  const response = elements.answer.value || (elements.answer.validity.badInput ? 'Invalid number' : 'Unanswered');
  review.textContent = `Question ${questionIndex + 1}: ${response}. ${correct ? 'Correct.' : `Answer: ${question.answer}.`}`;
  elements['answer-review'].append(review);
  elements.progress.value = questionIndex + 1;
  if (!correct) {
    advanceQuestion();
    return;
  }

  elements.feedback.textContent = `Correct. ${question.rule}`;
  elements.answer.disabled = true;
  elements.submit.disabled = true;
  elements.feedback.focus();
  explanationTimer = setTimeout(advanceQuestion, explanationTimeMs);
}

elements['answer-form'].addEventListener('submit', event => {
  event.preventDefault();
  recordAnswer(performance.now() >= deadline);
});

function advanceQuestion() {
  if (!answered || questionIndex >= questions.length) return;
  clearTimeout(explanationTimer);
  explanationTimer = undefined;
  questionIndex += 1;
  if (questionIndex === questions.length) finishChallenge();
  else showQuestion();
}

elements.feedback.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing || explanationTimer === undefined) return;
  event.preventDefault();
  if (!event.repeat) advanceQuestion();
});

if (sessionStorage.getItem(displayNameKey)) {
  elements.training.hidden = false;
  mountBackgroundBrain(elements['training-brain']);
  showQuestion();
  addEventListener('pagehide', () => clearInterval(timer));
  addEventListener('pageshow', event => {
    if (event.persisted && !answered) startTimer();
  });
} else {
  location.replace('./');
}
