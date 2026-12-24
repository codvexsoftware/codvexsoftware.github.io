/* Son Fener — canvas çizimi (v4: yumuşak pastel indie stili) */
(function (TD) {
const R = TD.R = {};
const COLS = TD.COLS, ROWS = TD.ROWS, PI = Math.PI, TAU = PI * 2;
let cv, ctx, CW = 0, CH = 0, CS = 40, OX = 0, OY = 0, DPR = 1, BG = null, VIG = null, LIGHT = null, lctx = null, curS = null;
let glowPts = [], sparkPts = [];
const X = x => OX + x * CS, Y = y => OY + y * CS;
const SPR = new Map();
const weather = [];
const DARK = [0, 0, 0, .13, .17];
const INK = '#4a3b5c';
const FAMC = {swarm: '#ff8fb8', armor: '#7fa6ba', wing: '#7f78b0', spirit: '#a896e6', mystic: '#d88ad6'};

R.init = c => { cv = c; ctx = c.getContext('2d'); };
R.resize = (w, h) => {
  if (!w || !h) return;
  DPR = Math.min(2, window.devicePixelRatio || 1); CW = w; CH = h;
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  CS = Math.min(CW / COLS, CH / ROWS); OX = (CW - CS * COLS) / 2; OY = (CH - CS * ROWS) / 2;
  SPR.clear();
  if (curS) R.setLevel(curS);
};
R.toWorld = (px, py) => ({x: (px - OX) / CS, y: (py - OY) / CS});
R.toScreen = (x, y) => ({x: X(x), y: Y(y)});
R.cell = () => CS;

/* ---------- yardımcılar ---------- */
function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, TAU); }
function ell(g, x, y, a, b, rot) { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), rot || 0, 0, TAU); }
function hex2(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function shade(hex, k) { const [r, g, b] = hex2(hex), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1); }
function rgba(hex, a) { const [r, g, b] = hex2(hex); return `rgba(${r},${g},${b},${a})`; }
R.shade = shade;
function soft(g, x, y, r, base) { const gr = g.createLinearGradient(x, y - r, x, y + r); gr.addColorStop(0, shade(base, .28)); gr.addColorStop(.55, base); gr.addColorStop(1, shade(base, -.12)); return gr; }
function lgrad(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
const glowCache = {};
function glowSprite(col) {
  if (glowCache[col]) return glowCache[col];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, rgba(col, .9)); gr.addColorStop(.4, rgba(col, .4)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glowCache[col] = c);
}
function glow(g, x, y, r, col, a) { if (r <= 0) return; g.globalAlpha = Math.max(0, Math.min(1, a == null ? 1 : a)); g.globalCompositeOperation = 'lighter'; g.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
function halo(g, x, y, r, col, a) { if (r <= 0) return; g.globalAlpha = Math.max(0, Math.min(1, a == null ? 1 : a)); g.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
const shCache = {};
function shadowSprite(col) {
  if (shCache[col]) return shCache[col];
  const c = document.createElement('canvas'); c.width = 64; c.height = 32;
  const g = c.getContext('2d'); g.scale(1, .5); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, rgba(col, .42)); gr.addColorStop(.6, rgba(col, .22)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (shCache[col] = c);
}
let SHC = '#4a3a6a';
function shadow(g, x, y, w, h, a) { g.globalAlpha = a == null ? 1 : a; g.drawImage(shadowSprite(SHC), x - w, y - h, w * 2, h * 2); g.globalAlpha = 1; }
let LS = null;
function lightSprite() { if (LS) return LS; LS = document.createElement('canvas'); LS.width = LS.height = 128; const g = LS.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return LS; }
function outlineCanvas(c, col, w) {
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
  const g = o.getContext('2d');
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.drawImage(c, Math.cos(a) * w, Math.sin(a) * w); }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height);
  g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); return o;
}
function sprite(key, w, h, draw, outline) {
  let c = SPR.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * DPR)); c.height = Math.max(1, Math.ceil(h * DPR));
  const g = c.getContext('2d'); g.scale(DPR, DPR); g.translate(w / 2, h / 2); draw(g);
  if (outline) c = outlineCanvas(c, outline, Math.max(1.2, CS * .04) * DPR);
  SPR.set(key, c); return c;
}
const OUT = 'rgba(74,59,92,.55)';
function hl(g, x, y, rx, ry, a) { g.fillStyle = rgba('#ffffff', a == null ? .4 : a); ell(g, x, y, rx, ry, -.4); g.fill(); }

/* ---------- dekorlar (yuvarlak, pastel) ---------- */
function lollipop(g, x, y, s, R2, col) {
  shadow(g, x + s * .15, y + s * .5, s * .75, s * .22);
  g.fillStyle = soft(g, x, y + s * .2, s * .3, '#c9a07c'); rr(g, x - s * .09, y - s * .1, s * .18, s * .62, s * .09); g.fill();
  const c = col || ['#7cc78e', '#8fd19a', '#6fbf88'][Math.floor(R2() * 3)], r = s * (.55 + R2() * .12);
  g.fillStyle = soft(g, x, y - s * .45, r, c); circ(g, x, y - s * .45, r); g.fill();
  g.fillStyle = rgba(shade(c, -.15), .55); ell(g, x + r * .2, y - s * .45 + r * .45, r * .75, r * .35); g.fill();
  hl(g, x - r * .35, y - s * .45 - r * .42, r * .32, r * .18, .45);
  if (R2() < .35) { g.fillStyle = '#ffb3c6'; for (let i = 0; i < 3; i++) { circ(g, x + (R2() - .5) * r * 1.2, y - s * .45 + (R2() - .5) * r, s * .055); g.fill(); } }
}
function bush(g, x, y, s, col) {
  shadow(g, x, y + s * .25, s * .6, s * .16);
  for (const [dx, dy, r] of [[-.28, 0, .3], [.28, .02, .28], [0, -.14, .36]]) { g.fillStyle = soft(g, x + dx * s, y + dy * s, r * s, col); circ(g, x + dx * s, y + dy * s, r * s); g.fill(); }
  hl(g, x - s * .12, y - s * .3, s * .12, s * .06, .45);
}
function softRock(g, x, y, s, col, cap) {
  shadow(g, x + s * .05, y + s * .28, s * .5, s * .15);
  g.fillStyle = soft(g, x, y, s * .35, col); g.beginPath(); g.moveTo(x - s * .45, y + s * .22); g.quadraticCurveTo(x - s * .5, y - s * .2, x - s * .1, y - s * .32); g.quadraticCurveTo(x + s * .35, y - s * .35, x + s * .45, y + s * .05); g.quadraticCurveTo(x + s * .48, y + s * .26, x, y + s * .28); g.closePath(); g.fill();
  if (cap) { g.fillStyle = cap; g.beginPath(); g.moveTo(x - s * .42, y - s * .05); g.quadraticCurveTo(x - s * .45, y - s * .22, x - s * .1, y - s * .32); g.quadraticCurveTo(x + s * .3, y - s * .34, x + s * .38, y - s * .1); g.quadraticCurveTo(x, y - s * .1, x - s * .42, y - s * .05); g.fill(); }
  hl(g, x - s * .18, y - s * .18, s * .12, s * .06, .4);
}
function cactusSoft(g, x, y, s) {
  shadow(g, x + s * .1, y + s * .42, s * .5, s * .14);
  const c = '#8cc9a0', arm = (bx, by, w, h) => { g.fillStyle = soft(g, bx + w / 2, by + h / 2, h / 2, c); rr(g, bx, by, w, h, w / 2); g.fill(); };
  arm(x - s * .56, y - s * .55, s * .2, s * .42); arm(x + s * .36, y - s * .68, s * .2, s * .42);
  g.fillStyle = c; rr(g, x - s * .5, y - s * .22, s * .4, s * .16, s * .08); g.fill(); rr(g, x + s * .1, y - s * .36, s * .38, s * .16, s * .08); g.fill();
  arm(x - s * .19, y - s * .85, s * .38, s * 1.25);
  g.strokeStyle = rgba('#5a9a70', .45); g.lineWidth = Math.max(1, s * .03); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - s * .7); g.lineTo(x, y + s * .3); g.stroke();
  hl(g, x - s * .08, y - s * .6, s * .05, s * .14, .35);
  g.fillStyle = '#ffb3c6'; circ(g, x, y - s * .88, s * .1); g.fill(); g.fillStyle = '#fff0f4'; circ(g, x - s * .03, y - s * .9, s * .04); g.fill();
}
function pineSoft(g, x, y, s) {
  shadow(g, x + s * .1, y + s * .34, s * .55, s * .16);
  g.fillStyle = '#c9a07c'; rr(g, x - s * .07, y, s * .14, s * .3, s * .05); g.fill();
  g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const w = s * (.55 - i * .14), yb = y + s * (.08 - i * .3), yt = yb - s * .5, c = '#8cc2c9';
    g.fillStyle = soft(g, x, (yt + yb) / 2, s * .3, c); g.strokeStyle = g.fillStyle; g.lineWidth = s * .12;
    g.beginPath(); g.moveTo(x, yt); g.lineTo(x + w, yb); g.lineTo(x - w, yb); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x, yt - s * .05); g.quadraticCurveTo(x + w * .5, yt + s * .2, x + w * .2, yt + s * .26); g.quadraticCurveTo(x, yt + s * .18, x - w * .35, yt + s * .24); g.quadraticCurveTo(x - w * .45, yt + s * .16, x, yt - s * .05); g.fill();
  }
}
function crystalSoft(g, x, y, s, c, R2) {
  halo(g, x, y - s * .3, s * .9, c, .35);
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * s * .22, h = s * (.5 + R2() * .35), w = s * .12, a = (i - 1) * .3;
    g.save(); g.translate(x + dx, y); g.rotate(a);
    g.fillStyle = lgrad(g, -w, 0, w, 0, [shade(c, .45), c, shade(c, -.12)]);
    g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .72); g.quadraticCurveTo(0, -h * 1.08, w, -h * .72); g.lineTo(w, 0); g.closePath(); g.fill();
    g.fillStyle = rgba('#ffffff', .55); rr(g, -w * .6, -h * .7, w * .35, h * .5, w * .17); g.fill();
    g.restore();
  }
}
function shroomSoft(g, x, y, s, R2) {
  const pal = [['#8ff0d4', '#ffffff'], ['#ffb3e0', '#ffffff'], ['#c9b4ff', '#ffffff']][Math.floor(R2() * 3)];
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * s * .3 + (R2() - .5) * s * .1, k = i === 1 ? 1 : .65, cx = x + dx, cy = y - s * .28 * k;
    shadow(g, cx, y + s * .14 * k, s * .3 * k, s * .08);
    g.fillStyle = '#f6efe7'; rr(g, cx - s * .06 * k, y - s * .26 * k, s * .12 * k, s * .4 * k, s * .05 * k); g.fill();
    halo(g, cx, cy, s * .7 * k, pal[0], .45);
    g.fillStyle = soft(g, cx, cy, s * .22 * k, pal[0]); g.beginPath(); g.ellipse(cx, cy + s * .02 * k, s * .34 * k, s * .26 * k, 0, PI, 0); g.quadraticCurveTo(cx, cy + s * .1 * k, cx - s * .34 * k, cy + s * .02 * k); g.fill();
    g.fillStyle = rgba(pal[1], .85); circ(g, cx - s * .12 * k, cy - s * .08 * k, s * .05 * k); g.fill(); circ(g, cx + s * .1 * k, cy - s * .12 * k, s * .035 * k); g.fill(); circ(g, cx + s * .02 * k, cy - s * .02 * k, s * .03 * k); g.fill();
    glowPts.push({x: cx, y: cy, r: s * 1.3 * k, col: pal[0], p: R2() * 6});
  }
}
function lavaPool(g, x, y, s, R2) {
  shadow(g, x, y + s * .1, s * .6, s * .2);
  g.fillStyle = '#b78a8a'; ell(g, x, y, s * .52, s * .34); g.fill();
  g.fillStyle = lgrad(g, 0, y - s * .25, 0, y + s * .25, ['#ffe0b8', '#ffb08a', '#ff8f78']); ell(g, x, y, s * .42, s * .26); g.fill();
  g.fillStyle = rgba('#ffffff', .6); ell(g, x - s * .12, y - s * .08, s * .12, s * .05); g.fill();
  glowPts.push({x, y, r: s * 1.6, col: '#ffa88a', p: R2() * 6});
}
function lanternPost(g, x, y, s) {
  shadow(g, x, y + s * .3, s * .3, s * .1);
  g.fillStyle = '#9a88c8'; rr(g, x - s * .04, y - s * .6, s * .08, s * .9, s * .04); g.fill();
  g.fillStyle = '#f6efe7'; rr(g, x - s * .14, y - s * .82, s * .28, s * .26, s * .1); g.fill();
  halo(g, x, y - s * .7, s * .7, '#8ff0d4', .55); g.fillStyle = '#8ff0d4'; circ(g, x, y - s * .7, s * .07); g.fill();
  glowPts.push({x, y: y - s * .7, r: s * 1.4, col: '#8ff0d4', p: x});
}
function decoAt(g, k, x, y, s, R2) {
  const v = R2();
  if (k === 'tree') { if (v < .62) lollipop(g, x, y, s, R2); else if (v < .86) bush(g, x, y, s * .8, '#8fd19a'); else softRock(g, x, y, s * .7, '#c8c0cc', '#a8d6a0'); }
  else if (k === 'cactus') { if (v < .5) cactusSoft(g, x, y, s); else if (v < .82) softRock(g, x, y, s * .8, '#e8bc94'); else bush(g, x, y, s * .6, '#c8d39a'); }
  else if (k === 'pine') { if (v < .65) pineSoft(g, x, y, s); else if (v < .85) crystalSoft(g, x, y, s * .8, '#bfe6f5', R2); else softRock(g, x, y, s * .7, '#c4d2dc', '#ffffff'); }
  else if (k === 'lava') { if (v < .45) softRock(g, x, y, s * .8, '#a88c96'); else if (v < .7) lavaPool(g, x, y, s * .8, R2); else lollipop(g, x, y, s * .9, R2, '#e5a7a8'); }
  else { if (v < .5) shroomSoft(g, x, y, s, R2); else if (v < .8) crystalSoft(g, x, y, s * .8, '#d9c8ff', R2); else lanternPost(g, x, y, s); }
}

/* ---------- zemin ---------- */
function groundDetail(g, b, R2) {
  const N = Math.round(CW * CH / (CS * CS));
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (b.deco === 'tree') {
    for (let i = 0; i < N * 1.6; i++) { const x = R2() * CW, y = R2() * CH, h = CS * (.08 + R2() * .06); g.strokeStyle = rgba(shade(b.g1, -.16), .5); g.lineWidth = Math.max(1.2, CS * .035); g.beginPath(); g.moveTo(x - h * .5, y - h); g.quadraticCurveTo(x - h * .2, y - h * .2, x, y); g.quadraticCurveTo(x + h * .2, y - h * .2, x + h * .5, y - h); g.stroke(); }
    for (let i = 0; i < N * .35; i++) { const x = R2() * CW, y = R2() * CH, c = ['#ffffff', '#ffe08a', '#ffb3c6', '#c9b4ff'][Math.floor(R2() * 4)]; g.fillStyle = c; for (let k = 0; k < 5; k++) { circ(g, x + Math.cos(k * 1.256) * CS * .04, y + Math.sin(k * 1.256) * CS * .04, CS * .035); g.fill(); } g.fillStyle = '#ffd36e'; circ(g, x, y, CS * .025); g.fill(); }
  } else if (b.deco === 'cactus') {
    for (let i = 0; i < N * .7; i++) { const x = R2() * CW, y = R2() * CH, w = CS * (.5 + R2() * .8); g.strokeStyle = rgba('#ffffff', .35); g.lineWidth = Math.max(1.5, CS * .045); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - CS * .14, x + w, y); g.stroke(); g.strokeStyle = rgba(shade(b.g1, -.12), .5); g.beginPath(); g.moveTo(x - w, y + CS * .05); g.quadraticCurveTo(x, y - CS * .09, x + w, y + CS * .05); g.stroke(); }
    for (let i = 0; i < N * .5; i++) { const x = R2() * CW, y = R2() * CH, r = CS * (.04 + R2() * .05); g.fillStyle = shade(b.g1, -.1 - R2() * .1); ell(g, x, y, r * 1.2, r * .85); g.fill(); hl(g, x - r * .3, y - r * .3, r * .4, r * .2, .5); }
  } else if (b.deco === 'pine') {
    for (let i = 0; i < 16; i++) { const x = R2() * CW, y = R2() * CH; g.fillStyle = rgba('#ffffff', .6); ell(g, x, y, CS * (1 + R2()), CS * (.45 + R2() * .3)); g.fill(); g.fillStyle = rgba('#c9dfee', .35); ell(g, x + CS * .2, y + CS * .3, CS * (1 + R2() * .6), CS * .2); g.fill(); }
    for (let i = 0; i < 5; i++) { const x = R2() * CW, y = R2() * CH, w = CS * (.9 + R2()); g.fillStyle = rgba('#bfe0f2', .7); ell(g, x, y, w, w * .45); g.fill(); g.strokeStyle = rgba('#ffffff', .8); g.lineWidth = 2; g.beginPath(); g.moveTo(x - w * .5, y - w * .08); g.lineTo(x - w * .15, y - w * .2); g.stroke(); }
    for (let i = 0; i < 50; i++) sparkPts.push({x: R2() * CW, y: R2() * CH, p: R2() * 10});
  } else if (b.deco === 'lava') {
    for (let i = 0; i < N * .5; i++) { const x = R2() * CW, y = R2() * CH, r = CS * (.05 + R2() * .07); g.fillStyle = shade(b.g1, -.08 - R2() * .1); ell(g, x, y, r * 1.2, r * .8); g.fill(); hl(g, x - r * .3, y - r * .3, r * .4, r * .2, .35); }
    for (let i = 0; i < 12; i++) { let x = R2() * CW, y = R2() * CH; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { x += (R2() - .5) * CS * 1.2; y += (R2() - .5) * CS * .9; pts.push([x, y]); } for (const [w, col] of [[CS * .2, rgba('#ff9a7a', .25)], [CS * .08, '#ff9f86'], [CS * .035, '#ffe0c8']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } glowPts.push({x: pts[2][0], y: pts[2][1], r: CS * 1.1, col: '#ffa88a', p: R2() * 6}); }
  } else {
    for (let i = 0; i < N * .4; i++) { const x = R2() * CW, y = R2() * CH; g.fillStyle = rgba(R2() < .5 ? '#bdb3e8' : '#9589c8', .45); ell(g, x, y, CS * (.35 + R2() * .5), CS * (.22 + R2() * .3)); g.fill(); }
    for (let i = 0; i < 8; i++) { const x = R2() * CW, y = R2() * CH, r = CS * (.28 + R2() * .18); g.strokeStyle = rgba('#e8fff8', .45); g.lineWidth = 2; circ(g, x, y, r); g.stroke(); circ(g, x, y, r * .55); g.stroke(); glowPts.push({x, y, r: r * 2.2, col: '#8ff0d4', p: R2() * 6, dim: .5}); }
    for (let i = 0; i < N * 1.2; i++) { g.fillStyle = rgba(R2() < .5 ? '#d8fff0' : '#ffe0f4', .45 + R2() * .3); circ(g, R2() * CW, R2() * CH, CS * (.018 + R2() * .02)); g.fill(); }
  }
}
function pathLayer(g, S, b, R2) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const poly = p => { g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(X(q.x), Y(q.y)) : g.moveTo(X(q.x), Y(q.y))); };
  for (const [w, a] of [[1.35, .06], [1.16, .08]]) for (const p of S.paths) { poly(p); g.strokeStyle = rgba(b.shadow, a); g.lineWidth = CS * w; g.stroke(); }
  for (const p of S.paths) { poly(p); g.strokeStyle = b.edge; g.lineWidth = CS * .96; g.stroke(); }
  for (const p of S.paths) { poly(p); g.strokeStyle = b.path; g.lineWidth = CS * .8; g.stroke(); }
  for (const p of S.paths) { poly(p); g.strokeStyle = rgba('#ffffff', .22); g.lineWidth = CS * .36; g.stroke(); }
  for (const p of S.paths) for (let d = .3; d < p.len; d += .55) {
    const q = TD.pointAt(p, d), s = p.segs[q.seg], nx = -s.dy, ny = s.dx;
    if (R2() < .55) { const o = (R2() - .5) * .5, x = X(q.x + nx * o), y = Y(q.y + ny * o), r = CS * (.06 + R2() * .06); g.fillStyle = rgba(shade(b.path, -.12), .8); ell(g, x, y, r * 1.25, r * .85); g.fill(); hl(g, x - r * .3, y - r * .3, r * .5, r * .25, .5); }
    for (const sd of [-1, 1]) { if (R2() < .45) continue; const x = X(q.x + nx * sd * .47), y = Y(q.y + ny * sd * .47), r = CS * (.06 + R2() * .05); g.fillStyle = shade(b.edge, -.08 - R2() * .08); ell(g, x, y, r * 1.2, r * .9); g.fill(); hl(g, x - r * .3, y - r * .35, r * .45, r * .22, .5); }
  }
}
/* ---------- arazi (indie): su, köprü, tepe ---------- */
const WCOL = [['#8fd3e0', '#bfeaf2', '#6fb7c8'], ['#7fd8d0', '#c4f2ea', '#5ab8b0'], ['#cfeaf6', '#f2fbff', '#9cc8de'], ['#ff9a6a', '#ffd08a', '#e0705a'], ['#6a5aa8', '#a596e0', '#4a3c86']];
let WC = [];
function wunion(g, cells, inf, rad) { g.beginPath(); const st = new Set(cells.map(([c, r]) => c + ',' + r)); for (const [c, r] of cells) { if (st.has((c + 1) + ',' + r)) g.rect(X(c + .5), Y(r) - inf, CS, CS + inf * 2); if (st.has(c + ',' + (r + 1))) g.rect(X(c) - inf, Y(r + .5), CS + inf * 2, CS); if (st.has((c + 1) + ',' + r) && st.has(c + ',' + (r + 1)) && st.has((c + 1) + ',' + (r + 1))) g.rect(X(c + .5), Y(r + .5), CS, CS); const x = X(c) - inf, y = Y(r) - inf, w = CS + inf * 2; g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + w, rad); g.arcTo(x + w, y + w, x, y + w, rad); g.arcTo(x, y + w, x, y, rad); g.arcTo(x, y, x + w, y, rad); g.closePath(); } }
function terrainLayer(g, S, b, R2) {
  const tr = S.terrain; WC = []; if (!tr) return;
  if (tr.water.length) {
    const cells = tr.water.concat(tr.bridges.map(q => [q[0], q[1]])), [w0, w1, w2] = WCOL[S.bi]; WC = cells;
    g.fillStyle = rgba(b.shadow, .18); wunion(g, cells, CS * .14, CS * .4); g.fill('nonzero');
    g.fillStyle = shade(b.edge, -.05); wunion(g, cells, CS * .08, CS * .38); g.fill('nonzero');
    g.fillStyle = INK; g.globalAlpha = .45; wunion(g, cells, CS * .02, CS * .34); g.fill('nonzero'); g.globalAlpha = 1;
    g.save(); wunion(g, cells, -CS * .01, CS * .32); g.clip('nonzero');
    g.fillStyle = w0; g.fillRect(0, 0, CW, CH);
    const set = new Set(cells.map(([c, r]) => c + ',' + r));
    for (let i = 0; i < Math.ceil(cells.length / 2); i++) { const [c, r] = cells[Math.floor(R2() * cells.length)], x = X(c + R2()), y = Y(r + R2()), rad = CS * (.8 + R2() * .8), gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, rgba(w2, .3)); gr.addColorStop(1, rgba(w2, 0)); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (const [c, r] of cells) {
      for (const [dc, dr] of [[0, -1], [-1, 0]]) if (!set.has((c + dc) + ',' + (r + dr))) { g.fillStyle = rgba(w1, .7); if (dr) rr(g, X(c) + 2, Y(r) + 2, CS - 4, CS * .12, CS * .06); else rr(g, X(c) + 2, Y(r) + 2, CS * .12, CS - 4, CS * .06); g.fill(); } }
    if (S.bi === 2) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; for (let i = 0; i < cells.length * 2; i++) { const [c, r] = cells[Math.floor(R2() * cells.length)]; let x = X(c + R2()), y = Y(r + R2()); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (R2() - .5) * CS * .5; y += (R2() - .5) * CS * .5; g.lineTo(x, y); } g.stroke(); } }
    if (S.bi === 3) { for (let i = 0; i < cells.length * 3; i++) { const [c, r] = cells[Math.floor(R2() * cells.length)]; g.fillStyle = rgba('#c25a4a', .55); ell(g, X(c + R2()), Y(r + R2()), CS * (.08 + R2() * .1), CS * (.06 + R2() * .06), R2() * 3); g.fill(); } cells.forEach(([c, r]) => R2() < .5 && glowPts.push({x: X(c + .5), y: Y(r + .5), r: CS * .9, col: '#ffb38a', p: R2() * 6})); }
    if (S.bi === 4) for (let i = 0; i < cells.length * 4; i++) { const [c, r] = cells[Math.floor(R2() * cells.length)]; g.fillStyle = rgba('#ffffff', .4 + R2() * .5); circ(g, X(c + R2()), Y(r + R2()), 1 + R2()); g.fill(); }
    if (S.bi <= 1) for (const [c, r] of cells) if (R2() < .3) { const x = X(c + .2 + R2() * .6), y = Y(r + .2 + R2() * .6); g.fillStyle = '#8fcf7a'; ell(g, x, y, CS * .12, CS * .08); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ffc0d8'; circ(g, x + CS * .03, y - CS * .02, CS * .035); g.fill(); }
    g.restore();
    for (const [c, r] of cells) if (R2() < .45 && S.bi <= 1) { const ns = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dc, dr]) => !set.has((c + dc) + ',' + (r + dr))); if (!ns.length) continue; const [dc, dr] = ns[Math.floor(R2() * ns.length)], x = X(c + .5 + dc * .52), y = Y(r + .5 + dr * .52); g.strokeStyle = '#6aa85a'; g.lineWidth = 2; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + (k - 1) * 3, y + 2); g.lineTo(x + (k - 1) * 4, y - CS * (.14 + k % 2 * .06)); g.stroke(); } }
  }
  if (tr.hills.length) {
    const top = shade(b.g1, .16), side = shade(b.g1, -.12), hs = new Set(tr.hills.map(([c, r]) => c + ',' + r));
    for (const [c, r] of tr.hills) shadow(g, X(c + .6), Y(r + .95), CS * .65, CS * .24, .8);
    for (const [c, r] of tr.hills) { g.fillStyle = side; rr(g, X(c) + 1, Y(r) + CS * .1, CS - 2, CS * .88, CS * .32); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.5; g.stroke(); }
    for (const [c, r] of tr.hills) { g.fillStyle = soft(g, X(c + .5), Y(r + .35), CS * .45, top); rr(g, X(c) + 2, Y(r) - CS * .06, CS - 4, CS * .8, CS * .3); g.fill(); hl(g, X(c + .32), Y(r + .14), CS * .16, CS * .07, .45); }
    for (const [c, r] of tr.hills) { const x = X(c + .84), y = Y(r + .02); g.strokeStyle = INK; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + CS * .22); g.lineTo(x, y); g.stroke(); g.fillStyle = '#ff7d93'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + CS * .1, y + CS * .02, x + CS * .14, y + CS * .05); g.lineTo(x, y + CS * .1); g.fill(); }
  }
}
function bridgeLayer(g, S, b) {
  const tr = S.terrain; if (!tr) return;
  for (const [c, r, o] of tr.bridges) {
    g.save(); g.translate(X(c + .5), Y(r + .5)); if (o === 'h') g.rotate(PI / 2);
    shadow(g, CS * .06, CS * .08, CS * .5, CS * .58, .6);
    g.fillStyle = '#c9946a'; rr(g, -CS * .48, -CS * .6, CS * .96, CS * 1.2, CS * .1); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.5; g.stroke();
    for (let i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#e3b98c' : '#d8a878'; rr(g, -CS * .44, i * CS * .128 - CS * .055, CS * .88, CS * .11, CS * .04); g.fill(); hl(g, -CS * .2, i * CS * .128 - CS * .03, CS * .15, CS * .02, .35); }
    for (const sd of [-1, 1]) { g.fillStyle = '#a8724e'; rr(g, sd * CS * .5 - CS * .05, -CS * .62, CS * .1, CS * 1.24, CS * .05); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.2; g.stroke(); for (const yy of [-.52, .52]) { g.fillStyle = '#8a5a3e'; circ(g, sd * CS * .5, yy * CS, CS * .08); g.fill(); g.stroke(); } }
    g.restore();
  }
}
function waterAnim(S) {
  if (!WC.length) return; const tt = S.t;
  if (S.bi <= 1) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; for (const [c, r] of WC) { const ph = (tt * .3 + c * .37 + r * .61) % 1, x = X(c + .25 + ph * .5), y = Y(r + .55); ctx.globalAlpha = Math.sin(ph * PI); ctx.beginPath(); ctx.moveTo(x - CS * .12, y); ctx.quadraticCurveTo(x, y - 3, x + CS * .12, y); ctx.stroke(); } ctx.globalAlpha = 1; }
  else if (S.bi === 3) for (const [c, r] of WC) { const p = (tt * .5 + c * .31 + r * .7) % 1; ctx.fillStyle = rgba('#ffe0a0', .8 * (1 - p)); circ(ctx, X(c + .3 + (r % 3) * .2), Y(r + .6) - p * CS * .2, CS * .05 * (1 + p)); ctx.fill(); }
  else if (S.bi === 4) for (const [c, r] of WC) { const k = Math.sin(tt * 2 + c * 2 + r); if (k > .7) glow(ctx, X(c + .5), Y(r + .5), CS * .3, '#c9b4ff', (k - .7) * 2); }
}
R.setLevel = function (S) {
  curS = S; if (!CW) return;
  glowPts = []; sparkPts = [];
  const b = TD.BIOMES[S.bi]; SHC = b.shadow;
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const R2 = TD.rng(S.L * 131 + 7);
  g.fillStyle = b.g1; g.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 26; i++) { const x = R2() * CW, y = R2() * CH, r = CS * (1.5 + R2() * 3), col = R2() < .5 ? b.g2 : shade(b.g1, .1); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, .8)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; circ(g, x, y, r); g.fill(); }
  groundDetail(g, b, R2);
  g.fillStyle = rgba('#ffffff', b.deco === 'pine' ? .0 : .28); if (b.deco === 'pine') g.fillStyle = rgba('#8fb8d0', .35);
  for (let i = 0; i <= COLS; i++) for (let j = 0; j <= ROWS; j++) { circ(g, X(i), Y(j), Math.max(1.2, CS * .04)); g.fill(); }
  terrainLayer(g, S, b, R2);
  pathLayer(g, S, b, R2);
  bridgeLayer(g, S, b);
  const occ = new Set(S.obstacles.map(o => o.c + ',' + o.r)), decos = [];
  const c0 = Math.floor(-OX / CS) - 1, c1 = Math.ceil((CW - OX) / CS) + 1, r0 = Math.floor(-OY / CS) - 1, r1 = Math.ceil((CH - OY) / CS) + 1;
  for (let i = 0; i < 220; i++) {
    const x = R2() * (c1 - c0) + c0, y = R2() * (r1 - r0) + r0, cc = Math.floor(x), rw = Math.floor(y);
    if (S.pathCells.has(cc + ',' + rw) || occ.has(cc + ',' + rw) || (S.water && S.water.has(cc + ',' + rw)) || (S.hill && S.hill.has(cc + ',' + rw))) continue;
    let nearPath = false; for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (S.pathCells.has((cc + dc) + ',' + (rw + dr))) nearPath = true;
    const inG = cc >= 0 && cc < COLS && rw >= 0 && rw < ROWS;
    if (inG && (R2() < .94 || nearPath)) continue;
    decos.push([x, y, inG ? .26 : .34 + R2() * .2, R2() * 1e6]);
  }
  decos.sort((a, b2) => a[1] - b2[1]);
  for (const [x, y, s, seed] of decos) decoAt(g, b.deco, X(x), Y(y), CS * s, TD.rng(seed | 0));
  /* oynanabilir alan dışı: hafif sis */
  g.fillStyle = rgba(b.sky[0], .3); g.beginPath(); g.rect(0, 0, CW, CH); g.rect(X(0), Y(0), CS * COLS, CS * ROWS); g.fill('evenodd');
  BG = c;
  /* renk derecelendirme: üstte sıcak ışık, altta renkli gölge */
  const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(CW)); v.height = Math.max(1, Math.round(CH));
  const vg = v.getContext('2d');
  let gr = vg.createLinearGradient(0, 0, CW * .4, CH * .6); gr.addColorStop(0, rgba(b.sky[0], .16)); gr.addColorStop(1, rgba(b.sky[0], 0)); vg.fillStyle = gr; vg.fillRect(0, 0, CW, CH);
  gr = vg.createRadialGradient(CW / 2, CH * .45, Math.min(CW, CH) * .45, CW / 2, CH / 2, Math.max(CW, CH) * .8); gr.addColorStop(0, rgba(b.sky[1], 0)); gr.addColorStop(1, rgba(b.sky[1], .26)); vg.fillStyle = gr; vg.fillRect(0, 0, CW, CH);
  VIG = v;
  LIGHT = document.createElement('canvas'); LIGHT.width = Math.max(1, Math.round(CW / 2)); LIGHT.height = Math.max(1, Math.round(CH / 2)); lctx = LIGHT.getContext('2d'); lctx.scale(.5, .5);
  if (glowPts.length > 36) { glowPts.sort((a, b2) => b2.r - a.r); glowPts.length = 36; }
  weather.length = 0;
};

/* ---------- kuleler (oyuncak stili) ---------- */
function drawBase(g, s, lv, br, col, bi) {
  const master = br != null, top = master ? '#fff3d6' : '#f3e8da', side = master ? '#f0cf8a' : '#dccab5';
  g.fillStyle = lgrad(g, -s * .4, 0, s * .4, 0, [shade(side, .1), side, shade(side, -.1)]); rr(g, -s * .4, -s * .1, s * .8, s * .36, s * .16); g.fill();
  if (lv >= 1 || master) { g.fillStyle = master ? '#ffd98a' : col; rr(g, -s * .4, s * .04, s * .8, s * .08, s * .04); g.fill(); }
  g.fillStyle = soft(g, 0, -s * .08, s * .16, top); ell(g, 0, -s * .08, s * .4, s * .17); g.fill();
  g.fillStyle = rgba('#ffffff', .5); ell(g, -s * .1, -s * .14, s * .2, s * .05); g.fill();
  if (lv >= 2 && !master) { for (const dx of [-.3, .3]) { g.fillStyle = col; g.beginPath(); g.moveTo(dx * s, s * .1); g.lineTo(dx * s + s * .08, s * .16); g.lineTo(dx * s, s * .22); g.fill(); } }
  if (master) { g.fillStyle = col; circ(g, 0, s * .18, s * .055); g.fill(); hl(g, -s * .015, s * .165, s * .02, s * .012, .9); g.strokeStyle = '#ffd98a'; g.lineWidth = s * .03; ell(g, 0, -s * .08, s * .36, s * .14); g.stroke(); }
  if (bi === 0) { g.fillStyle = '#9fd6a0'; ell(g, -s * .3, s * .14, s * .09, s * .05); g.fill(); }
  if (bi === 2) { g.fillStyle = '#ffffff'; ell(g, -s * .18, -s * .2, s * .16, s * .05); g.fill(); }
}
function drawHead(g, type, lv, br, s) {
  const D = TD.TOWERS[type], k = (1 + lv * .05 + (br != null ? .08 : 0)) * 1.15; g.scale(k, k);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (type === 'thorn') {
    g.fillStyle = soft(g, 0, 0, s * .2, '#e8c4a0'); circ(g, 0, 0, s * .2); g.fill(); hl(g, -s * .07, -s * .08, s * .07, s * .04, .55);
    const bow = (dx, len, w) => {
      g.fillStyle = soft(g, dx, -len / 2, len / 2, shade(D.col, -.15)); rr(g, dx - s * .05, -len, s * .1, len + s * .05, s * .05); g.fill();
      g.strokeStyle = '#c99a72'; g.lineWidth = s * .07; g.beginPath(); g.arc(dx, -len * .45 + w * .9, w, -PI * .9, -PI * .1); g.stroke();
      g.strokeStyle = rgba('#ffffff', .9); g.lineWidth = Math.max(1, s * .015); g.beginPath(); g.moveTo(dx - w * .95, -len * .45 + w * .9 - w * .3); g.lineTo(dx, -len * .2); g.lineTo(dx + w * .95, -len * .45 + w * .9 - w * .3); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(dx, -len - s * .1); g.quadraticCurveTo(dx + s * .07, -len, dx, -len + s * .02); g.quadraticCurveTo(dx - s * .07, -len, dx, -len - s * .1); g.fill();
    };
    if (br === 0) {
      g.fillStyle = soft(g, 0, -s * .3, s * .3, '#b8aed0'); rr(g, -s * .055, -s * .64, s * .11, s * .66, s * .055); g.fill();
      g.fillStyle = '#ffd98a'; rr(g, -s * .09, -s * .38, s * .18, s * .12, s * .06); g.fill(); g.fillStyle = '#ffffff'; circ(g, -s * .02, -s * .33, s * .025); g.fill();
      g.fillStyle = '#ffd98a'; circ(g, 0, -s * .64, s * .05); g.fill();
    } else if (br === 1) { bow(-s * .16, s * .32, s * .11); bow(s * .16, s * .32, s * .11); bow(0, s * .44, s * .15); }
    else bow(0, s * .42, s * (.19 + lv * .02));
    g.fillStyle = D.col; for (const sd of [-1, 1]) { ell(g, sd * s * .2, s * .04, s * .1, s * .05, sd * .6); g.fill(); }
  } else if (type === 'mortar') {
    g.fillStyle = '#f3e8da'; for (const dx of [-.2, .2]) { circ(g, dx * s, s * .1, s * .08); g.fill(); g.fillStyle = '#c9a07c'; circ(g, dx * s, s * .1, s * .03); g.fill(); g.fillStyle = '#f3e8da'; }
    const pot = (dx, r, col) => {
      g.fillStyle = soft(g, dx, -s * .08, r, col); circ(g, dx, -s * .08, r); g.fill();
      g.fillStyle = shade(col, .3); ell(g, dx, -s * .08 - r * .05, r * .8, r * .78); g.fill();
      g.fillStyle = lgrad(g, 0, -s * .08 - r * .5, 0, -s * .08 + r * .3, ['#3a2d4a', '#6a5a80']); circ(g, dx, -s * .1, r * .5); g.fill();
      hl(g, dx - r * .45, -s * .08 - r * .55, r * .25, r * .12, .7);
    };
    if (br === 1) { pot(-s * .16, s * .13, D.col); pot(s * .16, s * .13, D.col); pot(0, s * .15, '#ffd98a'); }
    else pot(0, s * (.24 + (br === 0 ? .06 : 0)), br === 0 ? '#ff8f8f' : D.col);
    if (br === 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -s * .44); g.quadraticCurveTo(s * .06, -s * .38, 0, -s * .34); g.quadraticCurveTo(-s * .06, -s * .38, 0, -s * .44); g.fill(); }
  } else if (type === 'frost') {
    if (br === 1) { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); g.fillStyle = soft(g, 0, -s * .18, s * .14, '#d4f0fb'); ell(g, 0, -s * .2, s * .09, s * .16); g.fill(); g.restore(); } g.fillStyle = '#ffffff'; circ(g, 0, 0, s * .11); g.fill(); return; }
    const big = br === 0 ? 1.25 : 1, n = br === 0 ? 5 : 3 + Math.min(1, lv);
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * .38, h = s * (.4 + (i === Math.floor(n / 2) ? .16 : 0)) * big, w = s * .1 * big;
      g.save(); g.rotate(a); g.translate(0, s * .05);
      g.fillStyle = lgrad(g, -w, 0, w, 0, ['#ffffff', D.col, shade(D.col, -.08)]);
      g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -h * .7); g.quadraticCurveTo(0, -h * 1.1, w, -h * .7); g.lineTo(w, 0); g.closePath(); g.fill();
      g.fillStyle = rgba('#ffffff', .7); rr(g, -w * .55, -h * .7, w * .3, h * .5, w * .15); g.fill();
      g.restore();
    }
    g.fillStyle = '#ffffff'; ell(g, 0, s * .06, s * .2 * big, s * .07); g.fill();
  } else if (type === 'storm') {
    g.fillStyle = soft(g, 0, -s * .15, s * .2, '#b8aed0'); rr(g, -s * .06, -s * .36, s * .12, s * .42, s * .06); g.fill();
    const rings = br === 1 ? 5 : 2 + lv;
    for (let i = 0; i < rings; i++) { const y = -s * (.04 + i * .065); g.fillStyle = i % 2 ? '#ffd98a' : '#f6c08a'; ell(g, 0, y, s * (.17 - i * .012), s * .045); g.fill(); g.fillStyle = rgba('#ffffff', .5); ell(g, -s * .05, y - s * .012, s * .06, s * .012); g.fill(); }
    const oc = br === 0 ? '#ffe9a0' : br === 1 ? '#ffb3e6' : D.col;
    g.fillStyle = soft(g, 0, -s * .42, s * .15, oc); circ(g, 0, -s * .42, s * .15); g.fill();
    hl(g, -s * .05, -s * .48, s * .05, s * .03, .8);
  } else if (type === 'totem') {
    if (br === 1) {
      g.fillStyle = soft(g, 0, -s * .15, s * .2, '#ff9f8a'); rr(g, -s * .24, -s * .32, s * .48, s * .34, s * .1); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, s * .02); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-s * .2 + i * s * .13, -s * .3); g.lineTo(-s * .14 + i * s * .13, 0); g.stroke(); }
      g.fillStyle = '#fff6ea'; ell(g, 0, -s * .32, s * .24, s * .08); g.fill();
      return;
    }
    if (br === 0) {
      g.fillStyle = '#c9a07c'; rr(g, -s * .03, -s * .55, s * .06, s * .2, s * .03); g.fill();
      g.fillStyle = soft(g, 0, -s * .18, s * .2, '#ffd98a'); rr(g, -s * .17, -s * .38, s * .34, s * .4, s * .12); g.fill();
      g.fillStyle = rgba('#fff6e0', .8); rr(g, -s * .1, -s * .3, s * .2, s * .24, s * .08); g.fill();
      g.fillStyle = '#e8a93a'; g.beginPath(); g.moveTo(-s * .2, -s * .36); g.quadraticCurveTo(0, -s * .56, s * .2, -s * .36); g.fill();
      return;
    }
    g.fillStyle = soft(g, 0, -s * .2, s * .26, '#e2b894'); rr(g, -s * .13, -s * .46, s * .26, s * .5, s * .1); g.fill();
    g.fillStyle = INK; for (const sd of [-1, 1]) { ell(g, sd * s * .055, -s * .3, s * .022, s * .03); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = Math.max(1, s * .02); g.beginPath(); g.arc(0, -s * .25, s * .04, .3, PI - .3); g.stroke();
    g.fillStyle = rgba('#ff9fb8', .55); for (const sd of [-1, 1]) { ell(g, sd * s * .09, -s * .25, s * .03, s * .018); g.fill(); }
    g.fillStyle = '#9fe6cf'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * s * .12, -s * .18); g.quadraticCurveTo(sd * s * .32, -s * .28, sd * s * .26, -s * .08); g.quadraticCurveTo(sd * s * .2, -s * .1, sd * s * .12, -s * .1); g.fill(); }
    g.fillStyle = '#d0a882'; ell(g, 0, -s * .47, s * .15, s * .05); g.fill();
  } else if (type === 'sun') {
    g.strokeStyle = '#d9b08c'; g.lineWidth = s * .05; g.beginPath(); g.moveTo(0, -s * .05); g.lineTo(-s * .17, s * .15); g.moveTo(0, -s * .05); g.lineTo(s * .17, s * .15); g.stroke();
    if (br === 0) {
      g.beginPath(); g.moveTo(0, -s * .46); g.quadraticCurveTo(s * .04, -s * .44, s * .25, -s * .1); g.quadraticCurveTo(s * .26, -s * .05, s * .2, -s * .05); g.lineTo(-s * .2, -s * .05); g.quadraticCurveTo(-s * .26, -s * .05, -s * .25, -s * .1); g.quadraticCurveTo(-s * .04, -s * .44, 0, -s * .46);
      g.fillStyle = lgrad(g, -s * .25, 0, s * .25, 0, ['#ffc4d8', '#fff0b0', '#c4f0ff', '#d8c8ff']); g.fill();
      g.fillStyle = rgba('#ffffff', .7); rr(g, -s * .1, -s * .34, s * .05, s * .22, s * .025); g.fill();
    } else {
      const fc = br === 1 ? '#ff9f86' : '#f6d08a', mc = br === 1 ? '#ffd0b8' : '#fff4c8';
      g.fillStyle = soft(g, 0, -s * .18, s * .22, fc); ell(g, 0, -s * .18, s * .27, s * .21); g.fill();
      g.fillStyle = lgrad(g, -s * .2, -s * .32, s * .2, -s * .04, ['#ffffff', mc, shade(mc, -.06)]); ell(g, 0, -s * .18, s * .21, s * .155); g.fill();
      hl(g, -s * .08, -s * .25, s * .07, s * .035, .85);
    }
  } else if (type === 'poison') {
    const c1 = br === 0 ? '#c9b4ff' : br === 1 ? '#e6f08a' : '#f6d08a', c2 = br === 0 ? '#e6d8ff' : br === 1 ? '#f6ffb8' : D.col;
    const bands = 3 + (lv >= 2 ? 1 : 0);
    for (let i = 0; i < bands; i++) { const y = s * (.04 - i * .1), w = s * (.26 - i * .045); g.fillStyle = soft(g, 0, y, s * .07, c1); ell(g, 0, y, w, s * .075); g.fill(); g.fillStyle = rgba('#ffffff', .35); ell(g, -w * .3, y - s * .03, w * .4, s * .02); g.fill(); }
    g.fillStyle = '#6a5a80'; ell(g, 0, -s * .02, s * .06, s * .05); g.fill();
    g.fillStyle = c2; ell(g, s * .02, s * .07, s * .04, s * .055); g.fill();
  }
}
const ROT = {thorn: 1, sun: 1, mortar: 1};
function drawTowerAt(g, type, lv, br, x, y, s, o, bi) {
  o = o || {};
  shadow(g, x + s * .04, y + s * .3, s * .48, s * .16);
  g.save(); g.translate(x, y); drawBase(g, s, lv, br, TD.TOWERS[type].col, bi == null ? -1 : bi); g.restore();
  g.save(); g.translate(x, y - s * .14);
  if (ROT[type]) g.rotate((o.ang == null ? -PI / 2 : o.ang) + PI / 2);
  if (type === 'frost' && br !== 1) g.translate(0, -s * .06);
  drawHead(g, type, lv, br, s);
  g.restore();
}
function towerSprite(type, lv, br, bi) { const s = CS, sz = s * 1.5; return sprite('B' + type + lv + br + bi, sz, sz, g => { g.translate(0, s * .1); drawBase(g, s, lv, br, TD.TOWERS[type].col, bi); }, OUT); }
function headSprite(type, lv, br) { const s = CS, sz = s * 2.1; return sprite('H' + type + lv + br, sz, sz, g => drawHead(g, type, lv, br, s), OUT); }
R.towerIcon = function (type, lv, br, size) {
  const c = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = size * d;
  const g = c.getContext('2d'); g.scale(d, d); drawTowerAt(g, type, lv || 0, br == null ? null : br, size / 2, size * .58, size * .86, {t: 1});
  return c;
};
function drawTower(S, t, Q) { if (t.hill) { ctx.save(); ctx.translate(0, -CS * .1); drawTower0(S, t, Q); ctx.restore(); } else drawTower0(S, t, Q); }
function drawTower0(S, t, Q) {
  const x = X(t.x), y = Y(t.y), s = CS, tt = S.t + t.id;
  shadow(ctx, x + s * .04, y + s * .3, s * .48, s * .16);
  const bsz = s * 1.5; ctx.drawImage(towerSprite(t.type, t.lv, t.br, S.bi), x - bsz / 2, y - bsz / 2 + s * .1, bsz, bsz);
  const hs = headSprite(t.type, t.lv, t.br), hsz = s * 2.1, rc = t.recoil || 0;
  if (t.type === 'totem') { const st = TD.stats(t); ctx.strokeStyle = rgba(t.br === 0 ? '#ffd98a' : t.br === 1 ? '#ffa48e' : '#7fdcc0', .35 + .15 * Math.sin(tt * 2)); ctx.lineWidth = 2.5; ctx.setLineDash([2, 8]); ctx.lineDashOffset = -tt * 8; ctx.lineCap = 'round'; circ(ctx, x, y, st.rng * s); ctx.stroke(); ctx.setLineDash([]); }
  if (t.type === 'frost' && t.br === 1) { const st = TD.stats(t); ctx.fillStyle = rgba('#dff4fb', .22 + .06 * Math.sin(tt * 2)); circ(ctx, x, y, st.rng * s); ctx.fill(); }
  ctx.save(); ctx.translate(x, y - s * .14);
  if (ROT[t.type]) { ctx.rotate(t.ang + PI / 2); if (t.type !== 'mortar') ctx.translate(0, rc * s * .07); else ctx.scale(1 + rc * .14, 1 - rc * .16); }
  else if (rc > 0) ctx.scale(1 + rc * .06, 1 - rc * .08);
  if (t.type === 'frost' && t.br !== 1) ctx.translate(0, Math.sin(tt * 3) * s * .035 - s * .06);
  if (t.type === 'frost' && t.br === 1) ctx.rotate(tt * .8);
  if (t.type === 'totem' && t.br == null) ctx.translate(0, Math.sin(tt * 2.4) * s * .015);
  ctx.drawImage(hs, -hsz / 2, -hsz / 2, hsz, hsz);
  ctx.restore();
  const hy = y - s * .14, k = (1 + t.lv * .05 + (t.br != null ? .08 : 0)) * 1.15;
  if (t.type === 'storm') { const oc = t.br === 0 ? '#ffe9a0' : t.br === 1 ? '#ffb3e6' : '#d4c4ff'; glow(ctx, x, hy - s * .42 * k, s * (.45 + rc * .5), oc, .5 + rc * .4); }
  if (t.type === 'frost' && t.br !== 1 && Q) { glow(ctx, x, hy - s * .25, s * .45 * k, '#bfe6f5', .35); for (let i = 0; i <= t.lv; i++) { const a = tt * 2 + i * TAU / (t.lv + 1); ctx.fillStyle = '#ffffff'; circ(ctx, x + Math.cos(a) * s * .32, hy - s * .12 + Math.sin(a) * s * .12, s * .035); ctx.fill(); } }
  if (t.type === 'totem' && t.br !== 1) { const fc = t.br === 0 ? '#ffd98a' : '#8ff0d4', f = 1 + Math.sin(tt * 8) * .08, fy = hy - s * (t.br === 0 ? .2 : .56) * k; glow(ctx, x, fy, s * .6, fc, .55); ctx.fillStyle = fc; ctx.beginPath(); ctx.moveTo(x, fy - s * .15 * f); ctx.quadraticCurveTo(x + s * .1, fy - s * .02, x, fy + s * .05); ctx.quadraticCurveTo(x - s * .1, fy - s * .02, x, fy - s * .15 * f); ctx.fill(); ctx.fillStyle = '#ffffff'; ell(ctx, x, fy - s * .01, s * .03, s * .045 * f); ctx.fill(); }
  if (t.type === 'totem' && t.br === 1) { const b1 = Math.abs(Math.sin(tt * 6)), b2 = Math.abs(Math.cos(tt * 6)); ctx.strokeStyle = '#c99a72'; ctx.lineWidth = s * .04; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s * .3, hy - s * (.5 + b1 * .12)); ctx.lineTo(x - s * .06, hy - s * .34); ctx.moveTo(x + s * .3, hy - s * (.5 + b2 * .12)); ctx.lineTo(x + s * .06, hy - s * .34); ctx.stroke(); ctx.fillStyle = '#fff6ea'; circ(ctx, x - s * .3, hy - s * (.5 + b1 * .12), s * .04); ctx.fill(); circ(ctx, x + s * .3, hy - s * (.5 + b2 * .12), s * .04); ctx.fill(); }
  if (t.type === 'mortar' && rc > .5) { ctx.fillStyle = rgba('#ffffff', rc * .8); circ(ctx, x + Math.cos(t.ang) * s * .3, hy + Math.sin(t.ang) * s * .3, s * .14 * rc); ctx.fill(); }
  if (t.type === 'poison') { const c2 = t.br === 0 ? '#e6d8ff' : t.br === 1 ? '#f6ffb8' : '#c8e68a', dr = (tt * 1.2) % 1; ctx.fillStyle = c2; ctx.globalAlpha = 1 - dr; ell(ctx, x + s * .02, hy + s * (.1 + dr * .2), s * .035, s * .05); ctx.fill(); ctx.globalAlpha = 1;
    for (let i = 0; i < 2; i++) { const a = tt * 3 + i * PI, bx = x + Math.cos(a) * s * .28, by = hy - s * .22 + Math.sin(a * 2) * s * .06; ctx.fillStyle = '#ffd36e'; ell(ctx, bx, by, s * .035, s * .028); ctx.fill(); ctx.fillStyle = rgba('#ffffff', .8); ell(ctx, bx, by - s * .025, s * .03, s * .014); ctx.fill(); } }
  if (t.type === 'sun' && t.beams && t.beams.length) glow(ctx, x, hy - s * .18, s * .5, t.br === 1 ? '#ffb39a' : '#fff0b0', .6);
}

/* ---------- düşmanlar (sevimli) ---------- */
function bodyPath(g, type, R2) {
  const d = TD.ENEMIES[type];
  g.beginPath();
  if (type === 'ghost' || type === 'shade') { g.arc(0, -R2 * .1, R2, PI, 0); g.lineTo(R2, R2 * .65); for (let i = 0; i < 4; i++) g.quadraticCurveTo(R2 - (i + .5) * R2 * .5, R2 * (i % 2 ? .65 : 1.05), R2 - (i + 1) * R2 * .5, R2 * .65); g.closePath(); }
  else if (type === 'shell' || type === 'giant' || d.boss === 'root') g.ellipse(0, R2 * .04, R2 * 1.06, R2 * .94, 0, 0, TAU);
  else g.ellipse(0, R2 * .04, R2, R2 * .94, 0, 0, TAU);
}
function drawBody(g, type, R2, white) {
  const d = TD.ENEMIES[type], col = d.col;
  if (!white) {
    if (d.boss === 'root' || type === 'giant') { g.fillStyle = '#fff4e0'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * R2 * .35, -R2 * .7); g.quadraticCurveTo(sd * R2 * 1.1, -R2 * 1.15, sd * R2 * .85, -R2 * 1.55); g.quadraticCurveTo(sd * R2 * .65, -R2 * 1.05, sd * R2 * .05, -R2 * .85); g.fill(); } }
    if (d.boss === 'magma') { g.fillStyle = '#ffd0b8'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * R2 * .3 - R2 * .14, -R2 * .78); g.quadraticCurveTo(i * R2 * .3, -R2 * (1.4 + (i % 2 ? 0 : .2)), i * R2 * .3 + R2 * .14, -R2 * .78); g.fill(); } }
    if (d.boss === 'ice') { g.fillStyle = '#ffffff'; for (let i = -2; i <= 2; i++) { const h = 1.25 + (2 - Math.abs(i)) * .18; g.beginPath(); g.moveTo(i * R2 * .28 - R2 * .11, -R2 * .8); g.quadraticCurveTo(i * R2 * .28, -R2 * (h + .1), i * R2 * .28 + R2 * .11, -R2 * .8); g.fill(); } }
    if (type === 'summon') { g.fillStyle = shade(col, -.12); g.beginPath(); g.moveTo(-R2 * .95, R2 * .1); g.quadraticCurveTo(-R2 * .9, -R2 * 1.05, 0, -R2 * 1.4); g.quadraticCurveTo(R2 * .9, -R2 * 1.05, R2 * .95, R2 * .1); g.fill(); }
    if (type === 'runner') { g.fillStyle = shade(col, -.06); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * R2 * .35 - R2 * .14, -R2 * .7); g.quadraticCurveTo(i * R2 * .4, -R2 * 1.35, i * R2 * .35 + R2 * .14, -R2 * .7); g.fill(); } }
  }
  bodyPath(g, type, R2);
  if (white) { g.fillStyle = '#ffffff'; g.fill(); return; }
  g.fillStyle = soft(g, 0, 0, R2, col); g.fill();
  g.save(); bodyPath(g, type, R2); g.clip();
  g.fillStyle = rgba(shade(col, -.14), .55); ell(g, R2 * .15, R2 * .95, R2 * 1.1, R2 * .45); g.fill();
  g.fillStyle = rgba('#ffffff', .25); ell(g, 0, R2 * .55, R2 * .55, R2 * .28); g.fill();
  if (type === 'crawl' || type === 'mini') { g.fillStyle = rgba(shade(col, -.12), .6); for (const [dx, dy, r] of [[-.5, .05, .13], [.55, -.15, .1], [.3, -.6, .08]]) { circ(g, dx * R2, dy * R2, r * R2); g.fill(); } }
  if (type === 'shell') { for (let i = 0; i < 2; i++) { g.fillStyle = soft(g, 0, -R2 * .4, R2 * .5, i ? '#c8dce4' : '#aac6d2'); g.beginPath(); g.ellipse(0, -R2 * (.15 + i * .18), R2 * (1.08 - i * .22), R2 * (.72 - i * .14), 0, PI, 0); g.fill(); } }
  if (type === 'healer') { g.fillStyle = '#ffffff'; rr(g, -R2 * .1, R2 * .1, R2 * .2, R2 * .52, R2 * .08); g.fill(); rr(g, -R2 * .26, R2 * .26, R2 * .52, R2 * .2, R2 * .08); g.fill(); }
  if (type === 'split') { g.strokeStyle = rgba('#ffffff', .7); g.lineWidth = Math.max(1.5, R2 * .1); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -R2); g.quadraticCurveTo(-R2 * .3, -R2 * .2, 0, R2 * .1); g.quadraticCurveTo(R2 * .3, R2 * .4, 0, R2); g.stroke(); }
  if (type === 'shield') { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-R2 * .3, R2 * .12); g.quadraticCurveTo(0, R2 * .02, R2 * .3, R2 * .12); g.quadraticCurveTo(R2 * .3, R2 * .6, 0, R2 * .8); g.quadraticCurveTo(-R2 * .3, R2 * .6, -R2 * .3, R2 * .12); g.fill(); g.fillStyle = col; circ(g, 0, R2 * .38, R2 * .09); g.fill(); }
  if (type === 'giant') { g.fillStyle = rgba(shade(col, -.15), .55); for (let i = 0; i < 3; i++) { circ(g, -R2 * .45 + i * R2 * .45, R2 * .55, R2 * .1); g.fill(); } }
  if (type === 'douse') { g.fillStyle = rgba('#ffffff', .3); for (let i = 0; i < 4; i++) { circ(g, (i - 1.5) * R2 * .45, -R2 * .8, R2 * .3); g.fill(); } }
  if (type === 'burrow') { g.fillStyle = rgba('#fff4e0', .7); ell(g, 0, R2 * .4, R2 * .5, R2 * .3); g.fill(); }
  if (d.boss === 'root') { g.fillStyle = '#b8de9a'; for (const [dx, dy] of [[-.5, -.7], [.55, -.55], [.05, -.92]]) { ell(g, dx * R2, dy * R2, R2 * .18, R2 * .09, dx); g.fill(); } g.fillStyle = '#ffb3c6'; circ(g, R2 * .35, -R2 * .75, R2 * .08); g.fill(); }
  if (d.boss === 'magma') { g.fillStyle = rgba('#ffe0c8', .8); for (let i = 0; i < 4; i++) { const a = i * 1.6 + .4; ell(g, Math.cos(a) * R2 * .55, Math.sin(a) * R2 * .55 + R2 * .2, R2 * .12, R2 * .07, a); g.fill(); } }
  if (d.boss === 'ice') { g.fillStyle = rgba('#ffffff', .5); for (let i = 0; i < 4; i++) { const a = i * 1.5; circ(g, Math.cos(a) * R2 * .6, Math.sin(a) * R2 * .5 + R2 * .2, R2 * .1); g.fill(); } }
  if (d.boss === 'shadow') { g.fillStyle = rgba('#5a4090', .45); g.beginPath(); g.moveTo(-R2, R2 * .05); g.quadraticCurveTo(0, R2 * .4, R2, R2 * .05); g.lineTo(R2, R2); g.lineTo(-R2, R2); g.fill(); }
  g.restore();
  hl(g, -R2 * .38, -R2 * .45, R2 * .3, R2 * .17, .5);
  g.fillStyle = rgba('#ffffff', .85); circ(g, -R2 * .52, -R2 * .5, R2 * .07); g.fill();
  if (d.boss === 'shadow') { g.fillStyle = soft(g, 0, -R2 * 1.1, R2 * .3, '#ffd98a'); g.beginPath(); g.moveTo(-R2 * .5, -R2 * .8); g.lineTo(-R2 * .42, -R2 * 1.25); g.lineTo(-R2 * .18, -R2 * 1.02); g.lineTo(0, -R2 * 1.38); g.lineTo(R2 * .18, -R2 * 1.02); g.lineTo(R2 * .42, -R2 * 1.25); g.lineTo(R2 * .5, -R2 * .8); g.quadraticCurveTo(0, -R2 * .7, -R2 * .5, -R2 * .8); g.fill(); g.fillStyle = '#ffb3c6'; circ(g, 0, -R2 * 1.02, R2 * .08); g.fill(); }
  if (type === 'shell') hl(g, -R2 * .2, -R2 * .7, R2 * .3, R2 * .1, .5);
}
function bodySprite(type, R2, white) { const sz = R2 * 4.2; return sprite('E' + type + Math.round(R2 * 4) + (white ? 'w' : ''), sz, sz, g => drawBody(g, type, R2, white), white ? null : OUT); }
function face(g, d, type, x, y, R2, dx, dy, blink) {
  if (d.boss === 'worm') return;
  const boss = !!d.boss || type === 'douse' || type === 'giant', ghost = type === 'ghost' || type === 'shade';
  const ex = dx * R2 * .2, ey = dy * R2 * .14, eye = ghost ? '#7a6bb0' : INK;
  for (const sd of [-1, 1]) {
    const cx = x + sd * R2 * .32 + ex, cy = y - R2 * .12 + ey, er = R2 * (boss ? .13 : .15);
    if (blink) { g.strokeStyle = eye; g.lineWidth = Math.max(1.2, R2 * .08); g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy - er * .3, er * .8, .3, PI - .3); g.stroke(); continue; }
    g.fillStyle = eye; ell(g, cx, cy, er, er * 1.3); g.fill();
    g.fillStyle = '#ffffff'; circ(g, cx - er * .35, cy - er * .5, er * .38); g.fill(); circ(g, cx + er * .35, cy + er * .45, er * .16); g.fill();
    if (boss) { g.strokeStyle = eye; g.lineWidth = Math.max(1.5, R2 * .08); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - er * 1.3 * sd * -1, cy - er * 2.1); g.lineTo(cx + er * 1.2 * sd * -1, cy - er * 1.5); g.stroke(); }
  }
  g.fillStyle = rgba('#ff8fb0', .45); for (const sd of [-1, 1]) { ell(g, x + sd * R2 * .55 + ex, y + R2 * .14 + ey, R2 * .14, R2 * .08); g.fill(); }
  g.strokeStyle = eye; g.lineWidth = Math.max(1, R2 * .065); g.lineCap = 'round'; g.beginPath();
  if (boss) { g.moveTo(x - R2 * .14 + ex, y + R2 * .2 + ey); g.quadraticCurveTo(x + ex, y + R2 * .12 + ey, x + R2 * .14 + ex, y + R2 * .2 + ey); }
  else { g.moveTo(x - R2 * .12 + ex, y + R2 * .12 + ey); g.quadraticCurveTo(x - R2 * .06 + ex, y + R2 * .2 + ey, x + ex, y + R2 * .13 + ey); g.quadraticCurveTo(x + R2 * .06 + ex, y + R2 * .2 + ey, x + R2 * .12 + ex, y + R2 * .12 + ey); }
  g.stroke();
}
function faceCached(g, d, type, x, y, R2, dx, dy, t, wob) {
  if (d.boss === 'worm') return;
  if (((t + wob * 3) % 4.2) < .14) { face(g, d, type, x, y, R2, dx, dy, true); return; }
  const di = (Math.round(Math.atan2(dy, dx) / (PI / 4)) + 8) % 8, a = di * PI / 4, sz = R2 * 2.6;
  const c = sprite('F' + type + Math.round(R2 * 4) + di, sz, sz, gg => face(gg, d, type, 0, 0, R2, Math.cos(a), Math.sin(a), false));
  g.drawImage(c, x - sz / 2, y - sz / 2, sz, sz);
}
function wings(g, x, y, R2, t, col) {
  const fa = Math.sin(t * 14) * .5, wc = shade(col, .15);
  for (const sd of [-1, 1]) {
    g.fillStyle = soft(g, x + sd * R2, y, R2, wc);
    g.beginPath(); g.moveTo(x + sd * R2 * .45, y - R2 * .05); g.quadraticCurveTo(x + sd * R2 * 1.5, y - R2 * (1.15 + fa), x + sd * R2 * 1.85, y + R2 * .1 * fa); g.quadraticCurveTo(x + sd * R2 * 1.4, y + R2 * .15, x + sd * R2 * 1.15, y + R2 * .4); g.quadraticCurveTo(x + sd * R2 * .9, y + R2 * .2, x + sd * R2 * .45, y + R2 * .4); g.fill();
    g.fillStyle = rgba('#ffffff', .3); ell(g, x + sd * R2 * 1.1, y - R2 * (.4 + fa * .3), R2 * .3, R2 * .1, sd * -.6); g.fill();
  }
}
function worm(g, x, y, R2, dx, dy, t, col, white) {
  for (let i = 4; i >= 0; i--) {
    const sx = x - dx * R2 * .6 * i, sy = y - dy * R2 * .6 * i + Math.sin(t * 6 + i) * R2 * .1, r = R2 * (1 - i * .13);
    shadow(g, sx, sy + r * .8, r, r * .3, .6);
    g.fillStyle = white ? '#fff' : soft(g, sx, sy, r, i % 2 ? shade(col, .12) : col); circ(g, sx, sy, r); g.fill();
    hl(g, sx - r * .35, sy - r * .4, r * .3, r * .15, .45);
  }
  const hx = x + dx * R2 * .25, hy = y + dy * R2 * .25;
  for (const sd of [-1, 1]) { const ex = hx - dy * sd * R2 * .35 - dx * R2 * .1, ey = hy + dx * sd * R2 * .35 - dy * R2 * .1; g.fillStyle = INK; ell(g, ex, ey, R2 * .12, R2 * .16); g.fill(); g.fillStyle = '#fff'; circ(g, ex - R2 * .04, ey - R2 * .06, R2 * .05); g.fill(); }
  g.fillStyle = '#7a4a5a'; ell(g, hx + dx * R2 * .45, hy + dy * R2 * .45, R2 * .22, R2 * .16, Math.atan2(dy, dx)); g.fill();
}
R.enemyIcon = function (type, size) {
  const c = document.createElement('canvas'), dp = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = size * dp;
  const g = c.getContext('2d'); g.scale(dp, dp); const E = TD.ENEMIES[type], r = size * (E.boss ? .28 : .2 + E.r * .25), cx = size / 2, cy = size * .57;
  if (E.fly) wings(g, cx, cy, r, .3, E.col);
  if (E.boss === 'worm') worm(g, cx, cy, r, 1, 0, .5, E.col, false); else { g.save(); g.translate(cx, cy); drawBody(g, type, r, false); g.restore(); }
  face(g, E, type, cx, cy, r, .3, .5, false);
  return c;
};
function drawEnemy(S, e, Q) {
  const x0 = X(e.x), y0 = Y(e.y), d = e.d, R2 = d.r * CS, fl = d.fly, t = S.t + e.wob;
  if (e.burrowed) {
    ctx.fillStyle = rgba(shade(TD.BIOMES[S.bi].path, -.2), .8); ell(ctx, x0, y0, R2 * 1.1, R2 * .45); ctx.fill();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = rgba(shade(TD.BIOMES[S.bi].edge, -.15), .9); circ(ctx, x0 + Math.sin(t * 9 + i * 2) * R2 * .9, y0 + Math.cos(t * 7 + i) * R2 * .3, R2 * .17); ctx.fill(); }
    return;
  }
  const moving = !(e.stunT > 0) && !e.blockedBy, wk = moving ? Math.sin(t * 9 * d.sp) : 0;
  const lunge = e.lunge > 0 ? Math.sin(e.lunge * 12) * R2 * .3 : 0;
  const hop = fl ? CS * .42 + Math.sin(t * 4) * CS * .05 : Math.abs(wk) * R2 * .22;
  const x = x0 + lunge * e.dx, y = y0 + lunge * e.dy - hop;
  const stealth = d.stealth && !e.revealed;
  shadow(ctx, x0, y0 + R2 * .62, R2 * (fl ? .6 : 1.05) * (1 - hop / CS * .3), R2 * .32);
  if (e.inv) halo(ctx, x, y, R2 * 2.4, '#d4b8ff', .8 + Math.sin(S.t * 8) * .15);
  if (e.enraged) halo(ctx, x, y, R2 * 2.1, '#ffb39a', .8);
  ctx.globalAlpha = stealth ? .3 : 1;
  if (fl) wings(ctx, x, y, R2, t, d.col);
  else if (d.boss !== 'worm') { const fc = shade(d.col, -.12); ctx.fillStyle = fc; ell(ctx, x0 - R2 * .42 + wk * R2 * .18 + lunge * e.dx, y0 + R2 * .72, R2 * .24, R2 * .15); ctx.fill(); ell(ctx, x0 + R2 * .42 - wk * R2 * .18 + lunge * e.dx, y0 + R2 * .72, R2 * .24, R2 * .15); ctx.fill(); }
  if (e.type === 'crawl' || e.type === 'mini') { ctx.strokeStyle = shade(d.col, -.08); ctx.lineWidth = Math.max(1.5, R2 * .1); ctx.lineCap = 'round'; for (const sd of [-1, 1]) { const tx = x + sd * R2 * .8 + Math.sin(t * 5) * R2 * .1, ty = y - R2 * 1.25; ctx.beginPath(); ctx.moveTo(x + sd * R2 * .3, y - R2 * .7); ctx.quadraticCurveTo(x + sd * R2 * .5, y - R2 * 1.3, tx, ty); ctx.stroke(); ctx.fillStyle = '#ffd98a'; circ(ctx, tx, ty, R2 * .12); ctx.fill(); } }
  if (d.boss === 'worm') worm(ctx, x, y, R2, e.dx, e.dy, t, d.col, e.hitT > 0);
  else {
    const sq = moving ? (Math.abs(wk) - .5) * .12 : Math.sin(t * 2) * .02, sz = R2 * 4.2;
    ctx.save(); ctx.translate(x, y + R2 * .9); ctx.scale(1 - sq, 1 + sq); ctx.translate(0, -R2 * .9);
    if (e.type === 'ghost' || e.type === 'shade') ctx.translate(0, Math.sin(t * 5) * R2 * .08);
    ctx.drawImage(bodySprite(e.type, R2, false), -sz / 2, -sz / 2, sz, sz);
    if (e.hitT > 0) { ctx.globalAlpha = (stealth ? .3 : 1) * .7; ctx.drawImage(bodySprite(e.type, R2, true), -sz / 2, -sz / 2, sz, sz); ctx.globalAlpha = stealth ? .3 : 1; }
    faceCached(ctx, d, e.type, 0, 0, R2, e.dx, e.dy, t, e.wob);
    ctx.restore();
  }
  if (e.type === 'burrow') { ctx.fillStyle = '#fff4e0'; ctx.beginPath(); ctx.moveTo(x + e.dx * R2 * .85 - e.dy * R2 * .2, y + e.dy * R2 * .85 + e.dx * R2 * .2); ctx.quadraticCurveTo(x + e.dx * R2 * 1.6, y + e.dy * R2 * 1.6, x + e.dx * R2 * .85 + e.dy * R2 * .2, y + e.dy * R2 * .85 - e.dx * R2 * .2); ctx.fill(); }
  if (e.type === 'summon') { const gy = y - R2 * 1.3 + Math.sin(t * 3) * R2 * .08; glow(ctx, x, gy, R2 * 1.1, '#ffc4f4', .6); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, gy - R2 * .22); ctx.quadraticCurveTo(x + R2 * .05, gy - R2 * .05, x + R2 * .2, gy); ctx.quadraticCurveTo(x + R2 * .05, gy + R2 * .05, x, gy + R2 * .22); ctx.quadraticCurveTo(x - R2 * .05, gy + R2 * .05, x - R2 * .2, gy); ctx.quadraticCurveTo(x - R2 * .05, gy - R2 * .05, x, gy - R2 * .22); ctx.fill(); }
  if (e.type === 'douse') { for (let i = 0; i < 3; i++) { const p = (t * .7 + i / 3) % 1; ctx.fillStyle = rgba('#b8b4c8', .6 * (1 - p)); circ(ctx, x + Math.sin(t * 2 + i) * R2 * .4, y - R2 * (1 + p * 1.2), R2 * (.2 + p * .25)); ctx.fill(); } }
  if (e.shieldMax && e.shield > 0) { const f = e.shield / e.shieldMax; ctx.fillStyle = rgba('#cfe6ff', .25 * f); circ(ctx, x, y, R2 * 1.38); ctx.fill(); ctx.strokeStyle = rgba('#ffffff', .5 + .4 * f); ctx.lineWidth = Math.max(2, R2 * .1); ctx.stroke(); ctx.fillStyle = rgba('#ffffff', .7 * f); ell(ctx, x - R2 * .6, y - R2 * .8, R2 * .3, R2 * .12, -.6); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (e.frozenT > 0) { ctx.fillStyle = 'rgba(214,240,252,.55)'; rr(ctx, x - R2 * 1.2, y - R2 * 1.2, R2 * 2.4, R2 * 2.4, R2 * .55); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.stroke(); hl(ctx, x - R2 * .6, y - R2 * .7, R2 * .35, R2 * .14, .8); }
  else if (e.slowT > 0) { for (let i = 0; i < 3; i++) { const a = t * 2 + i * TAU / 3; ctx.fillStyle = rgba('#dff4fb', .95); circ(ctx, x + Math.cos(a) * R2 * 1.1, y + Math.sin(a) * R2 * .5 + R2 * .3, R2 * .1 + 1); ctx.fill(); } }
  if (e.stunT > 0 && !(e.frozenT > 0)) { for (let i = 0; i < 3; i++) { const a = S.t * 5 + i * TAU / 3, sx = x + Math.cos(a) * R2 * .7, sy = y - R2 * 1.3 + Math.sin(a) * R2 * .2; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); for (let k = 0; k < 5; k++) { const an = k * TAU / 5 - PI / 2, an2 = an + PI / 5; ctx.lineTo(sx + Math.cos(an) * R2 * .17, sy + Math.sin(an) * R2 * .17); ctx.lineTo(sx + Math.cos(an2) * R2 * .07, sy + Math.sin(an2) * R2 * .07); } ctx.fill(); } }
  if (e.poison) { for (let i = 0; i < 3; i++) { const p = (S.t * .8 + i * .33 + e.wob) % 1; ctx.fillStyle = rgba('#c8e68a', .9 * (1 - p)); circ(ctx, x + (i - 1) * .4 * R2, y - R2 * (.4 + p * 1.1), R2 * .14 * (1 - p) + 1); ctx.fill(); } }
  if (e.burn && Q) { for (let i = 0; i < 3; i++) { const p = (S.t * 2 + i * .33 + e.wob) % 1; ctx.fillStyle = rgba(p < .5 ? '#ffd0a0' : '#ff9f86', .9 * (1 - p)); circ(ctx, x + (i - 1) * .35 * R2, y + R2 * (.3 - p * 1.1), R2 * .2 * (1 - p) + 1); ctx.fill(); } }
  if (e.shred > 0) { ctx.strokeStyle = 'rgba(230,240,138,.8)'; ctx.setLineDash([2, 5]); ctx.lineWidth = 2; ctx.lineCap = 'round'; circ(ctx, x, y, R2 * 1.25); ctx.stroke(); ctx.setLineDash([]); }
  if (e.hp < e.max && !d.boss) {
    const w = Math.max(CS * .55, R2 * 2.1), h = Math.max(4, CS * .09), by = y - R2 - h * 3 - (fl ? 0 : 2);
    ctx.fillStyle = 'rgba(255,250,242,.92)'; rr(ctx, x - w / 2 - 2, by - 2, w + 4, h + 4, (h + 4) / 2); ctx.fill();
    const f = Math.max(0, e.hp / e.max); ctx.fillStyle = f > .5 ? '#7fdcc0' : f > .25 ? '#ffd36e' : '#ff8fa3'; rr(ctx, x - w / 2, by, Math.max(h, w * f), h, h / 2); ctx.fill();
    if (e.shieldMax && e.shield > 0) { ctx.fillStyle = '#a6d6f2'; rr(ctx, x - w / 2, by - h * .8 - 2, Math.max(2, w * e.shield / e.shieldMax), h * .6, h * .3); ctx.fill(); }
  }
}

/* ---------- kahraman ---------- */
function drawHero(S, h, sel) {
  const s = CS;
  if (h.dead > 0) {
    const x = X(h.hx), y = Y(h.hy), p = 1 - h.dead / TD.HERO.respawn;
    halo(ctx, x, y - s * .2, s * .8, '#c9f7e8', .9); ctx.strokeStyle = '#4fb89a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - s * .2, s * .3, -PI / 2, -PI / 2 + p * TAU); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = `700 ${Math.round(s * .3)}px Fredoka,Nunito,sans-serif`; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(h.dead), x, y - s * .1);
    return;
  }
  const x = X(h.x), y = Y(h.y), mv = h.moving, bob = mv ? Math.abs(Math.sin(S.t * 12)) * s * .07 : Math.sin(S.t * 2) * s * .015, f = h.face || 1;
  if (sel) { ctx.fillStyle = 'rgba(127,220,192,.14)'; circ(ctx, x, y, TD.HERO.rng * s); ctx.fill(); ctx.strokeStyle = 'rgba(79,184,154,.8)'; ctx.lineWidth = 2.5; ctx.setLineDash([2, 8]); ctx.lineDashOffset = -S.t * 12; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); }
  shadow(ctx, x, y + s * .3, s * .34, s * .11);
  if (mv && Math.random() < .3) S.fx.push({k: 'dust', x: h.x + (Math.random() - .5) * .2, y: h.y + .25, life: .4, max: .4});
  if (h.blocking.length) { ctx.strokeStyle = rgba('#ffd36e', .8); ctx.lineWidth = 2.5; ell(ctx, x, y + s * .28, s * .42, s * .14); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(f, 1);
  if (h.hitT > 0) ctx.globalAlpha = .6;
  const flap = Math.sin(S.t * (mv ? 14 : 3)) * s * (mv ? .05 : .02);
  ctx.fillStyle = soft(ctx, 0, 0, s * .3, '#9a84c8'); ctx.beginPath(); ctx.moveTo(-s * .04, -s * .28); ctx.quadraticCurveTo(-s * .3, -s * .05, -s * .26 - flap, s * .28); ctx.quadraticCurveTo(0, s * .34, s * .2, s * .28); ctx.quadraticCurveTo(s * .22, 0, s * .08, -s * .28); ctx.fill();
  ctx.fillStyle = '#7fdcc0'; ctx.beginPath(); ctx.moveTo(-s * .1, -s * .2); ctx.quadraticCurveTo(-s * .28, -s * .14 + flap, -s * .34, -s * .02 + flap * 2); ctx.quadraticCurveTo(-s * .25, -s * .04 + flap, -s * .2, -s * .1); ctx.quadraticCurveTo(-s * .05, -s * .12, s * .1, -s * .18); ctx.quadraticCurveTo(0, -s * .24, -s * .1, -s * .2); ctx.fill();
  ctx.fillStyle = '#ffd98a'; circ(ctx, 0, s * .06, s * .03); ctx.fill();
  ctx.fillStyle = soft(ctx, s * .02, -s * .36, s * .17, '#b8a2e0'); circ(ctx, s * .02, -s * .38, s * .17); ctx.fill();
  ctx.fillStyle = '#ffe8d8'; ell(ctx, s * .05, -s * .34, s * .11, s * .1); ctx.fill();
  ctx.fillStyle = INK; ell(ctx, s * .03, -s * .35, s * .017, s * .024); ctx.fill(); ell(ctx, s * .1, -s * .35, s * .017, s * .024); ctx.fill();
  ctx.fillStyle = rgba('#ff8fb0', .55); ell(ctx, s * .0, -s * .3, s * .025, s * .014); ctx.fill(); ell(ctx, s * .13, -s * .3, s * .022, s * .014); ctx.fill();
  hl(ctx, -s * .05, -s * .49, s * .06, s * .03, .5);
  const sw = h.swing > 0 ? -h.swing * .7 : 0;
  ctx.save(); ctx.translate(s * .2, -s * .04); ctx.rotate(sw + Math.sin(S.t * 2) * .05);
  ctx.strokeStyle = '#c9a07c'; ctx.lineWidth = s * .05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * .32); ctx.lineTo(0, -s * .38); ctx.stroke();
  ctx.fillStyle = '#8a76b0'; rr(ctx, -s * .02, -s * .4, s * .15, s * .17, s * .06); ctx.fill();
  ctx.fillStyle = '#e9fbf5'; rr(ctx, s * .005, -s * .37, s * .1, s * .11, s * .04); ctx.fill();
  const ff = 1 + Math.sin(S.t * 11) * .1; ctx.fillStyle = '#7fdcc0'; ell(ctx, s * .055, -s * .31, s * .025 * ff, s * .038 * ff); ctx.fill();
  ctx.restore(); ctx.restore(); ctx.globalAlpha = 1;
  glow(ctx, x + f * s * .25, y - bob - s * .35, s * .6, '#8ff0d4', .45);
  const w = s * .64, hh = Math.max(4, s * .085), by = y - s * .8;
  ctx.fillStyle = 'rgba(255,250,242,.94)'; rr(ctx, x - w / 2 - 2, by - 2, w + 4, hh + 4, (hh + 4) / 2); ctx.fill();
  ctx.fillStyle = '#7fdcc0'; rr(ctx, x - w / 2, by, Math.max(hh, w * Math.max(0, h.hp / h.max)), hh, hh / 2); ctx.fill();
  ctx.fillStyle = '#ffd98a'; circ(ctx, x - w / 2 - s * .1, by + hh / 2, s * .13); ctx.fill();
  ctx.fillStyle = INK; ctx.font = `700 ${Math.round(s * .19)}px Fredoka,Nunito,sans-serif`; ctx.textAlign = 'center'; ctx.fillText(h.lv, x - w / 2 - s * .1, by + hh / 2 + s * .065);
  if (mv) { ctx.strokeStyle = 'rgba(79,184,154,.8)'; ctx.lineWidth = 2.5; const p = (S.t * 2) % 1; circ(ctx, X(h.tx), Y(h.ty), s * (.12 + p * .15)); ctx.stroke(); }
}

/* ---------- portallar, fenerler, engeller ---------- */
const clampP = (px, py) => [Math.min(CW - CS * .5, Math.max(CS * .5, px)), Math.min(CH - CS * .6, Math.max(CS * .55, py))];
function portal(S, q) {
  const [px, py] = clampP(X(q.x), Y(q.y)), s = CS;
  halo(ctx, px, py, s * 1.1, '#ffb3c6', .55 + Math.sin(S.t * 3) * .1);
  ctx.fillStyle = lgrad(ctx, 0, py - s * .35, 0, py + s * .35, ['#8a6fb0', '#5a4a80']); ell(ctx, px, py, s * .48, s * .34); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['#ffb3c6', '#d4b8ff', '#ffffff'][i]; ctx.lineWidth = 3 - i * .6; ctx.beginPath(); ctx.ellipse(px, py, s * (.14 + i * .1), s * (.1 + i * .07), 0, S.t * (2.5 - i * .5) + i * 2, S.t * (2.5 - i * .5) + i * 2 + 3.2); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const p = (S.t * .6 + i / 5) % 1, a = i * 1.7 + S.t; ctx.fillStyle = rgba('#ffffff', p); circ(ctx, px + Math.cos(a) * s * .6 * (1 - p), py + Math.sin(a) * s * .45 * (1 - p), 1.8); ctx.fill(); }
}
function lantern(S, q) {
  let [px, py] = clampP(X(q.x), Y(q.y)); py -= CS * .1;
  const s = CS, a = Math.max(.15, S.lives / S.maxLives), f = .9 + Math.sin(S.t * 8) * .06;
  halo(ctx, px, py, s * 1.8 * f, '#c9f7e8', .7 * a);
  shadow(ctx, px, py + s * .55, s * .34, s * .1);
  ctx.fillStyle = soft(ctx, px, py + s * .42, s * .14, '#e8dcf6'); rr(ctx, px - s * .2, py + s * .3, s * .4, s * .25, s * .1); ctx.fill();
  ctx.fillStyle = '#a894cc'; rr(ctx, px - s * .045, py + s * .12, s * .09, s * .2, s * .04); ctx.fill();
  ctx.fillStyle = '#8a76b0'; rr(ctx, px - s * .21, py - s * .3, s * .42, s * .48, s * .14); ctx.fill();
  ctx.fillStyle = lgrad(ctx, 0, py - s * .24, 0, py + s * .12, ['#ffffff', rgba('#c9f7e8', .5 + .5 * a)]); rr(ctx, px - s * .15, py - s * .24, s * .3, s * .36, s * .1); ctx.fill();
  ctx.globalAlpha = .35 + .65 * a; ctx.fillStyle = '#7fdcc0'; ctx.beginPath(); ctx.moveTo(px, py - s * .17 * f); ctx.quadraticCurveTo(px + s * .09, py, px, py + s * .07); ctx.quadraticCurveTo(px - s * .09, py, px, py - s * .17 * f); ctx.fill(); ctx.fillStyle = '#ffffff'; ell(ctx, px, py + s * .01, s * .03 * f, s * .05 * f); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#8a76b0'; ctx.beginPath(); ctx.moveTo(px - s * .27, py - s * .26); ctx.quadraticCurveTo(px, py - s * .56, px + s * .27, py - s * .26); ctx.fill();
  ctx.strokeStyle = '#8a76b0'; ctx.lineWidth = s * .04; circ(ctx, px, py - s * .55, s * .065); ctx.stroke();
}
function drawObstacle(o, S) {
  const x = X(o.x), y = Y(o.y), s = CS, b = TD.BIOMES[S.bi];
  if (o.chest) {
    const bob = Math.sin(S.t * 3 + o.c) * s * .03;
    halo(ctx, x, y, s * .85, '#ffe9a0', .55 + Math.sin(S.t * 4) * .15);
    shadow(ctx, x, y + s * .26, s * .38, s * .1);
    ctx.fillStyle = soft(ctx, x, y + s * .08, s * .16, '#e8b88a'); rr(ctx, x - s * .3, y - s * .08 + bob, s * .6, s * .32, s * .1); ctx.fill();
    ctx.fillStyle = soft(ctx, x, y - s * .18, s * .12, '#f2c99a'); rr(ctx, x - s * .32, y - s * .3 + bob, s * .64, s * .25, s * .12); ctx.fill();
    ctx.fillStyle = '#ffd36e'; rr(ctx, x - s * .32, y - s * .1 + bob, s * .64, s * .055, s * .025); ctx.fill(); rr(ctx, x - s * .07, y - s * .15 + bob, s * .14, s * .15, s * .05); ctx.fill();
    hl(ctx, x - s * .15, y - s * .24 + bob, s * .1, s * .03, .6);
    const gl = (S.t * .7 + o.c * .3) % 2; if (gl < .3) { const k = gl / .3; glow(ctx, x - s * .25 + k * s * .5, y - s * .22 + bob, s * .13, '#ffffff', 1 - Math.abs(k - .5) * 2); }
    return;
  }
  const R2 = TD.rng(o.c * 31 + o.r * 7);
  if (b.deco === 'tree') { if (o.v === 1) lollipop(ctx, x, y + s * .15, s * .38, R2); else if (o.v === 2) bush(ctx, x, y + s * .05, s * .55, '#8fd19a'); else softRock(ctx, x, y, s * .72, '#c8c0cc', '#a8d6a0'); }
  else if (b.deco === 'cactus') { if (o.v === 1) cactusSoft(ctx, x, y + s * .15, s * .36); else softRock(ctx, x, y, s * .72, '#e8bc94'); }
  else if (b.deco === 'pine') { if (o.v === 1) pineSoft(ctx, x, y + s * .12, s * .38); else if (o.v === 2) crystalSoft(ctx, x, y + s * .2, s * .42, '#bfe6f5', R2); else softRock(ctx, x, y, s * .72, '#c4d2dc', '#ffffff'); }
  else if (b.deco === 'lava') softRock(ctx, x, y, s * .72, '#a88c96');
  else { if (o.v === 1) { const sv = glowPts.length; shroomSoft(ctx, x, y + s * .22, s * .48, R2); glowPts.length = sv; } else crystalSoft(ctx, x, y + s * .2, s * .42, '#d9c8ff', R2); }
}

/* ---------- hava ---------- */
function weatherStep(S, dt) {
  const k = TD.BIOMES[S.bi].weather, n = k === 'sand' ? 30 : 32;
  while (weather.length < n) weather.push({x: Math.random() * CW, y: Math.random() * CH, v: Math.random(), p: Math.random() * TAU});
  for (const w of weather) {
    if (k === 'leaf') { w.x += (10 + w.v * 12) * dt; w.y += (14 + w.v * 10) * dt; w.p += dt * 2.5; }
    else if (k === 'sand') { w.x += (70 + w.v * 60) * dt; w.y += Math.sin(w.p += dt * 2) * 8 * dt; }
    else if (k === 'snow') { w.x += Math.sin(w.p += dt) * 10 * dt; w.y += (16 + w.v * 18) * dt; }
    else if (k === 'ember') { w.x += Math.sin(w.p += dt * 1.5) * 10 * dt; w.y -= (14 + w.v * 18) * dt; }
    else { w.x += Math.sin(w.p += dt * .7) * 8 * dt; w.y -= (5 + w.v * 7) * dt; }
    if (w.x > CW + 10) w.x = -10; if (w.y > CH + 10) w.y = -10; if (w.y < -10) w.y = CH + 10; if (w.x < -10) w.x = CW + 10;
  }
}
function weatherDraw(S) {
  const k = TD.BIOMES[S.bi].weather;
  for (const w of weather) {
    if (k === 'leaf') { ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.p); ctx.scale(1, .4 + .6 * Math.abs(Math.cos(w.p * 1.5))); ctx.fillStyle = w.v > .66 ? '#ffc4d8' : w.v > .33 ? '#b8e6a8' : '#ffe0a0'; ell(ctx, 0, 0, 5, 3); ctx.fill(); ctx.restore(); }
    else if (k === 'sand') { ctx.strokeStyle = rgba('#ffffff', .25 + w.v * .25); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x - 10 - w.v * 16, w.y); ctx.stroke(); }
    else if (k === 'snow') { ctx.fillStyle = rgba('#ffffff', .7 + w.v * .3); circ(ctx, w.x, w.y, 1.5 + w.v * 2.5); ctx.fill(); }
    else if (k === 'ember') { ctx.fillStyle = rgba(w.v > .5 ? '#ffd0b8' : '#fff0d8', .5 + .4 * Math.sin(w.p * 3) ** 2); circ(ctx, w.x, w.y, 1.5 + w.v * 2); ctx.fill(); }
    else { ctx.fillStyle = rgba(w.v > .5 ? '#d8fff0' : '#ffe0f4', .5 + .4 * Math.sin(w.p * 4) ** 2); circ(ctx, w.x, w.y, 1.5 + w.v * 2.5); ctx.fill(); }
  }
}

/* ---------- ışık (yalnızca alacakaranlık dünyaları) ---------- */
function lightPass(S, Q) {
  const dk = DARK[S.bi]; if (!dk || !lctx) return;
  const l = lctx, LSp = lightSprite(), b = TD.BIOMES[S.bi], [r, g, bb] = hex2(b.shadow);
  l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, CW, CH);
  l.fillStyle = `rgba(${r},${g},${bb},${dk})`; l.fillRect(0, 0, CW, CH);
  l.globalCompositeOperation = 'destination-out';
  const L = (x, y, rad, a) => { l.globalAlpha = Math.max(0, Math.min(1, a)); l.drawImage(LSp, x - rad, y - rad, rad * 2, rad * 2); };
  const s = CS;
  for (const p of S.paths) { const q = p.pts[p.pts.length - 1], [px, py] = clampP(X(q.x), Y(q.y)); L(px, py, s * 2.6, .9); }
  for (const t of S.towers) L(X(t.x), Y(t.y) - s * .2, s * 1.3, .8);
  if (S.hero && S.hero.dead <= 0) L(X(S.hero.x), Y(S.hero.y) - s * .3, s * 2, .9);
  for (const z of S.zones) if (z.k === 'fire') L(X(z.x), Y(z.y), z.r * s * 2, .9 * Math.min(1, z.t / z.max * 2));
  for (const f of S.fx) { if (f.k === 'flash') L(X(f.x), Y(f.y), f.r * s * 2.5, f.life / f.max); else if (f.k === 'meteor') { const u = 1 - f.life / f.max; L(X(f.x + (1 - u) * 2.2), Y(f.y - (1 - u) * 6), s * 2, 1); } }
  if (Q) for (const p of glowPts) L(p.x, p.y, p.r * 1.1, (p.dim || .8) * (.8 + .2 * Math.sin(S.t * 2 + p.p)));
  l.globalAlpha = 1; l.globalCompositeOperation = 'source-over';
  ctx.drawImage(LIGHT, 0, 0, CW, CH);
}
function ambient(S) {
  const tt = S.t, b = TD.BIOMES[S.bi];
  for (const p of glowPts) glow(ctx, p.x, p.y, p.r * .45, p.col, (p.dim || 1) * (.15 + .08 * Math.sin(tt * 2 + p.p)));
  if (b.deco === 'tree' || b.deco === 'cactus' || b.deco === 'pine') {
    ctx.fillStyle = rgba(b.shadow, .06);
    for (let i = 0; i < 3; i++) { const x = ((tt * 5 + i * 300) % (CW + 400)) - 200, y = (i * 233 + Math.sin(tt * .1 + i) * 40) % CH; ell(ctx, x, y, CS * (3 + i % 2 * 1.5), CS * 1.8); ctx.fill(); }
  }
  if (sparkPts.length) for (const p of sparkPts) { const k = Math.sin(tt * 2.5 + p.p); if (k > .85) { const a = (k - .85) / .15, rad = 2 + a * 3; ctx.strokeStyle = rgba('#ffffff', a); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x - rad, p.y); ctx.lineTo(p.x + rad, p.y); ctx.moveTo(p.x, p.y - rad); ctx.lineTo(p.x, p.y + rad); ctx.stroke(); } }
}

/* ---------- ana çizim ---------- */
let Q = 1, qAcc = 0, qN = 0;
R.quality = () => Q;
R.draw = function (S, ui, dt) {
  if (!CW) return;
  if (dt > 0 && dt < .2) { qAcc += dt; qN++; if (qN >= 90) { const avg = qAcc / qN; if (Q && avg > 1 / 40) Q = 0; else if (!Q && avg < 1 / 57) Q = 1; qAcc = 0; qN = 0; } }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, CW, CH);
  if (S.shake > 0 && ui.shake) ctx.translate((Math.random() - .5) * 8 * S.shake, (Math.random() - .5) * 8 * S.shake);
  if (BG) ctx.drawImage(BG, 0, 0, CW, CH);
  waterAnim(S);
  for (const z of S.zones) {
    const a = Math.min(1, z.t / z.max * 2), x = X(z.x), y = Y(z.y), r = z.r * CS;
    if (z.k === 'fire') {
      halo(ctx, x, y, r * 1.5, '#ffc4a8', .7 * a);
      for (let i = 0; i < 5; i++) { const fx = x + Math.sin(i * 7.1) * r * .55, fy = y + Math.cos(i * 3.3) * r * .4, h = CS * (.26 + .1 * Math.sin(S.t * 8 + i * 2)) * a, w = CS * .1 * a; ctx.fillStyle = rgba('#ff9f86', .9 * a); ctx.beginPath(); ctx.moveTo(fx - w, fy); ctx.quadraticCurveTo(fx - w, fy - h * .6, fx + Math.sin(S.t * 6 + i) * w * .4, fy - h); ctx.quadraticCurveTo(fx + w, fy - h * .6, fx + w, fy); ctx.quadraticCurveTo(fx, fy + w * .6, fx - w, fy); ctx.fill(); ctx.fillStyle = rgba('#fff0d0', .95 * a); ell(ctx, fx, fy - h * .25, w * .45, h * .25); ctx.fill(); }
    } else {
      ctx.fillStyle = rgba('#dff4fb', .45 * a); circ(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = rgba('#ffffff', .9 * a); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = rgba('#ffffff', .7 * a); ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + .3; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * .2, y + Math.sin(an) * r * .2); ctx.lineTo(x + Math.cos(an) * r * .8, y + Math.sin(an) * r * .8); ctx.stroke(); }
    }
  }
  for (const p of S.paths) portal(S, p.pts[0]);
  const ends = new Set();
  for (const p of S.paths) { const q = p.pts[p.pts.length - 1], k = q.x + ',' + q.y; if (!ends.has(k)) { ends.add(k); lantern(S, q); } }
  const sel = ui.sel;
  const ring = (x, y, r) => { ctx.fillStyle = 'rgba(127,220,192,.16)'; circ(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = 'rgba(79,184,154,.85)'; ctx.lineWidth = 2.5; ctx.setLineDash([2, 8]); ctx.lineDashOffset = -S.t * 10; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); };
  if (sel && sel.cell) {
    const pv = ui.preview;
    const hill = S.hill && S.hill.has(sel.cell.c + ',' + sel.cell.r);
    if (pv) ring(X(sel.cell.c + .5), Y(sel.cell.r + .5), TD.TOWERS[pv].lv[0].rng * CS * (hill ? 1.15 : 1));
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.strokeStyle = '#4fb89a'; ctx.lineWidth = 2.5; rr(ctx, X(sel.cell.c) + 3, Y(sel.cell.r) + 3, CS - 6, CS - 6, 10); ctx.fill(); ctx.stroke();
    if (pv) { ctx.globalAlpha = .75; drawTowerAt(ctx, pv, 0, null, X(sel.cell.c + .5), Y(sel.cell.r + .5), CS, {t: S.t}, S.bi); ctx.globalAlpha = 1; }
  }
  if (sel && sel.tower) {
    const t = sel.tower, st = ui.previewBr != null ? TD.TOWERS[t.type].br[ui.previewBr] : TD.stats(t);
    ring(X(t.x), Y(t.y), st.rng * CS * (t.hill ? 1.15 : 1));
    if (TD.kindOf(t) === 'support') for (const o of S.towers) if (o !== t && (o.x - t.x) ** 2 + (o.y - t.y) ** 2 <= st.rng * st.rng + .01) { ctx.strokeStyle = '#4fb89a'; ctx.lineWidth = 2.5; rr(ctx, X(o.c) + 3, Y(o.r) + 3, CS - 6, CS - 6, 10); ctx.stroke(); }
  }
  if (ui.hint && !(sel && sel.cell)) { const k = .5 + .5 * Math.sin(performance.now() / 180); ctx.fillStyle = rgba('#ffffff', .3 + .25 * k); ctx.strokeStyle = rgba('#4fb89a', .6 + .4 * k); ctx.lineWidth = 3; rr(ctx, X(ui.hint.c) + 2 - k * 3, Y(ui.hint.r) + 2 - k * 3, CS - 4 + k * 6, CS - 4 + k * 6, 12); ctx.fill(); ctx.stroke(); }
  if (sel && sel.obstacle) { const o = sel.obstacle; ctx.strokeStyle = '#e8a93a'; ctx.lineWidth = 2.5; rr(ctx, X(o.c) + 3, Y(o.r) + 3, CS - 6, CS - 6, 10); ctx.stroke(); }
  const items = [];
  for (const o of S.obstacles) items.push([o.y, 0, o]);
  for (const t of S.towers) items.push([t.y, 1, t]);
  for (const e of S.enemies) if (!e.d.fly) items.push([e.y, 2, e]);
  if (S.hero) items.push([S.hero.dead > 0 ? S.hero.hy : S.hero.y, 3, S.hero]);
  items.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of items) {
    if (k === 0) drawObstacle(o, S);
    else if (k === 1) {
      const t = o, bt = t.buildT > 0 ? Math.max(0, 1 - t.buildT / .45) : 1;
      if (bt < 1) { const sq = Math.sin(bt * PI) * .25; ctx.save(); ctx.translate(X(t.x), Y(t.y) + CS * .3); ctx.scale(1 + sq * .5, (.2 + .8 * bt) * (1 + sq)); ctx.translate(-X(t.x), -Y(t.y) - CS * .3); drawTower(S, t, Q); ctx.restore(); if (Math.random() < .5) S.fx.push({k: 'dust', x: t.x + (Math.random() - .5) * .7, y: t.y + .3, life: .5, max: .5}); }
      else drawTower(S, t, Q);
      if (t.disabled > 0) { ctx.fillStyle = t.iced > 0 ? 'rgba(214,240,252,.65)' : 'rgba(150,140,170,.5)'; rr(ctx, X(t.c) + 3, Y(t.r) + 3, CS - 6, CS - 6, 12); ctx.fill(); if (t.iced > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = INK; ctx.font = `700 ${Math.round(CS * .26)}px Fredoka,sans-serif`; ctx.textAlign = 'center'; ctx.fillText('z z', X(t.x), Y(t.y) - CS * .1 - Math.sin(S.t * 3) * 2); } }
      if (t.mem && TD.bestMem) { const bm = TD.bestMem(t); if (bm.tier > 0) { const bx = X(t.c) + CS * .17, by = Y(t.r) + CS * .2, br = CS * .12; if (bm.tier >= 3) { ctx.fillStyle = '#ffd36e'; circ(ctx, bx, by, br + 2.5); ctx.fill(); } ctx.fillStyle = FAMC[bm.fam]; circ(ctx, bx, by, br); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = `700 ${Math.round(CS * .17)}px Fredoka,Nunito,sans-serif`; ctx.textAlign = 'center'; ctx.fillText(bm.tier, bx, by + CS * .06); } }
      if (t.buff > 1 && TD.kindOf(t) !== 'support') { ctx.fillStyle = '#7fdcc0'; circ(ctx, X(t.c) + CS * .84, Y(t.r) + CS * .18, CS * .07); ctx.fill(); ctx.fillStyle = '#ffffff'; circ(ctx, X(t.c) + CS * .83, Y(t.r) + CS * .17, CS * .025); ctx.fill(); }
    } else if (k === 2) drawEnemy(S, o, Q);
    else drawHero(S, o, sel && sel.hero);
  }
  for (const t of S.towers) if (t.beams && t.beams.length) for (const b of t.beams) {
    const e = b.e, x1 = X(t.x), y1 = Y(t.y) - CS * .32, x2 = X(e.x), y2 = Y(e.y) - (e.d.fly ? CS * .42 : 0), w = (b.ramp || 1) * CS * .05, col = t.br === 1 ? '#ffb39a' : t.br === 0 ? '#e8e0ff' : '#ffe9a0';
    ctx.lineCap = 'round'; ctx.strokeStyle = rgba(col, .45); ctx.lineWidth = w * 3.2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = w * 1.1; ctx.stroke();
    halo(ctx, x2, y2, w * 4 + Math.sin(S.t * 30) * w, col, .9); ctx.fillStyle = '#ffffff'; circ(ctx, x2, y2, w * .9); ctx.fill();
  }
  for (const e of S.enemies) if (e.d.fly) drawEnemy(S, e, Q);
  for (const s of S.shots) {
    if (s.k === 'shell') {
      if (s.t < 0) continue;
      const pos = u => { const x = s.sx + (s.tx - s.sx) * u, y = s.sy + (s.ty - s.sy) * u; return [X(x), Y(y), Math.sin(u * PI) * CS * 1.7]; };
      const u = s.t / s.T, [gx, gy, h] = pos(u);
      shadow(ctx, gx, gy, CS * .14, CS * .06, .8);
      for (let i = 1; i <= 4; i++) { const [tx, ty, th] = pos(Math.max(0, u - i * .04)); ctx.fillStyle = rgba('#ffffff', .55 * (1 - i / 5)); circ(ctx, tx, ty - th, CS * (.05 + i * .02)); ctx.fill(); }
      ctx.fillStyle = soft(ctx, gx, gy - h, CS * .12, '#8a76b0'); circ(ctx, gx, gy - h, CS * .12); ctx.fill(); hl(ctx, gx - CS * .04, gy - h - CS * .05, CS * .04, CS * .025, .7);
      continue;
    }
    if (!s._tr) s._tr = []; s._tr.push(X(s.x), Y(s.y)); if (s._tr.length > 12) s._tr.splice(0, 2);
    const tr = s._tr, tc = s.k === 'arrow' ? '#ffffff' : s.k === 'bolt' ? (s.crit ? '#ff8fa3' : '#e6ffb8') : s.k === 'shard' ? '#dff4fb' : s.k === 'glob' ? '#d8f0a0' : '#c9f7e8';
    if (tr.length >= 4) { ctx.lineCap = 'round'; for (let i = 2; i < tr.length; i += 2) { ctx.strokeStyle = rgba(tc, (i / tr.length) * .8); ctx.lineWidth = CS * .07 * (i / tr.length) + 1; ctx.beginPath(); ctx.moveTo(tr[i - 2], tr[i - 1]); ctx.lineTo(tr[i], tr[i + 1]); ctx.stroke(); } }
    ctx.save(); ctx.translate(X(s.x), Y(s.y)); ctx.rotate(s.a || 0);
    if (s.k === 'arrow') { ctx.fillStyle = '#c99a72'; rr(ctx, -CS * .16, -CS * .022, CS * .26, CS * .044, CS * .022); ctx.fill(); ctx.fillStyle = '#8fd6a0'; ell(ctx, -CS * .17, 0, CS * .05, CS * .035); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(CS * .15, 0); ctx.quadraticCurveTo(CS * .08, -CS * .06, CS * .07, 0); ctx.quadraticCurveTo(CS * .08, CS * .06, CS * .15, 0); ctx.fill(); }
    else if (s.k === 'bolt') { ctx.fillStyle = s.crit ? '#ff8fa3' : '#e6ffb8'; rr(ctx, -CS * .14, -CS * .03, CS * .26, CS * .06, CS * .03); ctx.fill(); }
    else if (s.k === 'shard') { ctx.fillStyle = '#ffffff'; ell(ctx, 0, 0, CS * .12, CS * .06); ctx.fill(); ctx.fillStyle = '#bfe6f5'; ell(ctx, CS * .02, CS * .01, CS * .07, CS * .03); ctx.fill(); }
    else if (s.k === 'glob') { ctx.fillStyle = soft(ctx, 0, 0, CS * .09, '#c8e68a'); ell(ctx, 0, 0, CS * .1, CS * .08); ctx.fill(); hl(ctx, -CS * .03, -CS * .03, CS * .03, CS * .02, .8); }
    else if (s.k === 'orb') { halo(ctx, 0, 0, CS * .28, '#c9f7e8', .9); ctx.fillStyle = '#ffffff'; circ(ctx, 0, 0, CS * .06); ctx.fill(); }
    ctx.restore();
  }
  for (const f of S.fx) {
    const a = Math.max(0, f.life / f.max);
    if (f.k === 'p') { ctx.globalAlpha = a; ctx.fillStyle = shade(f.col, .25); circ(ctx, X(f.x), Y(f.y), CS * f.sz * (.6 + a * .6)); ctx.fill(); ctx.globalAlpha = 1; }
    else if (f.k === 'dust') { ctx.fillStyle = rgba('#ffffff', .55 * a); circ(ctx, X(f.x), Y(f.y) - (1 - a) * CS * .2, CS * (.07 + (1 - a) * .1)); ctx.fill(); }
    else if (f.k === 'ring') { const rad = f.r * CS * (1 - a * .7); ctx.strokeStyle = rgba(shade(f.col, .3), a * .9); ctx.lineWidth = (f.w || 3) * (.6 + a); circ(ctx, X(f.x), Y(f.y), rad); ctx.stroke(); }
    else if (f.k === 'flash') { halo(ctx, X(f.x), Y(f.y), f.r * CS * 1.5, '#ffe9c8', a); for (let i = 0; i < 6; i++) { const an = i * 1.047 + f.x, dd = (1 - a) * f.r * CS; ctx.fillStyle = rgba('#ffffff', .8 * a); circ(ctx, X(f.x) + Math.cos(an) * dd, Y(f.y) + Math.sin(an) * dd * .7 - (1 - a) * CS * .25, CS * f.r * .3 * (1.1 - a * .4)); ctx.fill(); } }
    else if (f.k === 'puff') { const u = 1 - a, x = X(f.x), y = Y(f.y); ctx.fillStyle = rgba(shade(f.col, .35), .75 * a); for (let i = 0; i < 6; i++) { const an = i * 1.047; circ(ctx, x + Math.cos(an) * CS * f.r * (.5 + u * 1.4), y + Math.sin(an) * CS * f.r * (.5 + u * 1.4) * .6, CS * f.r * .45 * a); ctx.fill(); }
      const sy = y - u * CS * .9, hs = CS * .12; ctx.fillStyle = rgba('#ffffff', .9 * a); ctx.beginPath(); ctx.moveTo(x, sy + hs * .9); ctx.bezierCurveTo(x - hs * 1.4, sy - hs * .1, x - hs * .5, sy - hs * 1.2, x, sy - hs * .35); ctx.bezierCurveTo(x + hs * .5, sy - hs * 1.2, x + hs * 1.4, sy - hs * .1, x, sy + hs * .9); ctx.fill(); }
    else if (f.k === 'coin') { const u = 1 - a, x = X(f.x) + u * CS * .2, y = Y(f.y) - Math.sin(u * PI) * CS * .7 - u * CS * .3, w = CS * .11 * Math.abs(Math.cos(u * 12)) + 1; ctx.fillStyle = '#e8a93a'; ell(ctx, x, y + 1.5, w, CS * .11); ctx.fill(); ctx.fillStyle = '#ffd36e'; ell(ctx, x, y, w, CS * .11); ctx.fill(); ctx.fillStyle = rgba('#ffffff', .7); ell(ctx, x - w * .3, y - CS * .04, w * .3, CS * .03); ctx.fill(); }
    else if (f.k === 'cloud') { const x = X(f.x), y = Y(f.y); for (let i = 0; i < 5; i++) { ctx.fillStyle = rgba(i % 2 ? '#d8f0a0' : '#c8e68a', .55 * a); circ(ctx, x + Math.cos(i * 1.3) * CS * f.r * .5, y + Math.sin(i * 1.3) * CS * f.r * .3, CS * f.r * .42 * (1.4 - a * .4)); ctx.fill(); } for (let i = 0; i < 3; i++) { const bp = (S.t * 1.5 + i * .3) % 1; ctx.strokeStyle = rgba('#ffffff', .8 * a * (1 - bp)); ctx.lineWidth = 1.5; circ(ctx, x + Math.cos(i * 2.1) * CS * f.r * .45, y + Math.sin(i * 2.1) * CS * f.r * .3 - bp * CS * .2, CS * .05 * (1 + bp)); ctx.stroke(); } }
    else if (f.k === 'beamfx') { ctx.strokeStyle = rgba('#dff4fb', a * .7); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(f.x1), Y(f.y1)); ctx.lineTo(X(f.x2), Y(f.y2)); ctx.stroke(); ctx.strokeStyle = rgba('#ffffff', a); ctx.lineWidth = 3; ctx.stroke(); halo(ctx, X(f.x2), Y(f.y2), CS * .8, '#bfe6f5', a); }
    else if (f.k === 'bolt') {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = []; f.pts.forEach((p, i) => { if (!i) { pts.push([X(p.x), Y(p.y)]); return; } const q = f.pts[i - 1]; for (let k = 1; k <= 4; k++) { const u = k / 4, j = k < 4 ? (Math.random() - .5) * CS * .26 : 0; pts.push([X(q.x + (p.x - q.x) * u) + j, Y(q.y + (p.y - q.y) * u) + j]); } });
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = rgba(f.col === '#fff3a0' ? '#ffe9a0' : '#d4c4ff', .55 * a); ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = rgba('#ffffff', a); ctx.lineWidth = 3.5; ctx.stroke();
      for (const p of f.pts.slice(1)) { ctx.fillStyle = rgba('#ffffff', a); circ(ctx, X(p.x), Y(p.y), CS * .1 * a + 1); ctx.fill(); }
    } else if (f.k === 'meteor') {
      const u = 1 - a, mx = X(f.x + (1 - u) * 2.2), my = Y(f.y - (1 - u) * 6), tx = X(f.x), ty = Y(f.y);
      shadow(ctx, tx, ty, CS * 1.4 * (.3 + u * .7), CS * .7 * (.3 + u * .7), .9);
      ctx.strokeStyle = 'rgba(255,143,163,.8)'; ctx.lineWidth = 2.5; ctx.setLineDash([2, 8]); ctx.lineCap = 'round'; ctx.lineDashOffset = S.t * 20; circ(ctx, tx, ty, CS * 1.5); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 5; i >= 1; i--) { ctx.fillStyle = rgba(i > 3 ? '#ffd0b8' : '#ffe9c8', .5 * (1 - i / 6)); circ(ctx, mx + CS * .22 * i, my - CS * .6 * i, CS * (.26 - i * .03)); ctx.fill(); }
      halo(ctx, mx, my, CS * .9, '#ffc4a8', 1); ctx.fillStyle = soft(ctx, mx, my, CS * .26, '#ff9f86'); circ(ctx, mx, my, CS * .26); ctx.fill(); hl(ctx, mx - CS * .08, my - CS * .1, CS * .08, CS * .05, .8);
    }
  }
  const hiFx = Q === 1;
  if (ui.weather && hiFx) ambient(S);
  lightPass(S, Q);
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const x of S.texts) {
    const big = x.s.length > 4, sz = Math.round(CS * (big ? .32 : .3)), pop = x.life > x.max - .12 ? 1 + (x.life - x.max + .12) * 3 : 1;
    ctx.font = `700 ${Math.round(sz * pop)}px Fredoka,Nunito,sans-serif`; ctx.globalAlpha = Math.min(1, x.life * 2.5);
    const col = x.col === '#ffd25e' ? '#ffd36e' : x.col === '#fff' ? '#ffffff' : x.col === '#3ff0c8' ? '#7fdcc0' : x.col === '#ff5c7a' ? '#ff8fa3' : x.col;
    ctx.strokeStyle = rgba(INK, .85); ctx.lineWidth = 4; ctx.strokeText(x.s, X(x.x), Y(x.y)); ctx.fillStyle = col; ctx.fillText(x.s, X(x.x), Y(x.y)); ctx.globalAlpha = 1;
  }
  if (ui.weather && hiFx) { weatherStep(S, dt); weatherDraw(S); }
  if (VIG) ctx.drawImage(VIG, 0, 0, CW, CH);
  if (S.lives < S.maxLives * .3 && !S.over) { const k = .5 + .5 * Math.sin(S.t * 4); const gr = ctx.createRadialGradient(CW / 2, CH / 2, Math.min(CW, CH) * .4, CW / 2, CH / 2, Math.max(CW, CH) * .75); gr.addColorStop(0, 'rgba(255,143,163,0)'); gr.addColorStop(1, `rgba(255,143,163,${.25 + .2 * k})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, CW, CH); }
  if (ui.aim) { ctx.fillStyle = ui.aim === 'meteor' ? 'rgba(255,164,142,.12)' : 'rgba(166,214,242,.16)'; ctx.fillRect(0, 0, CW, CH); }
};
})(TD);
