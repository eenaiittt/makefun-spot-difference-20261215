// Procedural scene builder. A scene is a cast of placed objects plus a list
// of differences; the right panel is the same cast with each difference
// applied. Difficulty climbs across the campaign: early scenes hide five
// differences in a sparse cast, late scenes hide up to fourteen in a crowd.

import { makeRng, sceneSeed, clamp } from './random.js';
import { themeForScene, SCENE_COUNT } from './themes.js';

export const PANEL_W = 560;
export const PANEL_H = 560;

export function differenceCount(sceneIndex) {
  if (sceneIndex < 20) return 5 + (sceneIndex % 3); // 5..7
  if (sceneIndex < 40) return 8 + (sceneIndex % 3); // 8..10
  return 11 + (sceneIndex % 4); // 11..14
}

export function castSize(sceneIndex) {
  return 26 + Math.floor(sceneIndex / 2); // 26..55 objects per picture
}

export function tierName(sceneIndex) {
  if (sceneIndex < 20) return 'Warm-up';
  if (sceneIndex < 40) return 'Sharp Eyes';
  return 'Eagle Eye';
}

const DIFF_TYPES = ['missing', 'recolor', 'resize', 'extra', 'flip', 'detail'];

function placeCast(rng, theme, count) {
  const objects = [];
  let guard = 0;
  while (objects.length < count && guard < count * 40) {
    guard += 1;
    const x = rng.range(46, PANEL_W - 46);
    const y = rng.range(58, PANEL_H - 42);
    const s = rng.range(0.72, 1.28);
    const crowded = objects.some((o) => Math.hypot(o.x - x, o.y - y) < 52);
    if (crowded) continue;
    objects.push({
      id: objects.length,
      kind: rng.pick(theme.kinds),
      x, y, s,
      color: rng.pick(theme.palette),
      flip: rng.chance(0.5) ? -1 : 1,
      detail: rng.chance(0.55),
      wobble: rng.range(0, Math.PI * 2),
    });
  }
  objects.sort((a, b) => a.y - b.y);
  objects.forEach((o, i) => { o.id = i; });
  return objects;
}

export function buildScene(sceneIndex) {
  const index = clamp(Math.floor(sceneIndex), 0, SCENE_COUNT - 1);
  const theme = themeForScene(index);
  const rng = makeRng(sceneSeed(index));
  const cast = placeCast(rng, theme, castSize(index));
  const wanted = differenceCount(index);
  const chosen = rng.shuffle(cast.slice()).slice(0, wanted);
  const differences = chosen.map((target, i) => {
    const type = DIFF_TYPES[i % DIFF_TYPES.length];
    const diff = { id: i, type, targetId: target.id, x: target.x, y: target.y, radius: 40 };
    if (type === 'recolor') {
      const others = theme.palette.filter((c) => c !== target.color);
      diff.color = others[(i * 2 + 1) % others.length];
    }
    if (type === 'resize') diff.scale = target.s > 1 ? 0.62 : 1.55;
    if (type === 'extra') {
      diff.extra = {
        id: 1000 + i, kind: rng.pick(theme.kinds),
        x: clamp(target.x + rng.range(-70, 70), 44, PANEL_W - 44),
        y: clamp(target.y + rng.range(-56, 56), 56, PANEL_H - 40),
        s: rng.range(0.8, 1.15), color: rng.pick(theme.palette),
        flip: 1, detail: true, wobble: rng.range(0, Math.PI * 2),
      };
      diff.x = diff.extra.x;
      diff.y = diff.extra.y;
    }
    return diff;
  });
  return {
    index, theme, cast, differences,
    name: `${theme.name} ${index % 5 + 1}`,
    tier: tierName(index),
  };
}

export function rightCast(scene) {
  const byTarget = new Map(scene.differences.map((d) => [d.targetId, d]));
  const out = [];
  for (const obj of scene.cast) {
    const diff = byTarget.get(obj.id);
    if (!diff) { out.push(obj); continue; }
    if (diff.type === 'missing') continue;
    if (diff.type === 'recolor') out.push({ ...obj, color: diff.color });
    else if (diff.type === 'resize') out.push({ ...obj, s: obj.s * diff.scale });
    else if (diff.type === 'flip') out.push({ ...obj, flip: -obj.flip, x: obj.x + 14 });
    else if (diff.type === 'detail') out.push({ ...obj, detail: !obj.detail });
    else out.push(obj);
  }
  for (const diff of scene.differences) {
    if (diff.type === 'extra') out.push(diff.extra);
  }
  return out.sort((a, b) => a.y - b.y);
}

export function campaignTotals() {
  let differences = 0;
  let objects = 0;
  for (let i = 0; i < SCENE_COUNT; i += 1) {
    differences += differenceCount(i);
    objects += castSize(i);
  }
  return { scenes: SCENE_COUNT, themes: 12, differences, objects };
}
