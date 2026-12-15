// Game rules for Twin Panels: scoring, combos, the clock, hints and the
// three difficulty modes. Pure logic with no DOM, so the Node tests can
// play whole scenes headlessly.

import { buildScene } from './scenes.js';
import { distance } from './random.js';

export const MODES = {
  relaxed: { id: 'relaxed', name: 'Relaxed', secondsPerDiff: 45, radiusBonus: 14, hints: 5, wrongPenalty: 3 },
  classic: { id: 'classic', name: 'Classic', secondsPerDiff: 30, radiusBonus: 4, hints: 3, wrongPenalty: 5 },
  expert: { id: 'expert', name: 'Expert', secondsPerDiff: 20, radiusBonus: -6, hints: 1, wrongPenalty: 8 },
};

export function createGame(sceneIndex, modeId = 'classic') {
  const scene = buildScene(sceneIndex);
  const mode = MODES[modeId] ?? MODES.classic;
  return {
    scene, mode,
    found: new Set(),
    score: 0, combo: 0, bestCombo: 0, mistakes: 0,
    hintsLeft: mode.hints, hintedId: null,
    timeLeft: scene.differences.length * mode.secondsPerDiff,
    elapsed: 0, status: 'playing', lastEvent: 'Find every difference!',
  };
}

export function remaining(game) {
  return game.scene.differences.length - game.found.size;
}

export function clickPanel(game, x, y) {
  if (game.status !== 'playing') return { result: 'ignored' };
  for (const diff of game.scene.differences) {
    if (game.found.has(diff.id)) continue;
    if (distance(x, y, diff.x, diff.y) <= diff.radius + game.mode.radiusBonus) {
      game.found.add(diff.id);
      game.combo += 1;
      game.bestCombo = Math.max(game.bestCombo, game.combo);
      const gained = 100 + (game.combo - 1) * 25;
      game.score += gained;
      if (game.hintedId === diff.id) game.hintedId = null;
      game.lastEvent = remaining(game) === 0
        ? 'Scene complete!'
        : `Found one! +${gained} · ${remaining(game)} to go`;
      if (remaining(game) === 0) {
        game.status = 'won';
        game.score += Math.ceil(game.timeLeft) * 10;
      }
      return { result: 'found', diff, gained };
    }
  }
  game.combo = 0;
  game.mistakes += 1;
  game.timeLeft = Math.max(0, game.timeLeft - game.mode.wrongPenalty);
  game.lastEvent = `Not there — minus ${game.mode.wrongPenalty} seconds`;
  if (game.timeLeft <= 0) game.status = 'lost';
  return { result: 'miss' };
}

export function useHint(game) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return null;
  const unfound = game.scene.differences.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return null;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 150);
  game.combo = 0;
  const diff = unfound[game.hintsLeft % unfound.length];
  game.hintedId = diff.id;
  const side = diff.x < 280 ? 'left half' : 'right half';
  const band = diff.y < 200 ? 'near the top' : diff.y > 380 ? 'near the bottom' : 'in the middle';
  game.lastEvent = `Hint: look ${band}, ${side} (−150)`;
  return diff;
}

export function tick(game, seconds) {
  if (game.status !== 'playing') return game.status;
  game.elapsed += seconds;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) {
    game.status = 'lost';
    game.lastEvent = 'Out of time — the unfound differences are circled in grey';
  }
  return game.status;
}

export function starsFor(game) {
  if (game.status !== 'won') return 0;
  if (game.mistakes === 0 && game.hintsLeft === game.mode.hints) return 3;
  if (game.mistakes <= 2) return 2;
  return 1;
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
