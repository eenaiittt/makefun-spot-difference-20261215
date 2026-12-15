// Canvas painter for Twin Panels. Both pictures are drawn by the same code
// from the same cast, so the only visual differences are the planted ones.
// Every object kind has its own little painter; detail flags toggle the
// small features (lit windows, spots, stripes) that differences flip.

import { PANEL_W, PANEL_H, rightCast } from './scenes.js';
import { makeRng, sceneSeed } from './random.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function drawBackdrop(ctx, scene) {
  const { theme } = scene;
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, theme.sky[0]);
  grad.addColorStop(1, theme.sky[1]);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, grad);
  const rng = makeRng(sceneSeed(scene.index) ^ 0x51ab);
  if (theme.backdrop === 'stars') {
    for (let i = 0; i < 90; i += 1) {
      circle(ctx, rng.range(4, PANEL_W - 4), rng.range(4, 400), rng.range(0.8, 2.2), 'rgba(255,255,255,0.85)');
    }
  }
  if (theme.backdrop === 'skyline') {
    for (let x = -10; x < PANEL_W; x += 46) {
      const h = 120 + ((x * 37) % 90 + 90) % 90;
      rect(ctx, x, 430 - h, 40, h, 'rgba(43,36,71,0.55)');
    }
  }
  if (theme.backdrop === 'pines') {
    for (let x = 6; x < PANEL_W; x += 52) {
      tri(ctx, x, 430, x + 24, 330, x + 48, 430, 'rgba(46,92,52,0.5)');
    }
  }
  // Ground band with a soft horizon.
  ctx.beginPath();
  ctx.moveTo(0, 428);
  for (let x = 0; x <= PANEL_W; x += 40) {
    ctx.lineTo(x, 428 + Math.sin(x / 90 + scene.index) * 10);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = theme.ground;
  ctx.fill();
  ctx.fillStyle = theme.groundDark;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 500, PANEL_W, 60);
  ctx.globalAlpha = 1;
  if (theme.backdrop === 'waves') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 16) {
        const y = 120 + row * 78 + Math.sin(x / 34 + row * 2) * 6;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  if (theme.backdrop === 'dunes') {
    ellipse(ctx, 110, 520, 240, 62, theme.groundDark);
    ellipse(ctx, 470, 545, 260, 70, theme.groundDark);
  }
}

const PAINTERS = {
  tree(ctx, o) {
    rect(ctx, -4, 6, 8, 26, '#7a4a2b');
    circle(ctx, 0, -12, 24, '#3e9b4f');
    circle(ctx, -16, 2, 16, '#358a45');
    circle(ctx, 16, 2, 16, '#47ab58');
    if (o.detail) { circle(ctx, -8, -14, 4, o.color); circle(ctx, 9, -4, 4, o.color); circle(ctx, 0, -24, 4, o.color); }
  },
  pine(ctx, o) {
    rect(ctx, -3, 16, 6, 16, '#6b4226');
    tri(ctx, -22, 20, 0, -16, 22, 20, '#2e6b3e');
    tri(ctx, -17, 2, 0, -30, 17, 2, '#35804a');
    if (o.detail) circle(ctx, 0, -32, 4, o.color);
  },
  flower(ctx, o) {
    rect(ctx, -2, 0, 4, 24, '#3e9b4f');
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 10, -10 + Math.sin(a) * 10, 8, o.color);
    }
    circle(ctx, 0, -10, 6, o.detail ? '#ffd166' : '#ffffff');
  },
  house(ctx, o) {
    rect(ctx, -24, -6, 48, 36, '#fff3e0');
    tri(ctx, -30, -6, 0, -32, 30, -6, o.color);
    rect(ctx, -7, 8, 14, 22, '#7a4a2b');
    rect(ctx, -19, 2, 10, 10, o.detail ? '#ffd166' : '#9db8c9');
    rect(ctx, 10, 2, 10, 10, o.detail ? '#ffd166' : '#9db8c9');
  },
  sun(ctx, o) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32);
      ctx.stroke();
    }
    circle(ctx, 0, 0, 19, o.detail ? '#ffd166' : o.color);
  },
  cloud(ctx, o) {
    ellipse(ctx, 0, 2, 30, 15, '#ffffff');
    circle(ctx, -14, -4, 15, '#ffffff');
    circle(ctx, 10, -8, 18, '#ffffff');
    if (o.detail) ellipse(ctx, 2, 8, 24, 9, 'rgba(160,190,220,0.55)');
  },
  bird(ctx, o) {
    ellipse(ctx, 0, 0, 17, 11, o.color);
    circle(ctx, 14, -8, 8, o.color);
    tri(ctx, 20, -8, 30, -5, 20, -2, '#ffb703');
    ellipse(ctx, -4, -2, 11, 6, 'rgba(0,0,0,0.18)');
    circle(ctx, 16, -10, 2, '#222222');
    if (o.detail) tri(ctx, -16, 0, -28, -8, -26, 4, o.color);
  },
  mushroom(ctx, o) {
    rect(ctx, -6, 0, 12, 18, '#fff3e0');
    ctx.beginPath();
    ctx.arc(0, 2, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    if (o.detail) { circle(ctx, -9, -9, 4, '#ffffff'); circle(ctx, 8, -13, 5, '#ffffff'); circle(ctx, 1, -4, 3, '#ffffff'); }
  },
  rock(ctx, o) {
    ellipse(ctx, 0, 8, 24, 14, '#8d99ae');
    ellipse(ctx, -6, 0, 16, 11, '#a8b4c4');
    if (o.detail) circle(ctx, 8, -2, 4, o.color);
  },
  fish(ctx, o) {
    ellipse(ctx, 0, 0, 24, 13, o.color);
    tri(ctx, -20, 0, -36, -13, -36, 13, o.color);
    circle(ctx, 13, -3, 3, '#222222');
    if (o.detail) { rect(ctx, -4, -12, 6, 24, 'rgba(255,255,255,0.65)'); rect(ctx, 6, -11, 5, 22, 'rgba(255,255,255,0.65)'); }
  },
  coral(ctx, o) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(dx, 24);
      ctx.quadraticCurveTo(dx * 1.4, 0, dx * 1.8, -20 - Math.abs(dx));
      ctx.stroke();
    }
    if (o.detail) circle(ctx, 0, -26, 5, '#ffffff');
  },
  shell(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 10, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (const dx of [-14, -7, 0, 7, 14]) {
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(dx, -10); ctx.stroke();
    }
    if (o.detail) circle(ctx, 0, 6, 5, '#ffffff');
  },
  starfish(ctx, o) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 ? 11 : 26;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    if (o.detail) circle(ctx, 0, 0, 4, '#ffffff');
  },
  bubble(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    circle(ctx, -5, -6, 4, 'rgba(255,255,255,0.85)');
    if (o.detail) circle(ctx, 6, 7, 2.5, 'rgba(255,255,255,0.7)');
  },
  seaweed(ctx, o) {
    ctx.strokeStyle = o.detail ? '#2a9d8f' : o.color;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (const dx of [-10, 2, 13]) {
      ctx.beginPath();
      ctx.moveTo(dx, 26);
      ctx.bezierCurveTo(dx - 10, 8, dx + 10, -6, dx, -26);
      ctx.stroke();
    }
  },
  crab(ctx, o) {
    ellipse(ctx, 0, 4, 20, 13, o.color);
    circle(ctx, -24, -8, 9, o.color);
    circle(ctx, 24, -8, 9, o.color);
    circle(ctx, -6, -10, 3, '#222222');
    circle(ctx, 6, -10, 3, '#222222');
    if (o.detail) ellipse(ctx, 0, 6, 11, 6, 'rgba(255,255,255,0.5)');
  },
};

Object.assign(PAINTERS, {
  planet(ctx, o) {
    circle(ctx, 0, 0, 22, o.color);
    ellipse(ctx, -7, -6, 9, 6, 'rgba(255,255,255,0.35)');
    if (o.detail) {
      ctx.beginPath();
      ctx.ellipse(0, 4, 36, 10, -0.35, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  },
  rocket(ctx, o) {
    ellipse(ctx, 0, -6, 13, 27, '#f1faee');
    tri(ctx, -13, 8, -26, 28, -8, 24, o.color);
    tri(ctx, 13, 8, 26, 28, 8, 24, o.color);
    circle(ctx, 0, -12, 7, '#4cc9f0');
    if (o.detail) tri(ctx, -7, 22, 0, 40, 7, 22, '#ffb703');
  },
  star(ctx, o) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 ? 10 : 24;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = o.detail ? '#ffd166' : o.color;
    ctx.fill();
  },
  moon(ctx, o) {
    circle(ctx, 0, 0, 22, '#f4f1de');
    circle(ctx, 10, -6, 18, 'rgba(35,42,82,0.92)');
    if (o.detail) circle(ctx, -10, 8, 4, '#d8d2b8');
  },
  satellite(ctx, o) {
    rect(ctx, -8, -10, 16, 20, '#ced4da');
    rect(ctx, -34, -7, 22, 14, o.color);
    rect(ctx, 12, -7, 22, 14, o.color);
    if (o.detail) circle(ctx, 0, -16, 4, '#ef476f');
  },
  comet(ctx, o) {
    circle(ctx, 10, 8, 11, '#ffffff');
    tri(ctx, 4, 2, -34, -22, -18, 14, o.color);
    if (o.detail) circle(ctx, 7, 5, 4, '#a8dadc');
  },
  alien(ctx, o) {
    ellipse(ctx, 0, -4, 17, 20, o.color);
    ellipse(ctx, -7, -6, 5, 8, '#14213d');
    ellipse(ctx, 7, -6, 5, 8, '#14213d');
    if (o.detail) { ctx.strokeStyle = o.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -34); ctx.stroke(); circle(ctx, 0, -37, 5, '#ffd166'); }
  },
  crystal(ctx, o) {
    tri(ctx, -14, 24, 0, -30, 14, 24, o.color);
    tri(ctx, -14, 24, 0, -30, 0, 24, 'rgba(255,255,255,0.35)');
    if (o.detail) tri(ctx, 8, 24, 22, -8, 28, 24, o.color);
  },
  building(ctx, o) {
    rect(ctx, -22, -34, 44, 66, o.color);
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const lit = o.detail ? (r + c) % 2 === 0 : (r * 3 + c) % 3 === 0;
        rect(ctx, -16 + c * 13, -26 + r * 15, 8, 9, lit ? '#ffd166' : 'rgba(20,24,48,0.65)');
      }
    }
  },
  lamp(ctx, o) {
    rect(ctx, -3, -18, 6, 48, '#343a40');
    circle(ctx, 0, -26, 11, o.detail ? '#ffd166' : '#e9ecef');
    if (o.detail) circle(ctx, 0, -26, 19, 'rgba(255,209,102,0.28)');
  },
  car(ctx, o) {
    rect(ctx, -30, -2, 60, 16, o.color);
    rect(ctx, -18, -16, 34, 15, o.color);
    rect(ctx, -14, -13, 12, 10, '#caf0f8');
    rect(ctx, 2, -13, 12, 10, '#caf0f8');
    circle(ctx, -18, 15, 8, '#222222');
    circle(ctx, 18, 15, 8, '#222222');
    if (o.detail) circle(ctx, 28, 4, 4, '#ffd166');
  },
  window(ctx, o) {
    rect(ctx, -18, -22, 36, 44, '#5a4a42');
    rect(ctx, -13, -17, 26, 34, o.detail ? '#ffd166' : '#90b8cc');
    rect(ctx, -2, -17, 4, 34, '#5a4a42');
    rect(ctx, -13, -2, 26, 4, '#5a4a42');
    if (o.detail) circle(ctx, 6, -9, 4, '#ffffff');
  },
  sign(ctx, o) {
    rect(ctx, -3, -4, 6, 34, '#6b4226');
    rect(ctx, -26, -26, 52, 24, o.color);
    if (o.detail) { circle(ctx, -14, -14, 5, '#ffffff'); rect(ctx, -4, -18, 22, 4, '#ffffff'); rect(ctx, -4, -11, 16, 4, '#ffffff'); }
  },
  owl(ctx, o) {
    ellipse(ctx, 0, 2, 17, 22, o.color);
    circle(ctx, -7, -10, 7, '#ffffff');
    circle(ctx, 7, -10, 7, '#ffffff');
    circle(ctx, -7, -10, 3, '#222222');
    circle(ctx, 7, -10, 3, '#222222');
    tri(ctx, -4, -2, 4, -2, 0, 4, '#ffb703');
    if (o.detail) ellipse(ctx, 0, 12, 10, 9, 'rgba(255,255,255,0.55)');
  },
  tent(ctx, o) {
    tri(ctx, -32, 24, 0, -24, 32, 24, o.color);
    tri(ctx, -11, 24, 0, -6, 11, 24, 'rgba(0,0,0,0.35)');
    if (o.detail) tri(ctx, 0, -24, 16, -18, 0, -12, '#ffd166');
  },
  firefly(ctx, o) {
    circle(ctx, 0, 0, 16, 'rgba(255,209,102,0.25)');
    ellipse(ctx, 0, 2, 8, 11, '#5a4a2b');
    circle(ctx, 0, 8, 6, o.detail ? '#ffd166' : '#c9b458');
    ellipse(ctx, -10, -6, 10, 5, 'rgba(255,255,255,0.7)');
    ellipse(ctx, 10, -6, 10, 5, 'rgba(255,255,255,0.7)');
  },
  stump(ctx, o) {
    rect(ctx, -18, -8, 36, 30, '#8a5a33');
    ellipse(ctx, 0, -8, 18, 7, '#d9b382');
    if (o.detail) { ellipse(ctx, 0, -8, 10, 4, '#b98a52'); }
  },
  cactus(ctx, o) {
    ctx.strokeStyle = '#2a9d5c';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -26); ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(-18, -4); ctx.lineTo(-18, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(18, 6); ctx.lineTo(18, -10); ctx.stroke();
    if (o.detail) circle(ctx, 0, -30, 6, o.color);
  },
  palm(ctx, o) {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(6, 0, 14, -20); ctx.stroke();
    ctx.strokeStyle = '#2a9d5c';
    ctx.lineWidth = 7;
    for (const a of [-2.6, -1.9, -1.2, -0.5, 0.1]) {
      ctx.beginPath();
      ctx.moveTo(14, -20);
      ctx.quadraticCurveTo(14 + Math.cos(a) * 26, -20 + Math.sin(a) * 20 - 8, 14 + Math.cos(a) * 38, -20 + Math.sin(a) * 30 + 8);
      ctx.stroke();
    }
    if (o.detail) { circle(ctx, 8, -14, 5, '#7a4a2b'); circle(ctx, 18, -12, 5, '#7a4a2b'); }
  },
  camel(ctx, o) {
    ellipse(ctx, 0, 2, 27, 15, '#d9a05b');
    circle(ctx, -8, -12, 11, '#d9a05b');
    circle(ctx, 10, -12, 11, '#d9a05b');
    rect(ctx, 22, -22, 8, 24, '#d9a05b');
    ellipse(ctx, 34, -24, 10, 7, '#d9a05b');
    rect(ctx, -20, 12, 6, 20, '#c98f45');
    rect(ctx, 14, 12, 6, 20, '#c98f45');
    if (o.detail) rect(ctx, -12, -20, 22, 10, o.color);
  },
  snowman(ctx, o) {
    circle(ctx, 0, 16, 19, '#ffffff');
    circle(ctx, 0, -12, 13, '#ffffff');
    circle(ctx, -4, -15, 2, '#222222');
    circle(ctx, 4, -15, 2, '#222222');
    tri(ctx, 0, -11, 14, -8, 0, -7, '#ff8c42');
    if (o.detail) rect(ctx, -12, -4, 24, 6, o.color);
  },
  sled(ctx, o) {
    rect(ctx, -28, 8, 56, 7, o.color);
    rect(ctx, -20, -4, 8, 13, '#8a5a33');
    rect(ctx, 12, -4, 8, 13, '#8a5a33');
    ctx.strokeStyle = '#6b4226';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-32, 20); ctx.lineTo(30, 20); ctx.quadraticCurveTo(40, 20, 38, 10); ctx.stroke();
    if (o.detail) rect(ctx, -8, -14, 20, 11, '#ffd166');
  },
  boat(ctx, o) {
    tri(ctx, -32, 8, 32, 8, 20, 26, o.color);
    tri(ctx, -32, 8, -20, 26, 20, 26, o.color);
    rect(ctx, -2, -34, 4, 42, '#6b4226');
    tri(ctx, 3, -34, 3, 4, 26, 4, '#ffffff');
    if (o.detail) tri(ctx, -3, -28, -3, 4, -20, 4, '#ffd166');
  },
  lighthouse(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(-14, 32); ctx.lineTo(-9, -30); ctx.lineTo(9, -30); ctx.lineTo(14, 32);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    rect(ctx, -11, -12, 22, 11, o.color);
    rect(ctx, -13, 8, 26, 11, o.color);
    rect(ctx, -8, -42, 16, 13, '#343a40');
    circle(ctx, 0, -35, 5, o.detail ? '#ffd166' : '#e9ecef');
    if (o.detail) tri(ctx, 8, -38, 44, -26, 8, -28, 'rgba(255,209,102,0.45)');
  },
  buoy(ctx, o) {
    tri(ctx, -16, 18, 0, -24, 16, 18, o.color);
    rect(ctx, -11, -2, 22, 8, '#ffffff');
    if (o.detail) circle(ctx, 0, -28, 5, '#ffd166');
  },
  crate(ctx, o) {
    rect(ctx, -20, -16, 40, 36, '#c98f45');
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.strokeRect(-20, -16, 40, 36);
    ctx.beginPath(); ctx.moveTo(-20, -16); ctx.lineTo(20, 20); ctx.moveTo(20, -16); ctx.lineTo(-20, 20); ctx.stroke();
    if (o.detail) circle(ctx, 0, 2, 6, o.color);
  },
  bench(ctx, o) {
    rect(ctx, -30, -12, 60, 7, o.color);
    rect(ctx, -30, 2, 60, 7, o.color);
    rect(ctx, -24, 9, 6, 18, '#343a40');
    rect(ctx, 18, 9, 6, 18, '#343a40');
    if (o.detail) circle(ctx, 0, -20, 6, '#ffd166');
  },
  kite(ctx, o) {
    tri(ctx, 0, -28, 20, 0, 0, 30, o.color);
    tri(ctx, 0, -28, -20, 0, 0, 30, 'rgba(255,255,255,0.45)');
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(10, 44, 2, 54); ctx.stroke();
    if (o.detail) circle(ctx, 0, 0, 5, '#ffffff');
  },
  lollipop(ctx, o) {
    rect(ctx, -3, 0, 6, 30, '#ffffff');
    circle(ctx, 0, -14, 20, o.color);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -14, 12, 0.4, 4.4); ctx.stroke();
    if (o.detail) circle(ctx, 0, -14, 5, '#ffffff');
  },
  cupcake(ctx, o) {
    tri(ctx, -18, 2, 18, 2, 12, 28, '#f2c879');
    tri(ctx, -18, 2, -12, 28, 12, 28, '#f2c879');
    circle(ctx, -11, -4, 11, o.color);
    circle(ctx, 11, -4, 11, o.color);
    circle(ctx, 0, -13, 13, o.color);
    if (o.detail) circle(ctx, 0, -27, 6, '#e63946');
  },
  volcano(ctx, o) {
    tri(ctx, -38, 30, 0, -34, 38, 30, '#7a5a4a');
    tri(ctx, -13, -16, 0, -34, 13, -16, '#ff6b35');
    if (o.detail) {
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(8, 2, 2, 26); ctx.stroke();
      circle(ctx, -8, -42, 6, 'rgba(200,200,200,0.8)');
      circle(ctx, 6, -50, 8, 'rgba(200,200,200,0.65)');
    }
  },
  dome(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 24, 34, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(202,240,248,0.85)';
    ctx.fill();
    rect(ctx, -34, 22, 68, 8, '#8d99ae');
    circle(ctx, -10, 8, 8, o.detail ? '#ffd166' : '#90b8cc');
    rect(ctx, 6, 6, 13, 17, o.color);
  },
  rover(ctx, o) {
    rect(ctx, -26, -12, 52, 18, o.color);
    rect(ctx, -6, -28, 5, 17, '#ced4da');
    circle(ctx, -2, -32, 6, '#4cc9f0');
    circle(ctx, -18, 12, 9, '#343a40');
    circle(ctx, 0, 14, 9, '#343a40');
    circle(ctx, 18, 12, 9, '#343a40');
    if (o.detail) rect(ctx, 10, -8, 12, 8, '#ffd166');
  },
  flag(ctx, o) {
    rect(ctx, -2, -32, 4, 62, '#ced4da');
    tri(ctx, 2, -32, 34, -24, 2, -14, o.color);
    if (o.detail) circle(ctx, 13, -24, 4, '#ffffff');
  },
});

export function drawPanel(ctx, scene, side, game, pulse = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  drawBackdrop(ctx, scene);
  const cast = side === 'right' ? rightCast(scene) : scene.cast;
  for (const obj of cast) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.scale(obj.flip * obj.s, obj.s);
    (PAINTERS[obj.kind] ?? PAINTERS.rock)(ctx, obj);
    ctx.restore();
  }
  if (game) {
    for (const diff of scene.differences) {
      const found = game.found.has(diff.id);
      const reveal = game.status === 'lost' && !found;
      if (found || reveal) {
        ctx.beginPath();
        ctx.arc(diff.x, diff.y, 34 + Math.sin(pulse * 4) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = found ? '#ff2e88' : 'rgba(70,70,70,0.85)';
        ctx.lineWidth = 5;
        ctx.setLineDash(found ? [] : [8, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
        circle(ctx, diff.x + 26, diff.y - 26, 11, found ? '#ff2e88' : '#666666');
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(found ? '✓' : '?', diff.x + 26, diff.y - 25);
      }
      if (game.hintedId === diff.id && !found) {
        ctx.beginPath();
        ctx.arc(diff.x, diff.y, 52 + Math.sin(pulse * 6) * 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,183,3,0.95)';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
