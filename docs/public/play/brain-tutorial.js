const tutorialKey = 'neuronet.brainTutorialSeen';

export function mountBrainTutorial(map, { hasBrain, showLimbic, limbicPoint, pinLimbic, restoreMap }) {
  try {
    if (localStorage.getItem(tutorialKey)) return;
  } catch {
    // Play remains available when storage is blocked.
  }

  const panel = map.querySelector('.brain-tutorial');
  const instructions = map.querySelector('#brain-instructions');
  const message = panel.querySelector('.tutorial-message');
  const next = panel.querySelector('.tutorial-next');
  const skip = panel.querySelector('.tutorial-skip');
  const pointer = map.querySelector('.tutorial-pointer');
  const stage = map.querySelector('.brain-stage');
  const card = map.querySelector('.skill-sector[data-sector="1"]');
  const label = card.querySelector('.sector-label');
  const memory = card.querySelector('.game-tile');
  const heading = map.querySelector('#map-title');
  const events = new AbortController();
  const { signal } = events;
  let step;
  let demo;

  function positionPointer() {
    let point;
    if (step === 'region' && hasBrain) point = limbicPoint();
    if (!point) {
      const target = step === 'drag' ? stage : step === 'region' ? label : memory;
      const rect = target.getBoundingClientRect();
      point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    pointer.style.left = `${point.x}px`;
    pointer.style.top = `${point.y}px`;
  }

  const resize = new ResizeObserver(positionPointer);

  function setStep(value, text) {
    step = value;
    map.dataset.brainTutorial = value;
    message.textContent = text;
  }

  function showMemory() {
    if (step !== 'region') return;
    clearTimeout(demo);
    const focusMemory = document.activeElement === next || document.activeElement === label;
    setStep('memory', 'Select Memory to play Memory Matrix. Click outside the game card to close this tutorial.');
    next.hidden = true;
    pinLimbic();
    resize.observe(memory);
    positionPointer();
    if (focusMemory) memory.focus({ preventScroll: true });
  }

  function showRegion() {
    if (step && step !== 'drag') return;
    setStep('region', hasBrain
      ? 'Click on a part of the brain to choose a game.'
      : 'Select a brain region tab to choose a game.');
    showLimbic();
    positionPointer();
    demo = setTimeout(showMemory, 4200);
  }

  function finish(openingGame = false) {
    if (!step) return;
    const restoreFocus = panel.contains(document.activeElement) || card.contains(document.activeElement);
    step = undefined;
    clearTimeout(demo);
    resize.disconnect();
    events.abort();
    delete map.dataset.brainTutorial;
    panel.hidden = true;
    pointer.hidden = true;
    instructions.hidden = false;
    restoreMap(openingGame);
    try {
      localStorage.setItem(tutorialKey, '1');
    } catch {
      // The tutorial is still finished for this visit.
    }
    if (!openingGame && restoreFocus) heading.focus({ preventScroll: true });
  }

  next.addEventListener('click', () => {
    if (step === 'drag') showRegion();
    else showMemory();
  }, { signal });
  skip.addEventListener('click', () => finish(), { signal });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    finish();
  }, { capture: true, signal });
  document.addEventListener('click', event => {
    if (panel.contains(event.target)) return;
    if (step === 'memory' && memory.contains(event.target)) {
      finish(true);
      return;
    }
    if (step === 'memory' && !card.contains(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      finish();
      return;
    }
    if (event.target.closest('.skill-sector')) {
      event.preventDefault();
      event.stopPropagation();
      if (step === 'region' && label.contains(event.target)) showMemory();
    }
  }, { capture: true, signal });

  instructions.hidden = true;
  panel.hidden = false;
  pointer.hidden = false;
  resize.observe(stage);
  resize.observe(map);
  resize.observe(label);
  window.addEventListener('resize', positionPointer, { signal });
  if (hasBrain && matchMedia('(any-pointer: fine)').matches) {
    setStep('drag', 'Click and drag the brain to rotate it, then release.');
    positionPointer();
  } else {
    showRegion();
  }
  next.focus({ preventScroll: true });

  return {
    dragged() {
      if (step === 'drag') showRegion();
    },
    selectedLimbic: showMemory,
  };
}
