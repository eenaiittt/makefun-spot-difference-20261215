// Twin Panels UI wiring: canvases, HUD, scene map, keyboard, saved progress
// and the deterministic ?shot= states used for the entry screenshots.

import { createGame, clickPanel, useHint, tick, remaining, starsFor, formatClock } from './engine.js';
import { drawPanel } from './render.js';
import { campaignTotals, PANEL_W, PANEL_H } from './scenes.js';
import { playFound, playMiss, playHint, playWin, playTick, toggleMute } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('leftPanel');
const right = $('rightPanel');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const totals = campaignTotals();
$('statScenes').textContent = totals.scenes;
$('statThemes').textContent = totals.themes;
$('statDiffs').textContent = totals.differences;
$('statObjects').textContent = totals.objects.toLocaleString('en-US');

let progress = {};
try { progress = JSON.parse(localStorage.getItem('twin-panels-progress') ?? '{}'); } catch { progress = {}; }

let mode = 'classic';
let game = createGame(0, mode);
let pulse = 0;
let lastSecond = -1;

function saveProgress() {
  try { localStorage.setItem('twin-panels-progress', JSON.stringify(progress)); } catch { /* offline file play */ }
}

function startScene(index) {
  game = createGame(index, mode);
  $('overlay').style.display = 'none';
  $('mapView').style.display = 'none';
  $('boards').style.display = 'flex';
  syncHud();
  draw();
}

function syncHud() {
  $('scenePill').innerHTML = `Scene <b>${game.scene.index + 1} / 60</b> · ${game.scene.name} · ${game.scene.tier}`;
  $('remainCount').textContent = remaining(game);
  $('clock').textContent = formatClock(game.timeLeft);
  $('clockPill').classList.toggle('low', game.timeLeft <= 20 && game.status === 'playing');
  $('score').textContent = game.score.toLocaleString('en-US');
  $('combo').textContent = `×${game.combo}`;
  $('hintsLeft').textContent = game.hintsLeft;
  $('message').textContent = game.lastEvent;
}

function draw() {
  drawPanel(left.getContext('2d'), game.scene, 'left', game, pulse);
  drawPanel(right.getContext('2d'), game.scene, 'right', game, pulse);
}

function onPanelClick(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  const outcome = clickPanel(game, x, y);
  if (outcome.result === 'found') {
    playFound(game.combo);
    if (game.status === 'won') finishScene();
  } else if (outcome.result === 'miss') {
    playMiss();
    event.currentTarget.classList.remove('shake');
    void event.currentTarget.offsetWidth;
    event.currentTarget.classList.add('shake');
    if (game.status === 'lost') showOverlay();
  }
  syncHud();
  draw();
}

function finishScene() {
  const stars = starsFor(game);
  progress[game.scene.index] = Math.max(progress[game.scene.index] ?? 0, stars);
  saveProgress();
  playWin();
  showOverlay();
}

function showOverlay() {
  const won = game.status === 'won';
  $('overlayTitle').textContent = won ? 'Scene complete!' : 'Out of time';
  $('stars').textContent = won ? '★'.repeat(starsFor(game)) + '☆'.repeat(3 - starsFor(game)) : '☆☆☆';
  $('overlayText').textContent = won
    ? `${game.scene.name}: all ${game.scene.differences.length} differences found · score ${game.score.toLocaleString('en-US')} · best combo ×${game.bestCombo}`
    : `${remaining(game)} differences stayed hidden. Their grey rings show where they were.`;
  $('overlay').style.display = 'flex';
}

function buildMap() {
  const grid = $('mapGrid');
  grid.innerHTML = '';
  for (let i = 0; i < 60; i += 1) {
    const probe = createGame(i, mode);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sceneBtn' + (progress[i] ? ' done' : '') + (i === game.scene.index ? ' current' : '');
    btn.innerHTML = `<b>${i + 1}</b>${probe.scene.theme.name}<br>${probe.scene.differences.length} diffs ${'★'.repeat(progress[i] ?? 0)}`;
    btn.addEventListener('click', () => startScene(i));
    grid.appendChild(btn);
  }
  $('mapTitle').textContent = `All ${totals.scenes} scenes · ${totals.themes} themes · ${totals.differences} differences to find`;
}

function toggleMap(force) {
  const show = force ?? $('mapView').style.display !== 'block';
  if (show) buildMap();
  $('mapView').style.display = show ? 'block' : 'none';
  $('boards').style.display = show ? 'none' : 'flex';
}

left.addEventListener('click', onPanelClick);
right.addEventListener('click', onPanelClick);
$('hintBtn').addEventListener('click', () => {
  if (useHint(game)) playHint();
  syncHud();
  draw();
});
$('restartBtn').addEventListener('click', () => startScene(game.scene.index));
$('nextBtn').addEventListener('click', () => startScene((game.scene.index + 1) % 60));
$('mapBtn').addEventListener('click', () => toggleMap());
$('soundBtn').addEventListener('click', (e) => { e.currentTarget.textContent = toggleMute() ? '🔇' : '🔊'; });
$('overlayNext').addEventListener('click', () => startScene((game.scene.index + 1) % 60));
$('overlayRetry').addEventListener('click', () => startScene(game.scene.index));
document.querySelectorAll('button.mode').forEach((btn) => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    document.querySelectorAll('button.mode').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    startScene(game.scene.index);
  });
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') $('hintBtn').click();
  if (key === 'n') $('nextBtn').click();
  if (key === 'r') $('restartBtn').click();
  if (key === 'm') toggleMap();
});

// Screenshot states: deterministic mid-hunt moments for the entry dossier.
function applyShot(name) {
  if (name === 'cover') {
    startScene(2);
    for (const diff of game.scene.differences.slice(0, 3)) clickPanel(game, diff.x, diff.y);
    game.timeLeft = 96;
    game.lastEvent = 'Found one! +150 · 4 to go — click the twin where it changed';
  } else if (name === 'reef') {
    startScene(7);
    for (const diff of game.scene.differences.slice(0, 2)) clickPanel(game, diff.x, diff.y);
    useHint(game);
    game.timeLeft = 141;
  } else if (name === 'map') {
    startScene(14);
    progress = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 2, 7: 1, 8: 3, 9: 2, 10: 3, 11: 2, 12: 3, 13: 2 };
    toggleMap(true);
  } else if (name === 'space') {
    mode = 'expert';
    document.querySelectorAll('button.mode').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === 'expert')));
    startScene(57);
    for (const diff of game.scene.differences.slice(0, 5)) clickPanel(game, diff.x, diff.y);
    game.timeLeft = 58;
    game.lastEvent = 'Expert hunt: 7 still hidden in the Moon Base crowd';
  }
  syncHud();
  draw();
}

if (shot) {
  applyShot(shot);
} else {
  startScene(0);
  let previous = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.1, (now - previous) / 1000);
    previous = now;
    pulse += dt;
    if (game.status === 'playing' && $('mapView').style.display !== 'block') {
      const before = game.status;
      tick(game, dt);
      const second = Math.ceil(game.timeLeft);
      if (second !== lastSecond) {
        lastSecond = second;
        if (second <= 5 && second > 0) playTick();
        syncHud();
      }
      if (before === 'playing' && game.status === 'lost') showOverlay();
    }
    if (game.hintedId !== null || game.found.size) draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
