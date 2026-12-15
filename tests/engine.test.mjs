// Headless audit of the whole Twin Panels campaign: every scene builds,
// every difference is findable, and the advertised totals are real.
import assert from 'node:assert/strict';
import { buildScene, rightCast, campaignTotals, differenceCount } from '../game/src/scenes.js';
import { createGame, clickPanel, useHint, tick, remaining, starsFor } from '../game/src/engine.js';
import { THEMES, SCENE_COUNT } from '../game/src/themes.js';

assert.equal(SCENE_COUNT, 60);
assert.equal(THEMES.length, 12);

const totals = campaignTotals();
assert.equal(totals.scenes, 60);
assert.equal(totals.themes, 12);
assert.ok(totals.differences >= 500, `expected 500+ differences, got ${totals.differences}`);
assert.ok(totals.objects >= 2000, `expected 2000+ objects, got ${totals.objects}`);
console.log(`campaign: ${totals.scenes} scenes, ${totals.themes} themes, ${totals.differences} differences, ${totals.objects} objects`);

for (let i = 0; i < SCENE_COUNT; i += 1) {
  const scene = buildScene(i);
  assert.equal(scene.differences.length, differenceCount(i), `scene ${i} diff count`);
  assert.ok(scene.cast.length >= 20, `scene ${i} cast too sparse`);
  const kinds = new Set(scene.cast.map((o) => o.kind));
  assert.ok(kinds.size >= 4, `scene ${i} lacks variety`);
  for (const diff of scene.differences) {
    assert.ok(diff.x > 0 && diff.x < 560 && diff.y > 0 && diff.y < 560, `scene ${i} diff in panel`);
  }
  const right = rightCast(scene);
  const missing = scene.differences.filter((d) => d.type === 'missing').length;
  const extra = scene.differences.filter((d) => d.type === 'extra').length;
  assert.equal(right.length, scene.cast.length - missing + extra, `scene ${i} right cast`);
  // Deterministic: rebuilding yields the identical scene.
  assert.deepEqual(buildScene(i).differences, scene.differences);
}

// A perfect hunt wins every scene and earns three stars.
for (const index of [0, 17, 33, 59]) {
  const game = createGame(index, 'classic');
  for (const diff of game.scene.differences) {
    assert.equal(clickPanel(game, diff.x, diff.y).result, 'found');
  }
  assert.equal(game.status, 'won');
  assert.equal(remaining(game), 0);
  assert.equal(starsFor(game), 3);
  assert.ok(game.score > 0);
}

// A miss costs time and breaks the combo; a hint costs score.
{
  const game = createGame(4, 'expert');
  const first = game.scene.differences[0];
  clickPanel(game, first.x, first.y);
  assert.equal(game.combo, 1);
  const before = game.timeLeft;
  assert.equal(clickPanel(game, 4, 4).result, 'miss');
  assert.equal(game.combo, 0);
  assert.ok(game.timeLeft < before);
  const hinted = useHint(game);
  assert.ok(hinted && !game.found.has(hinted.id));
}

// The clock can end a hunt.
{
  const game = createGame(0, 'relaxed');
  tick(game, 100000);
  assert.equal(game.status, 'lost');
}

console.log('all Twin Panels tests passed');
