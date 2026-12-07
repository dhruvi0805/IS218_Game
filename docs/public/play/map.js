import { mountBrain } from './brain.js';
import { displayNameKey, readXp } from './session.js';

const map = document.getElementById('brain-map');
const welcome = document.getElementById('welcome');
const form = document.getElementById('player-form');
const username = document.getElementById('username');
const password = document.getElementById('password');
const submit = document.getElementById('entry-submit');
const modeSwitch = document.getElementById('entry-switch');
const error = document.getElementById('entry-error');

let creatingAccount = false;
let mapShown = false;

const totalXp = document.getElementById('total-xp');
const sectorCounters = map.querySelectorAll('.sector-xp');

function updateXp() {
  const { total, sectors } = readXp();
  totalXp.textContent = total.toLocaleString();
  sectorCounters.forEach(counter => {
    const sector = counter.closest('[data-sector]').dataset.sector;
    counter.textContent = `${(sectors[sector] ?? 0).toLocaleString()} XP`;
  });
  map.style.setProperty('--glow', Math.min(1, total / 1000));
}

function showMap() {
  updateXp();
  welcome.hidden = true;
  document.body.classList.remove('sign-in-page');
  map.hidden = false;
  map.closest('.entry').classList.add('entry--map');
  map.querySelector('h2').focus();
  if (!mapShown) {
    mapShown = true;
    mountBrain(map);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = username.value.trim();
  if (!name || password.value !== 'NeuroNet') {
    const invalid = name ? password : username;
    error.textContent = !name ? 'Enter a username.' : 'Enter NeuroNet as the password.';
    username.removeAttribute('aria-invalid');
    password.removeAttribute('aria-invalid');
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
    return;
  }
  sessionStorage.setItem(displayNameKey, name);
  form.reset();
  showMap();
});

modeSwitch.addEventListener('click', () => {
  creatingAccount = !creatingAccount;
  form.setAttribute('aria-label', creatingAccount ? 'Create an account' : 'Sign in');
  submit.textContent = creatingAccount ? 'Create demo account' : 'Sign in';
  modeSwitch.textContent = creatingAccount ? 'Back to sign in' : 'Create an account';
  password.autocomplete = creatingAccount ? 'new-password' : 'current-password';
  password.value = '';
  error.textContent = '';
  username.removeAttribute('aria-invalid');
  password.removeAttribute('aria-invalid');
  username.focus();
});

if (sessionStorage.getItem(displayNameKey)) showMap();

addEventListener('pageshow', () => {
  if (mapShown) updateXp();
});
