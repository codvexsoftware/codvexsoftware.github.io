/* Son Fener — oyun simülasyonu (DOM kullanmaz, Node'da da çalışır)
   v5: Hafıza Savaşı — kuleler öldürdüklerinden öğrenir, Gölge en çok kullanılan elemente uyum sağlar. */
(function (TD) {
const COLS = TD.COLS, ROWS = TD.ROWS;
const rng = TD.rng;
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

function mkPath(wp) {
  /* köşeleri yumuşat: her dönüşü 0.5 hücre yarıçaplı eğriyle değiştir */
  const raw = wp.map(([c, r]) => ({x: c + .5, y: r + .5})), pts = [raw[0]], rad = .5;
  for (let i = 1; i < raw.length - 1; i++) {
    const a = raw[i - 1], b = raw[i], c = raw[i + 1];
    const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
    const ux = (b.x - a.x) / l1, uy = (b.y - a.y) / l1, vx = (c.x - b.x) / l2, vy = (c.y - b.y) / l2;
    if (Math.abs(ux * vx + uy * vy) > .99) { pts.push(b); continue; }
    const r = Math.min(rad, l1 / 2, l2 / 2), p0 = {x: b.x - ux * r, y: b.y - uy * r}, p2 = {x: b.x + vx * r, y: b.y + vy * r};
    for (let k = 0; k <= 6; k++) { const t = k / 6, it = 1 - t; pts.push({x: it * it * p0.x + 2 * it * t * b.x + t * t * p2.x, y: it * it * p0.y + 2 * it * t * b.y + t * t * p2.y}); }
  }
  pts.push(raw[raw.length - 1]);
  const segs = []; let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y); if (len < 1e-6) continue;
    segs.push({ax: a.x, ay: a.y, dx: (b.x - a.x) / len, dy: (b.y - a.y) / len, len, at: tot});
    tot += len;
  }
  return {pts, segs, len: tot};
}
function pointAt(p, dist) {
  dist = Math.max(0, Math.min(p.len - .001, dist));
  for (let i = 0; i < p.segs.length; i++) { const s = p.segs[i]; if (dist <= s.at + s.len) { const u = dist - s.at; return {x: s.ax + s.dx * u, y: s.ay + s.dy * u, seg: i, sd: u}; } }
  const s = p.segs[p.segs.length - 1]; return {x: s.ax + s.dx * s.len, y: s.ay + s.dy * s.len, seg: p.segs.length - 1, sd: s.len};
}
TD.pointAt = pointAt;
function cellsOf(raw) {
  const set = new Set();
  raw.forEach(wp => { for (let i = 0; i < wp.length - 1; i++) { let [c, r] = wp[i]; const [c2, r2] = wp[i + 1], dc = Math.sign(c2 - c), dr = Math.sign(r2 - r); for (let g = 0; g < 40; g++) { set.add(c + ',' + r); if (c === c2 && r === r2) break; c += dc; r += dr; } } });
  return set;
}

/* ---------- ekonomi ve kural yardımcıları ---------- */
const upR = (S, k) => S.up[k] || 0;
const has = (S, m) => S.mods.includes(m);
TD.price = (S, base) => Math.round(base * (1 - .03 * upR(S, 'cost')));
TD.refund = (S, t) => Math.floor(t.spent * (.7 + .05 * upR(S, 'sell')));
TD.stats = t => { const D = TD.TOWERS[t.type]; return t.br != null ? D.br[t.br] : D.lv[t.lv]; };
TD.kindOf = t => TD.stats(t).kind || TD.TOWERS[t.type].kind;
TD.spellCd = (S, k) => TD.SPELLS[k].cd * (1 - .08 * upR(S, 'spell'));
TD.rangeOf = (S, t) => TD.stats(t).rng * (has(S, 'fog') ? .9 : 1) * (t.hill ? 1.15 : 1);
TD.allowed = (S, type) => S.L >= TD.TOWERS[type].unlock && (!S.arsenal || S.arsenal.includes(type));
TD.worldOf = L => Math.floor((L - 1) / TD.PER_WORLD);

/* ---------- hafıza yardımcıları ---------- */
TD.tierOf = (t, fam) => { const m = t.mem ? t.mem[fam] || 0 : 0; let k = 0; for (let i = 1; i < TD.MEM_TIERS.length; i++) if (m >= TD.MEM_TIERS[i]) k = i; return k; };
TD.bestMem = t => { let bf = null, bt = 0; for (const f of TD.FAM_ORDER) { const k = TD.tierOf(t, f); if (k > bt || (k === bt && bf && (t.mem[f] || 0) > (t.mem[bf] || 0))) { bt = k; bf = f; } } return {fam: bf, tier: bt}; };
const memRate = S => (1 + .12 * upR(S, 'mem')) * (has(S, 'amnesia') ? .5 : 1);
TD.adaptResist = (S, el) => S.adaptOn ? S.adapt[el] * (TD.ADAPT.perLevel - .01 * upR(S, 'fog')) : 0;
TD.blindSpot = (S, el) => S.adaptOn && S.adapt[el] === 0 && TD.ELEM_ORDER.some(x => S.adapt[x] >= 2);

/* ---------- dalga üretimi ---------- */
TD.hpMul = (L, w, hard) => (1 + (L - 1) * .08 + Math.pow((L - 1) / 99, 2) * 5.5) * (1 + w * .08) * (.8 + .05 * Math.min(w, 4)) * (hard ? 1.3 : 1);
TD.waveCount = L => 8 + Math.floor(L / 10) + (L % 10 === 0 ? 1 : 0);
TD.genWaves = function (L, hard) {
  const lv = TD.LEVELS[L - 1], r = rng(L * 977 + 13), n = TD.waveCount(L), np = lv.paths.length, mods = lv.mods;
  const pool = Object.keys(TD.ENEMIES).filter(k => TD.ENEMIES[k].from <= L && !TD.ENEMIES[k].boss && !TD.ENEMIES[k].minion);
  const fresh = pool.filter(k => TD.ENEMIES[k].from === L || TD.ENEMIES[k].from === L - 1);
  const plen = lv.paths.map(wp => { let t = 0; for (let i = 0; i < wp.length - 1; i++) t += Math.abs(wp[i + 1][0] - wp[i][0]) + Math.abs(wp[i + 1][1] - wp[i][1]); return t; });
  const longest = Math.max(...plen), okPaths = plen.map((l, i) => l >= longest * .75 ? i : -1).filter(i => i >= 0);
  const waves = [];
  for (let w = 0; w < n; w++) {
    let B = (6 + L * .34) * (1 + w * .32) * (hard ? 1.15 : 1) * (1 - .12 * (np - 1));
    const groups = []; let delay = 0;
    const ng = w < 2 ? (w === 1 && fresh.length ? 2 : 1) : 1 + Math.floor(r() * Math.min(3, 1 + w / 3));
    for (let g = 0; g < ng; g++) {
      let type;
      if (w === 0) type = 'crawl';
      else if (w === 1 && g === 1 && fresh.length) type = fresh[fresh.length - 1];
      else if (w === 1) type = pool.includes('runner') ? 'runner' : 'crawl';
      else {
        const wts = pool.map(k => { const d = TD.ENEMIES[k]; let x = 1 + d.from / 12 + (fresh.includes(k) ? 3 : 0); if (mods.includes('wings') && d.fam === 'wing') x *= 5; if (mods.includes('iron') && d.fam === 'armor') x *= 4; return x; });
        let x = r() * wts.reduce((a, b) => a + b, 0), i = 0;
        while (x > wts[i]) { x -= wts[i]; i++; }
        type = pool[Math.min(i, pool.length - 1)];
      }
      const d = TD.ENEMIES[type];
      let cnt = Math.max(1, Math.round(B / (ng - g) / d.pts));
      const cap = d.heal || d.summon ? 4 + Math.floor(L / 12) : d.douse ? 5 + Math.floor(L / 12) : d.split ? 8 + Math.floor(L / 8) : d.shield || d.stealth ? 8 + Math.floor(L / 6) : 999;
      cnt = Math.min(cnt, cap);
      B -= cnt * d.pts;
      if (g === ng - 1 && B > 3) { const ft = pool.includes('runner') && r() < .5 ? 'runner' : 'crawl'; groups.push({type: ft, count: Math.round(B / TD.ENEMIES[ft].pts), iv: Math.max(.36, .9 - L * .005) * .8, path: np > 1 ? -1 : 0, delay: delay + 2}); B = 0; }
      const iv = Math.max(.36, .9 - L * .005) * (d.pts >= 3 ? 1.7 : d.pts < 1 ? .7 : 1);
      groups.push({type, count: cnt, iv, path: np > 1 ? (r() < .7 ? -1 : okPaths[Math.floor(r() * okPaths.length)]) : 0, delay});
      delay += cnt * iv * .55 + 1.2;
    }
    waves.push(groups);
  }
  if (L % 10 === 0) waves[n - 1].push({type: TD.BOSS_OF[TD.worldOf(L)], count: 1, iv: 1, path: 0, delay: 5, mid: L % 20 === 10});
  return waves;
};

/* ---------- yeni oyun ---------- */
TD.newGame = function (L, o) {
  o = o || {};
  const lv = TD.LEVELS[L - 1], up = o.up || {}, hard = !!o.hard, mods = lv.mods.slice();
  const paths = lv.paths.map(mkPath), pathCells = cellsOf(lv.paths);
  const R = rng(lv.seed);
  const S = {
    L, hard, bi: TD.worldOf(L), up, mods, paths, pathCells, mission: lv.mission,
    towers: [], enemies: [], shots: [], fx: [], texts: [], zones: [], pending: [], events: [], obstacles: [],
    gold: Math.round((200 + (L - 1) * 8) * (mods.includes('scarce') ? 1.6 : 1) * (mods.includes('arsenal') ? 1.2 : 1) * (mods.includes('veteran') ? 1.15 : 1)) + 30 * upR({up}, 'gold'),
    lives: hard ? 10 : 20 + 2 * (up.lives || 0), maxLives: 0,
    waves: TD.genWaves(L, hard), wave: 0, groups: [], countdown: -1, t: 0, over: false, win: false,
    spells: {meteor: {cd: 0}, freeze: {cd: 0}, forget: {cd: 0}}, hero: null,
    stats: {kills: 0, gold: 0, built: 0, time: 0, leaked: 0, sold: 0, spells: 0, maxElems: 0, maxAdapt: 0, perfect: 0, bestStreak: 0},
    shake: 0, nextId: 1, pc: 0, nums: !!o.nums, seen: {},
    adaptOn: L >= TD.UNLOCK.adapt, adapt: {}, adaptMax: TD.ADAPT.maxByWorld[TD.worldOf(L)], wdmg: {}, lastAdapt: null,
    streak: 0, waveLeaks: 0, lastStand: false, arsenal: null, memEvents: 0
  };
  S.maxLives = S.lives;
  const tr = lv.terrain || {water: [], bridges: [], hills: []};
  S.water = new Set(tr.water.map(([c, r]) => c + ',' + r)); S.hill = new Set(tr.hills.map(([c, r]) => c + ',' + r)); S.bridges = tr.bridges; S.terrain = tr;
  for (const e of TD.ELEM_ORDER) { S.adapt[e] = 0; S.wdmg[e] = 0; }
  if (S.adaptOn && has(S, 'veteran')) { const els = TD.ELEM_ORDER.filter(e => TD.TOWERS[Object.keys(TD.ELEM_OF).find(k => TD.ELEM_OF[k] === e)].unlock <= L); for (let i = 0; i < 2 && els.length; i++) S.adapt[els.splice(Math.floor(R() * els.length), 1)[0]] = 1; }
  if (has(S, 'arsenal')) {
    const av = TD.TOWER_ORDER.filter(k => TD.TOWERS[k].unlock <= L), pick = [];
    pick.push(R() < .5 ? 'thorn' : 'storm');
    while (pick.length < 4 && pick.length < av.length) { const k = av[Math.floor(R() * av.length)]; if (!pick.includes(k)) pick.push(k); }
    S.arsenal = pick;
  }
  const free = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (!pathCells.has(c + ',' + r) && !S.water.has(c + ',' + r) && !S.hill.has(c + ',' + r)) free.push([c, r]);
  const nObs = 4 + Math.floor(L / 14) + (has(S, 'cramped') ? 6 : 0), nChest = 1 + (L >= 15 ? 1 : 0) + (has(S, 'cramped') ? 1 : 0);
  for (let i = 0; i < nObs + nChest && free.length; i++) {
    const [c, r] = free.splice(Math.floor(R() * free.length), 1)[0], chest = i >= nObs;
    S.obstacles.push({c, r, x: c + .5, y: r + .5, chest, cost: chest ? 0 : 25 + Math.floor(R() * 4) * 10 + Math.round(L * .8), gold: chest ? Math.round((40 + L * 3) * (has(S, 'bounty') ? 2 : 1)) : 0, v: Math.floor(R() * 3)});
  }
  if (L >= TD.UNLOCK.hero) S.hero = mkHero(S);
  return S;
};
TD.blockedCell = (S, c, r) => c < 0 || c >= COLS || r < 0 || r >= ROWS || S.pathCells.has(c + ',' + r) || S.water.has(c + ',' + r) || S.towers.some(t => t.c === c && t.r === r) || S.obstacles.some(o => o.c === c && o.r === r);

function ev(S, k, a) { S.events.push(Object.assign({k}, a || {})); }
function text(S, x, y, s, col, life) { S.texts.push({x, y, s, col, life: life || .9, max: life || .9}); }
function burst(S, x, y, col, n, spd) { if (S.fx.length > 500) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (spd || 1) * (.8 + Math.random() * 2.4); S.fx.push({k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 4, life: .35 + Math.random() * .4, max: .75, col, sz: .035 + Math.random() * .05}); } }
TD.burst = burst;

/* ---------- kahraman ---------- */
const heroMul = S => 1 + .08 * upR(S, 'hero');
function mkHero(S) {
  const p = S.paths[0], q = pointAt(p, p.len * .62);
  const h = {x: q.x, y: q.y, tx: q.x, ty: q.y, hx: q.x, hy: q.y, lv: 1, xp: 0, hp: 0, max: 0, dmg: 0, cd: 0, ab: 0, dead: 0, moving: false, blocking: [], swing: 0, hitT: 0};
  heroLevel(S, h); h.hp = h.max; return h;
}
function heroLevel(S, h) { const k = Math.pow(1.12, h.lv - 1) * heroMul(S) * (1 + (S.L - 1) * .012); h.max = Math.round(TD.HERO.hp * k); h.dmg = TD.HERO.dmg * k; }
function heroXp(S, n) {
  const h = S.hero; if (!h || h.dead > 0 || h.lv >= 10) return;
  h.xp += n;
  while (h.lv < 10 && h.xp >= TD.HERO_XP[h.lv]) { h.lv++; const old = h.max; heroLevel(S, h); h.hp += h.max - old; text(S, h.x, h.y - .6, 'Seviye ' + h.lv, '#3ff0c8', 1.4); burst(S, h.x, h.y, '#3ff0c8', 16); ev(S, 'sfx', {n: 'up'}); }
}
function release(h) { for (const e of h.blocking) e.blockedBy = null; h.blocking.length = 0; }
TD.heroMove = function (S, x, y) { const h = S.hero; if (!h || h.dead > 0) return; h.tx = Math.max(.3, Math.min(COLS - .3, x)); h.ty = Math.max(.3, Math.min(ROWS - .3, y)); release(h); h.moving = true; ev(S, 'sfx', {n: 'step'}); };
TD.heroAbility = function (S) {
  const h = S.hero; if (!h || h.dead > 0 || h.ab > 0) return false;
  h.ab = TD.HERO.abCd; const dm = 60 * (1 + .15 * (h.lv - 1)) * heroMul(S) * (1 + (S.L - 1) * .03);
  for (const e of S.enemies.slice()) if (!e.dead && !e.burrowed && d2(e, h) <= 1.7 * 1.7) { stun(e, 1.5); hurt(S, e, dm, {pierce: true}); }
  S.fx.push({k: 'ring', x: h.x, y: h.y, r: 1.7, life: .5, max: .5, col: '#eafffa', w: 5}); burst(S, h.x, h.y, '#3ff0c8', 30, 1.6); S.shake = .25; ev(S, 'sfx', {n: 'nova'});
  return true;
};
function heroStep(S, h, dt) {
  if (h.dead > 0) { h.dead -= dt; if (h.dead <= 0) { h.hp = h.max; h.x = h.tx = h.hx; h.y = h.ty = h.hy; h.moving = false; burst(S, h.x, h.y, '#3ff0c8', 20); ev(S, 'sfx', {n: 'up'}); } return; }
  if (h.ab > 0) h.ab -= dt; if (h.hitT > 0) h.hitT -= dt; if (h.swing > 0) h.swing -= dt * 4;
  const dx = h.tx - h.x, dy = h.ty - h.y, dist = Math.hypot(dx, dy);
  if (dist > .04) { const mv = Math.min(dist, TD.HERO.sp * dt); h.x += dx / dist * mv; h.y += dy / dist * mv; h.moving = true; h.face = dx < 0 ? -1 : 1; } else h.moving = false;
  h.blocking = h.blocking.filter(e => !e.dead && e.blockedBy === h);
  if (!h.blocking.length) h.hp = Math.min(h.max, h.hp + h.max * .035 * dt);
  h.cd -= dt;
  if (h.cd <= 0) {
    let tg = h.blocking[0] || null;
    if (!tg) { let bd = TD.HERO.rng * TD.HERO.rng; for (const e of S.enemies) { if (e.dead || e.burrowed || e.inv) continue; const dd = d2(e, h); if (dd < bd) { bd = dd; tg = e; } } }
    if (tg) { h.cd = 1 / TD.HERO.rate; h.swing = 1; h.face = tg.x < h.x ? -1 : 1; S.shots.push({k: 'orb', x: h.x, y: h.y - .35, tg, tx: tg.x, ty: tg.y, sp: 8, dmg: h.dmg, src: null}); }
  }
  if (h.hp <= 0) { h.dead = TD.HERO.respawn; release(h); burst(S, h.x, h.y, '#eafffa', 26); ev(S, 'sfx', {n: 'leak'}); ev(S, 'toast', {s: TD.HERO.name + ' düştü. ' + TD.HERO.respawn + ' saniye sonra fenerden yeniden doğacak.'}); }
}

/* ---------- düşmanlar ---------- */
function mkEnemy(S, type, path, w, at, mid) {
  const d = TD.ENEMIES[type];
  let m = TD.hpMul(S.L, w, S.hard) * (has(S, 'bounty') ? 1.1 : 1);
  if (d.boss) m = (1 + (S.L - 10) * .07 + Math.pow(S.L / 100, 2) * 2) * (mid ? .55 : 1) * (S.hard ? 1.3 : 1);
  if (d.minion) m = TD.hpMul(S.L, Math.min(w, 6), S.hard) * .8;
  const hp = Math.round(d.hp * m), s0 = path.segs[0];
  const loot = (1 + S.L * .02) * (1 + .05 * upR(S, 'loot')) * (has(S, 'scarce') ? .8 : 1) * (has(S, 'rush') ? 1.15 : 1) * (has(S, 'fog') ? 1.1 : 1) * (has(S, 'wings') && d.fam === 'wing' ? 1.1 : 1);
  const e = {id: S.nextId++, type, d, hp, max: hp, path, seg: 0, sd: 0, dist: 0, x: path.pts[0].x, y: path.pts[0].y, dx: s0.dx, dy: s0.dy,
    slow: 0, slowT: 0, stunT: 0, burn: null, poison: null, shred: 0, shredT: 0, hitT: 0, revealT: 0, revealed: !d.stealth, silenceT: 0,
    shield: d.shield ? Math.round(d.shield * m) : 0, shieldMax: d.shield ? Math.round(d.shield * m) : 0, shieldT: 0,
    abT: d.boss ? 6 : d.summon ? 4 : d.burrow ? 3 + Math.random() * 2 : 2.5, burrowed: false, burT: 0, inv: false, invT: 0, phase: 0, enraged: false,
    blockedBy: null, atkT: 1, wob: Math.random() * 6, dead: false, gold: Math.max(1, Math.round(d.gold * loot * (d.boss && mid ? .6 : 1))), spMul: has(S, 'rush') ? 1.15 : 1};
  if (at) { const q = pointAt(path, at); e.seg = q.seg; e.sd = q.sd; e.dist = at; e.x = q.x; e.y = q.y; }
  S.enemies.push(e);
  if (!S.seen[type]) { S.seen[type] = 1; ev(S, 'seen', {type}); }
  return e;
}
function stun(e, t) { const k = e.d.boss ? .3 : 1; e.stunT = Math.max(e.stunT, t * k); }
function slowE(e, v, t) { const k = e.d.boss ? .5 : 1; e.slow = e.slowT > 0 ? Math.max(e.slow, v * k) : v * k; e.slowT = Math.max(e.slowT, t); }
function shredE(e, v, t) { e.shred = Math.max(e.shredT > 0 ? e.shred : 0, v); e.shredT = Math.max(e.shredT, t); }

function hurt(S, e, amt, o) {
  if (e.dead || e.inv) return 0;
  let a = amt;
  const t = o.src && o.src.type ? o.src : null, el = t ? TD.ELEM_OF[t.type] : o.el, fam = e.d.fam;
  let pierce = o.pierce, tier = 0;
  if (t) {
    tier = TD.tierOf(t, fam); a *= TD.MEM_MUL[tier];
    if (tier >= 2 && fam === 'armor') pierce = true;
    if (tier >= 2 && fam === 'mystic') e.silenceT = Math.max(e.silenceT, 2);
    if (S.lastStand) a *= 1.15;
  }
  if (el) { a *= 1 - TD.adaptResist(S, el); if (TD.blindSpot(S, el)) a *= 1 + TD.ADAPT.blind; }
  const arm = Math.max(0, (e.d.armor || 0) - e.shred);
  if (!pierce && arm > 0) a *= 1 - arm;
  if (e.shield > 0 && !o.dot) { const sm = t && tier >= 2 && fam === 'spirit' ? 2 : 1, s = Math.min(e.shield, a * sm); e.shield -= s; a -= s / sm; e.shieldT = 4; }
  e.hp -= a; e.hitT = .07;
  if (el) S.wdmg[el] += a;
  if (e.d.stealth) e.revealT = Math.max(e.revealT, 1.2);
  if (o.src) o.src.dmgDone = (o.src.dmgDone || 0) + a;
  if (S.nums && a >= 1 && !o.dot && !o.splash && !o.tick) text(S, e.x + (Math.random() - .5) * .3, e.y - e.d.r - .1, Math.round(a) + (o.crit ? '!' : ''), o.crit ? '#ff5c7a' : '#fff', .5);
  if (t && tier >= 2 && fam === 'swarm' && !o.dot && !o.splash && !o.tick) for (const x of S.enemies.slice()) if (x !== e && !x.dead && d2(x, e) < .4) hurt(S, x, amt * .3, {src: t, splash: true, dot: true});
  if (e.hp <= 0) kill(S, e, o.src);
  return a;
}
TD.hurt = hurt;
function learn(S, t, e) {
  if (!t || !t.mem) return;
  const f = e.d.fam, before = TD.tierOf(t, f);
  t.mem[f] = (t.mem[f] || 0) + (e.d.boss ? 10 : 1) * memRate(S) * (t.memBoost || 1);
  const after = TD.tierOf(t, f);
  if (after > before) {
    S.memEvents++; if (after >= 3) S.stats.memMaster = true;
    text(S, t.x, t.y - .7, TD.FAMILIES[f].name + ' ' + TD.MEM_NAMES[after], '#c9b4ff', 1.6);
    S.fx.push({k: 'ring', x: t.x, y: t.y, r: 1, life: .6, max: .6, col: '#c9b4ff', w: 4}); burst(S, t.x, t.y - .2, '#d4c4ff', 14);
    ev(S, 'mem', {tower: t, fam: f, tier: after}); ev(S, 'sfx', {n: 'master'});
  }
}
function kill(S, e, src) {
  e.dead = true;
  let g = e.gold;
  for (const t of S.towers) { const st = TD.stats(t); if (st.goldKill && d2(t, e) <= st.rng * st.rng) { g += st.goldKill; break; } }
  if (src && src.type && TD.tierOf(src, e.d.fam) >= 3) g += 1;
  S.gold += g; S.stats.gold += g; S.stats.kills++;
  text(S, e.x, e.y - .3, '+' + g, '#ffd25e');
  S.fx.push({k: 'coin', x: e.x, y: e.y, life: .7, max: .7});
  burst(S, e.x, e.y, e.d.col, e.d.boss ? 50 : 10);
  S.fx.push({k: 'puff', x: e.x, y: e.y, r: e.d.r, life: .4, max: .4, col: e.d.col});
  if (src) { src.kills = (src.kills || 0) + 1; learn(S, src, e); }
  heroXp(S, Math.max(1, Math.round(e.d.gold * .6)));
  if (e.blockedBy) e.blockedBy = null;
  if (e.d.split) for (let i = 0; i < 3; i++) mkEnemy(S, 'mini', e.path, S.wave, Math.max(0, e.dist - i * .22));
  if (e.poison && e.poison.spread) { for (const o of S.enemies) if (!o.dead && o !== e && d2(o, e) < 1.44) o.poison = {dps: e.poison.dps, t: e.poison.t0 || 4, t0: e.poison.t0, spread: true, src: e.poison.src}; S.fx.push({k: 'ring', x: e.x, y: e.y, r: 1.2, life: .45, max: .45, col: '#b4e04a'}); }
  if (e.d.douse && !(e.silenceT > 0)) { for (const t of S.towers) if (d2(t, e) < 1.44) t.disabled = 3; S.fx.push({k: 'ring', x: e.x, y: e.y, r: 1.2, life: .5, max: .5, col: '#1a1a24', w: 6}); ev(S, 'sfx', {n: 'douse'}); }
  if (e.d.boss) { S.shake = .7; S.fx.push({k: 'ring', x: e.x, y: e.y, r: 3, life: .9, max: .9, col: '#ffd25e', w: 6}); ev(S, 'sfx', {n: 'bossdie'}); ev(S, 'banner', {s: e.d.name + ' yenildi!'}); }
  else ev(S, 'sfx', {n: 'pop'});
}
function moveEnemy(S, e, dt) {
  let sp = e.d.sp * e.spMul * (e.slowT > 0 ? 1 - e.slow : 1) * (e.burrowed ? 1.6 : 1) * (e.enraged ? 1.5 : 1);
  if (e.stunT > 0) sp = 0;
  let mv = sp * dt; const segs = e.path.segs;
  while (mv > 0) { const s = segs[e.seg], rem = s.len - e.sd; if (mv < rem) { e.sd += mv; e.dist += mv; mv = 0; } else { mv -= rem; e.dist += rem; e.seg++; e.sd = 0; if (e.seg >= segs.length) { leak(S, e); return; } } }
  const s = segs[e.seg]; e.x = s.ax + s.dx * e.sd; e.y = s.ay + s.dy * e.sd; e.dx = s.dx; e.dy = s.dy;
}
function leak(S, e) {
  e.dead = true; if (e.blockedBy) e.blockedBy = null;
  S.lives = Math.max(0, S.lives - e.d.lives); S.stats.leaked += e.d.lives; S.shake = .35; S.waveLeaks++;
  if (S.streak > 0) { ev(S, 'streakLost', {n: S.streak}); S.streak = 0; }
  ev(S, 'sfx', {n: 'leak'}); ev(S, 'leak', {n: e.d.lives});
  if (!S.lastStand && S.lives > 0 && S.lives <= S.maxLives * .25) { S.lastStand = true; ev(S, 'banner', {s: 'Son Direniş!'}); ev(S, 'toast', {s: 'Fener titriyor: kuleler %15 daha güçlü vuruyor.'}); }
}
const nearestTowers = (S, e, n) => S.towers.slice().sort((a, b) => d2(a, e) - d2(b, e)).slice(0, n);
function bossAbility(S, e) {
  const b = e.d.boss;
  if (e.silenceT > 0) { e.abT = 1; return; }
  if (b === 'root') { e.abT = 8; for (let i = 0; i < 4; i++) mkEnemy(S, 'crawl', e.path, S.wave, Math.max(0, e.dist - .3 - i * .3)); S.fx.push({k: 'ring', x: e.x, y: e.y, r: 1.4, life: .6, max: .6, col: '#8bbf4a', w: 5}); ev(S, 'sfx', {n: 'summon'}); }
  else if (b === 'worm') { e.abT = 9; e.burrowed = true; e.burT = 2.5; e.blockedBy = null; burst(S, e.x, e.y, '#d9a65c', 20); ev(S, 'sfx', {n: 'dig'}); }
  else if (b === 'ice') { e.abT = 9; for (const t of nearestTowers(S, e, 2)) { t.disabled = 3.5; t.iced = 3.5; S.fx.push({k: 'beamfx', x1: e.x, y1: e.y, x2: t.x, y2: t.y, life: .5, max: .5, col: '#bff3ff'}); } ev(S, 'sfx', {n: 'freeze'}); }
  else if (b === 'magma') {
    e.abT = 3; const h = S.hero; if (h && h.dead <= 0 && d2(h, e) < 2.56) { h.hp -= 30; h.hitT = .15; }
    S.zones.push({k: 'fire', x: e.x, y: e.y, r: .7, dps: 25, t: 4, max: 4, hostile: true});
    if (!e.enraged && e.hp < e.max * .5) { e.enraged = true; for (let i = 0; i < 6; i++) mkEnemy(S, 'runner', e.path, S.wave, Math.max(0, e.dist - .4 - i * .25)); ev(S, 'banner', {s: 'Magma Lordu öfkelendi!'}); ev(S, 'sfx', {n: 'roar'}); }
  } else if (b === 'shadow') {
    e.abT = 12;
    if (e.dist + 2 < e.path.len - 3) { const q = pointAt(e.path, e.dist + 2); S.fx.push({k: 'puff', x: e.x, y: e.y, r: e.d.r * 1.5, life: .5, max: .5, col: '#6a3fb5'}); e.blockedBy = null; e.seg = q.seg; e.sd = q.sd; e.dist += 2; e.x = q.x; e.y = q.y; S.fx.push({k: 'puff', x: e.x, y: e.y, r: e.d.r * 1.5, life: .5, max: .5, col: '#6a3fb5'}); ev(S, 'sfx', {n: 'warp'}); }
  }
}
function enemyStep(S, e, dt) {
  if (e.hitT > 0) e.hitT -= dt; if (e.slowT > 0) e.slowT -= dt; if (e.stunT > 0) e.stunT -= dt; if (e.silenceT > 0) e.silenceT -= dt;
  if (e.shredT > 0) { e.shredT -= dt; if (e.shredT <= 0) e.shred = 0; }
  if (e.revealT > 0) e.revealT -= dt;
  if (e.burn) { e.burn.t -= dt; hurt(S, e, e.burn.dps * dt, {pierce: true, dot: true, src: e.burn.src}); if (e.burn && e.burn.t <= 0) e.burn = null; if (e.dead) return; }
  if (e.poison) { e.poison.t -= dt; hurt(S, e, e.poison.dps * dt, {pierce: true, dot: true, src: e.poison.src}); if (e.poison && e.poison.t <= 0) e.poison = null; if (e.dead) return; }
  if (e.inv) { e.invT -= dt; if (e.invT <= 0) e.inv = false; }
  if (e.shieldMax) { if (e.shieldT > 0) e.shieldT -= dt; else if (e.shield < e.shieldMax) e.shield = Math.min(e.shieldMax, e.shield + e.shieldMax * .25 * dt); }
  e.abT -= dt;
  if (e.burrowed) { e.burT -= dt; if (e.burT <= 0) { e.burrowed = false; burst(S, e.x, e.y, '#a0703c', 10); } }
  if (e.abT <= 0 && e.stunT <= 0) {
    if (e.d.boss) bossAbility(S, e);
    else if (e.silenceT > 0) e.abT = .5;
    else if (e.d.heal) { e.abT = 2.5; for (const o of S.enemies) if (!o.dead && o !== e && d2(o, e) < 1.7) o.hp = Math.min(o.max, o.hp + o.max * .1); S.fx.push({k: 'ring', x: e.x, y: e.y, r: 1.3, life: .5, max: .5, col: '#43e0a8'}); }
    else if (e.d.summon) { e.abT = 6; for (let i = 0; i < 2; i++) mkEnemy(S, 'crawl', e.path, Math.max(0, S.wave - 2), Math.max(0, e.dist - .3 - i * .3)); S.fx.push({k: 'ring', x: e.x, y: e.y, r: .9, life: .5, max: .5, col: '#d14fd0'}); ev(S, 'sfx', {n: 'summon'}); }
    else if (e.d.burrow) { e.abT = 5; e.burrowed = true; e.burT = 2; e.blockedBy = null; burst(S, e.x, e.y, '#a0703c', 10); }
    else e.abT = 99;
  }
  if (e.d.boss === 'shadow') {
    const th = e.phase === 0 ? .66 : e.phase === 1 ? .33 : -1;
    if (e.hp < e.max * th) { e.phase++; e.inv = true; e.invT = 4; for (let i = 0; i < 6; i++) mkEnemy(S, 'shade', e.path, S.wave, Math.max(0, e.dist - .3 - i * .3)); ev(S, 'banner', {s: 'Gölge Kral perdeye büründü!'}); ev(S, 'sfx', {n: 'roar'}); }
  }
  const h = S.hero;
  if (h && h.dead <= 0 && !h.moving && !e.d.fly && !e.burrowed && !e.blockedBy && h.blocking.length < TD.HERO.block && d2(e, h) < .3) { e.blockedBy = h; h.blocking.push(e); e.atkT = .5; }
  if (e.blockedBy && (e.blockedBy.dead > 0 || e.blockedBy.moving || e.burrowed)) e.blockedBy = null;
  if (e.blockedBy) {
    if (e.stunT <= 0) { e.atkT -= dt; if (e.atkT <= 0) { e.atkT = 1; h.hp -= e.d.atk * (e.d.boss ? 1 + S.L * .02 : TD.hpMul(S.L, 0, S.hard) * .6); h.hitT = .12; e.lunge = .25; } }
    if (e.lunge > 0) e.lunge -= dt;
    return;
  }
  moveEnemy(S, e, dt);
}

/* ---------- kuleler ---------- */
const wingSight = t => TD.tierOf(t, 'wing') >= 2;
function canHit(e, air) { return !e.dead && !e.burrowed && !e.inv && e.revealed && (air || !e.d.fly); }
function pick(S, t, rg, air, mode, excl) {
  let best = null, bs = -1e18; const ws = wingSight(t);
  for (const e of S.enemies) {
    if (!canHit(e, air || ws) || (excl && excl.includes(e))) continue;
    const rr = rg * (ws && e.d.fly ? 1.25 : 1), dd = d2(e, t); if (dd > rr * rr) continue;
    const s = mode === 0 ? e.dist : mode === 1 ? -e.dist : mode === 2 ? e.hp + e.shield : -dd;
    if (s > bs) { bs = s; best = e; }
  }
  return best;
}
function shoot(S, t, e, st, dm) {
  const D = TD.TOWERS[t.type], kind = st.kind || D.kind;
  t.ang = Math.atan2(e.y - t.y, e.x - t.x); t.recoil = 1;
  if (kind === 'arrow') {
    let dmg = st.dmg * dm, crit = false; if (st.crit && Math.random() < st.crit) { dmg *= 3; crit = true; }
    S.shots.push({k: crit || st.crit ? 'bolt' : 'arrow', x: t.x, y: t.y - .3, tg: e, tx: e.x, ty: e.y, sp: st.crit ? 16 : 11, dmg, crit, src: t}); ev(S, 'sfx', {n: st.crit ? 'snipe' : 'thorn'});
  } else if (kind === 'shell') {
    const n = st.cluster || 1;
    for (let i = 0; i < n; i++) {
      const lead = e.d.sp * e.spMul * (e.slowT > 0 ? 1 - e.slow : 1) * (e.stunT > 0 || e.blockedBy ? 0 : .85);
      const jx = n > 1 ? (Math.random() - .5) * 1.2 : 0, jy = n > 1 ? (Math.random() - .5) * 1.2 : 0;
      S.shots.push({k: 'shell', sx: t.x, sy: t.y - .2, tx: e.x + e.dx * lead + jx, ty: e.y + e.dy * lead + jy, t: -i * .08, T: .8, dmg: st.dmg * dm, aoe: st.aoe, ground: st.ground, air: wingSight(t), src: t});
    }
    ev(S, 'sfx', {n: 'mortar'});
  } else if (kind === 'shard') {
    t.hits = (t.hits || 0) + 1; const fr = st.freezeEvery && t.hits % st.freezeEvery === 0;
    S.shots.push({k: 'shard', x: t.x, y: t.y - .35, tg: e, tx: e.x, ty: e.y, sp: 8, dmg: st.dmg * dm, slow: st.slow, aoe: st.aoe, freeze: fr ? st.freezeT : 0, src: t}); ev(S, 'sfx', {n: 'frost'});
  } else if (kind === 'glob') {
    S.shots.push({k: 'glob', x: t.x, y: t.y - .3, tg: e, tx: e.x, ty: e.y, sp: 6.5, dmg: st.dmg * dm, aoe: st.aoe, poison: st.poison, pm: dm, spread: st.spread, shred: st.shred, src: t}); ev(S, 'sfx', {n: 'glob'});
  } else if (kind === 'chain') {
    const hit = [e]; let cur = e;
    for (let i = 1; i < st.chain; i++) { let nb = null, nd = 2.6; for (const o of S.enemies) { if (!canHit(o, true) || hit.includes(o)) continue; const dd = d2(o, cur); if (dd < nd) { nd = dd; nb = o; } } if (!nb) break; hit.push(nb); cur = nb; }
    S.fx.push({k: 'bolt', pts: [{x: t.x, y: t.y - .55}].concat(hit.map(h => ({x: h.x, y: h.y - (h.d.fly ? .35 : 0)}))), life: .22, max: .22, col: t.br === 0 ? '#fff3a0' : '#efe4ff'});
    const fo = st.falloff || .85; hit.forEach((h, i) => { if (st.stun) stun(h, st.stun); hurt(S, h, st.dmg * dm * Math.pow(fo, i), {src: t}); }); ev(S, 'sfx', {n: 'zap'});
  }
}
function towerStep(S, t, dt) {
  if (t.buildT > 0) { t.buildT -= dt; return; }
  if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5);
  if (t.disabled > 0) { t.disabled -= dt; if (t.iced > 0) t.iced -= dt; t.beams = []; return; }
  const D = TD.TOWERS[t.type], st = TD.stats(t), kind = st.kind || D.kind;
  if (kind === 'support') return;
  const dm = t.buff * (1 + .04 * upR(S, 'dmg')), rg = TD.rangeOf(S, t);
  if (kind === 'aura') { for (const e of S.enemies) if (canHit(e, true) && d2(e, t) <= rg * rg) { slowE(e, st.slow, .4); shredE(e, st.shred, .5); hurt(S, e, st.dps * dm * dt, {src: t, dot: true}); } return; }
  if (kind === 'beam') {
    const n = st.beams || 1; t.beams = (t.beams || []).filter(b => canHit(b.e, true) && d2(b.e, t) <= rg * rg);
    while (t.beams.length < n) { const e = pick(S, t, rg, true, t.mode, t.beams.map(b => b.e)); if (!e) break; t.beams.push({e, time: 0}); }
    for (const b of t.beams) { b.time += dt; const ramp = Math.min(st.ramp, 1 + b.time * .7); b.ramp = ramp; hurt(S, b.e, st.dps * ramp * dm * dt, {src: t, pierce: !!st.pierce, tick: true}); if (st.burn && !b.e.dead) b.e.burn = {dps: st.burn.dps * dm, t: st.burn.t, src: t}; }
    if (t.beams.length) { const e = t.beams[0].e; t.ang = Math.atan2(e.y - t.y, e.x - t.x); ev(S, 'sfx', {n: 'beam'}); }
    return;
  }
  t.cd -= dt * t.haste; if (t.cd > 0) return;
  const air = D.air && kind !== 'shell';
  if (st.multi) { const got = []; for (let i = 0; i < st.multi; i++) { const e = pick(S, t, rg, air, t.mode, got); if (!e) break; got.push(e); } if (!got.length) return; t.cd = 1 / st.rate; got.forEach(e => shoot(S, t, e, st, dm)); return; }
  const e = pick(S, t, rg, air, st.crit ? 2 : t.mode, null); if (!e) return;
  t.cd = 1 / st.rate; shoot(S, t, e, st, dm);
}

/* ---------- mermiler ---------- */
function boom(S, x, y, r, dm, o) {
  for (const e of S.enemies.slice()) { if (e.dead || e.burrowed || (o.ground && e.d.fly && !o.air)) continue; if ((e.x - x) ** 2 + (e.y - y) ** 2 <= r * r) hurt(S, e, dm, o); }
}
function shotStep(S, s, dt) {
  if (s.k === 'shell') {
    s.t += dt; if (s.t < s.T) return; s.done = 1;
    boom(S, s.tx, s.ty, s.aoe, s.dmg, {pierce: true, ground: true, air: s.air, src: s.src});
    S.fx.push({k: 'ring', x: s.tx, y: s.ty, r: s.aoe, life: .35, max: .35, col: '#ffb35c', w: 4}); S.fx.push({k: 'flash', x: s.tx, y: s.ty, r: s.aoe * .9, life: .2, max: .2, col: '#ffcf7a'});
    burst(S, s.tx, s.ty, '#ffb35c', 10); S.shake = Math.max(S.shake, .08);
    if (s.ground) S.zones.push({k: 'fire', x: s.tx, y: s.ty, r: s.aoe * .8, dps: s.ground.dps, t: s.ground.t, max: s.ground.t, src: s.src});
    ev(S, 'sfx', {n: 'boom'}); return;
  }
  if (s.tg && !s.tg.dead && !s.tg.inv) { s.tx = s.tg.x; s.ty = s.tg.y - (s.tg.d.fly ? .35 : 0); }
  const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy), mv = s.sp * dt;
  s.a = Math.atan2(dy, dx);
  if (dist > mv + .06) { s.x += dx / dist * mv; s.y += dy / dist * mv; return; }
  s.done = 1; const alive = s.tg && !s.tg.dead;
  if (s.k === 'arrow' || s.k === 'bolt' || s.k === 'orb') { if (alive) { hurt(S, s.tg, s.dmg, {src: s.src, crit: s.crit}); if (s.crit) S.fx.push({k: 'ring', x: s.tg.x, y: s.tg.y, r: .5, life: .25, max: .25, col: '#ff5c7a'}); } if (s.k === 'orb') burst(S, s.tx, s.ty, '#bfffee', 4, .6); }
  else if (s.k === 'shard') {
    for (const e of S.enemies.slice()) if (!e.dead && !e.burrowed && (e.x - s.tx) ** 2 + (e.y - s.ty) ** 2 <= s.aoe * s.aoe) { slowE(e, s.slow, 1.8); if (s.freeze) { stun(e, s.freeze); e.frozenT = s.freeze * (e.d.boss ? .3 : 1); } hurt(S, e, s.dmg, {src: s.src}); }
    burst(S, s.tx, s.ty, '#cff6ff', s.freeze ? 14 : 5); if (s.freeze) S.fx.push({k: 'ring', x: s.tx, y: s.ty, r: s.aoe, life: .4, max: .4, col: '#e6fbff', w: 4});
  } else if (s.k === 'glob') {
    for (const e of S.enemies.slice()) if (!e.dead && !e.burrowed && (e.x - s.tx) ** 2 + (e.y - s.ty) ** 2 <= s.aoe * s.aoe) { e.poison = {dps: s.poison.dps * s.pm, t: s.poison.t, t0: s.poison.t, spread: s.spread, src: s.src}; if (s.shred) shredE(e, s.shred, s.poison.t); hurt(S, e, s.dmg, {src: s.src}); }
    S.fx.push({k: 'cloud', x: s.tx, y: s.ty, r: s.aoe, life: .7, max: .7, col: '#b4e04a'});
  }
}

/* ---------- Gölge uyumu ---------- */
function adaptStep(S) {
  if (!S.adaptOn) return;
  const tot = TD.ELEM_ORDER.reduce((a, e) => a + S.wdmg[e], 0);
  if (tot < 1) return;
  const share = {}; TD.ELEM_ORDER.forEach(e => share[e] = S.wdmg[e] / tot);
  const top = TD.ELEM_ORDER.slice().sort((a, b) => share[b] - share[a])[0];
  const th = has(S, 'amnesia') ? .45 : TD.ADAPT.up, gained = [], lost = [];
  if (share[top] > th && S.adapt[top] < S.adaptMax) { const step = has(S, 'quick') ? 2 : 1; S.adapt[top] = Math.min(S.adaptMax, S.adapt[top] + step); gained.push(top); }
  for (const e of TD.ELEM_ORDER) if (e !== top && S.adapt[e] > 0 && share[e] < TD.ADAPT.down) { S.adapt[e]--; lost.push(e); }
  S.stats.maxAdapt = Math.max(S.stats.maxAdapt, ...TD.ELEM_ORDER.map(e => S.adapt[e]));
  S.lastAdapt = {share, gained, lost};
  if (gained.length || lost.length) ev(S, 'adapt', {gained, lost, share});
  for (const e of TD.ELEM_ORDER) S.wdmg[e] = 0;
}

/* ---------- oyuncu eylemleri ---------- */
TD.build = function (S, c, r, type) {
  const D = TD.TOWERS[type];
  if (S.over || TD.blockedCell(S, c, r) || !TD.allowed(S, type)) return null;
  const cost = TD.price(S, D.cost); if (S.gold < cost) return null;
  S.gold -= cost;
  const t = {id: S.nextId++, type, c, r, x: c + .5, y: r + .5, hill: S.hill.has(c + ',' + r), lv: 0, br: null, cd: .3, ang: -Math.PI / 2, spent: cost, recoil: 0, kills: 0, dmgDone: 0, mode: 0, buff: 1, haste: 1, buildT: .45, disabled: 0, beams: [], mem: {}, memBoost: 1};
  for (const f of TD.FAM_ORDER) t.mem[f] = 0;
  S.towers.push(t); S.stats.built++;
  const els = new Set(S.towers.map(x => TD.ELEM_OF[x.type]).filter(Boolean)); S.stats.maxElems = Math.max(S.stats.maxElems, els.size);
  burst(S, t.x, t.y, '#ffffff', 10); ev(S, 'sfx', {n: 'build'});
  return t;
};
TD.upgradeCost = (S, t) => t.br != null ? null : t.lv < 2 ? TD.price(S, TD.TOWERS[t.type].lv[t.lv + 1].up) : null;
TD.upgrade = function (S, t) {
  const c = TD.upgradeCost(S, t); if (c == null || S.gold < c || S.over) return false;
  S.gold -= c; t.spent += c; t.lv++; t.buildT = .25;
  S.fx.push({k: 'ring', x: t.x, y: t.y, r: 1, life: .45, max: .45, col: TD.TOWERS[t.type].col, w: 4}); burst(S, t.x, t.y, TD.TOWERS[t.type].col, 14); ev(S, 'sfx', {n: 'up'}); return true;
};
TD.branchCost = (S, t, i) => TD.price(S, TD.TOWERS[t.type].br[i].up);
TD.branch = function (S, t, i) {
  if (t.lv < 2 || t.br != null || S.L < TD.UNLOCK.branches || S.over) return false;
  const c = TD.branchCost(S, t, i); if (S.gold < c) return false;
  S.gold -= c; t.spent += c; t.br = i; t.beams = []; t.buildT = .3;
  S.fx.push({k: 'ring', x: t.x, y: t.y, r: 1.4, life: .6, max: .6, col: '#ffd25e', w: 5}); burst(S, t.x, t.y, '#ffd25e', 24, 1.4); ev(S, 'sfx', {n: 'master'}); return true;
};
TD.heir = (S, t) => S.towers.filter(o => o !== t && o.type === t.type).sort((a, b) => d2(a, t) - d2(b, t))[0] || null;
TD.sell = function (S, t) {
  const i = S.towers.indexOf(t); if (i < 0 || S.over) return 0;
  const v = TD.refund(S, t); S.towers.splice(i, 1); S.gold += v; S.stats.sold++;
  text(S, t.x, t.y - .3, '+' + v, '#ffd25e'); burst(S, t.x, t.y, '#9a8fb0', 12); ev(S, 'sfx', {n: 'sell'});
  const heir = TD.heir(S, t), share = .5 + .1 * upR(S, 'legacy');
  if (heir && TD.FAM_ORDER.some(f => t.mem[f] > 0)) {
    for (const f of TD.FAM_ORDER) heir.mem[f] += t.mem[f] * share;
    S.fx.push({k: 'beamfx', x1: t.x, y1: t.y, x2: heir.x, y2: heir.y, life: .6, max: .6, col: '#d4c4ff'});
    text(S, heir.x, heir.y - .6, 'Miras', '#c9b4ff', 1.2);
  }
  return v;
};
TD.clearObstacle = function (S, o) {
  const i = S.obstacles.indexOf(o); if (i < 0 || S.over || S.gold < o.cost) return false;
  S.gold -= o.cost; S.obstacles.splice(i, 1);
  if (o.gold) { S.gold += o.gold; S.stats.gold += o.gold; text(S, o.x, o.y - .3, '+' + o.gold, '#ffd25e', 1.3); burst(S, o.x, o.y, '#ffd25e', 22, 1.3); ev(S, 'sfx', {n: 'chest'}); }
  else { burst(S, o.x, o.y, '#8a7f70', 16); ev(S, 'sfx', {n: 'dig'}); }
  return true;
};
TD.streakBonus = (S, n) => Math.round((5 + S.L * .45) * Math.min(n, 5));
function launchWave(S) {
  if (S.wave >= S.waves.length) return;
  if (S.wave > 0) {
    adaptStep(S);
    if (S.waveLeaks === 0) { S.streak++; S.stats.perfect++; S.stats.bestStreak = Math.max(S.stats.bestStreak, S.streak); const b = TD.streakBonus(S, S.streak); S.gold += b; S.stats.gold += b; ev(S, 'streak', {n: S.streak, gold: b}); }
    S.waveLeaks = 0;
    if (S.spells.forget.cd > 0) S.spells.forget.cd--;
  }
  const w = S.wave;
  for (const g of S.waves[w]) S.groups.push({type: g.type, left: g.count, iv: g.iv, path: g.path, timer: g.delay, w, mid: g.mid});
  S.wave++; S.countdown = -1;
  for (const t of S.towers) { const st = TD.stats(t); if (st.waveGold) { S.gold += st.waveGold; text(S, t.x, t.y - .5, '+' + st.waveGold, '#ffd25e', 1.2); } }
  S.gold += Math.round(8 + S.L * .35);
  ev(S, 'sfx', {n: 'horn'}); ev(S, 'wave', {w: S.wave});
  if (S.waves[w].some(g => TD.ENEMIES[g.type].boss)) ev(S, 'bosswave', {});
}
TD.callWave = function (S) {
  if (S.over) return false;
  if (S.wave === 0) { launchWave(S); return true; }
  if (S.countdown > 0) { const b = Math.ceil(S.countdown) * 2; S.gold += b; text(S, COLS / 2, 1.2, 'Erken çağrı +' + b, '#ffd25e', 1.4); launchWave(S); return true; }
  return false;
};
TD.forgetReady = S => S.L >= TD.SPELLS.forget.unlock && S.adaptOn && S.spells.forget.cd <= 0 && TD.ELEM_ORDER.some(e => S.adapt[e] > 0);
TD.castSpell = function (S, k, x, y) {
  const sp = S.spells[k]; if (!sp || S.over) return false;
  if (k === 'forget') {
    if (!TD.forgetReady(S)) return false;
    const top = TD.ELEM_ORDER.slice().sort((a, b) => S.adapt[b] - S.adapt[a]).slice(0, 2);
    for (const e of top) S.adapt[e] = Math.max(0, S.adapt[e] - 2);
    sp.cd = has(S, 'quick') ? 3 : TD.SPELLS.forget.waves; S.stats.spells++;
    for (const en of S.enemies) stun(en, .6);
    S.fx.push({k: 'ring', x: COLS / 2, y: ROWS / 2, r: 9, life: 1, max: 1, col: '#d4c4ff', w: 8}); S.shake = .3;
    ev(S, 'forget', {els: top}); ev(S, 'sfx', {n: 'warp'});
    return true;
  }
  if (sp.cd > 0) return false;
  sp.cd = TD.spellCd(S, k); S.stats.spells++;
  if (k === 'meteor') {
    S.fx.push({k: 'meteor', x, y, life: .6, max: .6});
    const dm = (110 + S.L * 22) * (1 + .1 * upR(S, 'spell'));
    S.pending.push({t: .6, f: () => { boom(S, x, y, TD.SPELLS.meteor.r, dm, {pierce: true}); for (const e of S.enemies) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 < 2.25) e.revealT = 2; S.zones.push({k: 'fire', x, y, r: 1, dps: 20 + S.L * 2, t: 3, max: 3}); S.fx.push({k: 'flash', x, y, r: 1.6, life: .3, max: .3, col: '#ffd08a'}); S.fx.push({k: 'ring', x, y, r: 1.5, life: .5, max: .5, col: '#ff7a45', w: 6}); burst(S, x, y, '#ff9a5a', 30, 1.8); S.shake = .5; ev(S, 'sfx', {n: 'bigboom'}); }});
    ev(S, 'sfx', {n: 'whoosh'});
  } else {
    const r = TD.SPELLS.freeze.r;
    for (const e of S.enemies.slice()) if (!e.dead && (e.x - x) ** 2 + (e.y - y) ** 2 <= r * r) { stun(e, 3); e.frozenT = e.d.boss ? .9 : 3; hurt(S, e, 15 + S.L * 2, {pierce: true}); }
    S.zones.push({k: 'ice', x, y, r, dps: 0, t: 3, max: 3}); burst(S, x, y, '#e6fbff', 30, 1.4); ev(S, 'sfx', {n: 'freeze'});
  }
  return true;
};
TD.cycleMode = t => { t.mode = (t.mode + 1) % 4; };

/* ---------- görevler ---------- */
TD.leanLimit = L => 9 + Math.floor(L / 12);
TD.missionDone = function (S) {
  const m = S.mission; if (!m || !S.win) return false;
  const tiers = S.towers.map(t => TD.bestMem(t).tier);
  if (m === 'master') return tiers.some(k => k >= 3) || S.stats.memMaster;
  if (m === 'veteran3') return tiers.filter(k => k >= 2).length >= 3;
  if (m === 'diverse') return S.stats.maxElems >= 4;
  if (m === 'cap') return S.stats.maxAdapt <= 2;
  if (m === 'streak5') return S.stats.bestStreak >= 5;
  if (m === 'lean') return S.stats.built <= TD.leanLimit(S.L);
  if (m === 'nosell') return S.stats.sold === 0;
  if (m === 'nospell') return S.stats.spells === 0;
  return false;
};
TD.missionText = (L, m) => m === 'lean' ? 'En fazla ' + TD.leanLimit(L) + ' kule kurarak kazan.' : TD.MISSIONS[m].desc;

/* ---------- ana adım ---------- */
TD.step = function (S, dt) {
  if (S.over) return;
  S.t += dt; S.stats.time += dt;
  if (S.shake > 0) S.shake -= dt;
  for (const k of ['meteor', 'freeze']) if (S.spells[k].cd > 0) S.spells[k].cd -= dt;
  for (const p of S.pending) { p.t -= dt; if (p.t <= 0 && !p.done) { p.done = 1; p.f(); } }
  S.pending = S.pending.filter(p => !p.done);
  for (const g of S.groups) {
    g.timer -= dt;
    while (g.timer <= 0 && g.left > 0) { const p = g.path === -1 ? S.paths[S.pc++ % S.paths.length] : S.paths[g.path % S.paths.length]; const e = mkEnemy(S, g.type, p, g.w, 0, g.mid); if (e.d.boss) ev(S, 'banner', {s: e.d.name + ' geldi!'}); g.left--; g.timer += g.iv; }
  }
  S.groups = S.groups.filter(g => g.left > 0);
  if (S.wave > 0 && S.wave < S.waves.length && !S.groups.length && S.countdown < 0) S.countdown = 15;
  if (S.countdown > 0) { S.countdown -= dt; if (S.countdown <= 0) launchWave(S); }
  /* destek, görünürlük, hafıza hızı */
  const tot = S.towers.filter(t => TD.kindOf(t) === 'support' && t.buildT <= 0 && !(t.disabled > 0));
  for (const t of S.towers) { t.buff = 1; t.haste = 1; t.memBoost = 1; }
  for (const s of tot) { const st = TD.stats(s), r2 = st.rng * st.rng + .01; for (const t of S.towers) if (t !== s && d2(t, s) <= r2) { t.buff = Math.max(t.buff, 1 + st.buff); t.memBoost = 1.5; if (st.haste) t.haste = Math.max(t.haste, 1 + st.haste); } }
  const seers = S.towers.filter(t => TD.tierOf(t, 'spirit') >= 2);
  for (const e of S.enemies) {
    if (!e.d.stealth) continue;
    e.revealed = e.revealT > 0 || (S.hero && S.hero.dead <= 0 && d2(e, S.hero) < 2.25) || tot.some(t => d2(t, e) <= TD.stats(t).rng ** 2) || seers.some(t => d2(t, e) <= TD.rangeOf(S, t) ** 2);
  }
  for (const e of S.enemies) if (!e.dead) enemyStep(S, e, dt);
  if (S.hero) heroStep(S, S.hero, dt);
  for (const t of S.towers) towerStep(S, t, dt);
  for (const s of S.shots) shotStep(S, s, dt);
  S.shots = S.shots.filter(s => !s.done);
  for (const z of S.zones) { z.t -= dt; if (z.dps && !z.hostile) for (const e of S.enemies) if (!e.dead && !e.d.fly && !e.burrowed && (e.x - z.x) ** 2 + (e.y - z.y) ** 2 <= z.r * z.r) hurt(S, e, z.dps * dt, {pierce: true, dot: true, src: z.src}); }
  S.zones = S.zones.filter(z => z.t > 0);
  for (const f of S.fx) { f.life -= dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += f.g * dt; } }
  S.fx = S.fx.filter(f => f.life > 0);
  for (const e of S.enemies) if (e.frozenT > 0) e.frozenT -= dt;
  S.enemies = S.enemies.filter(e => !e.dead);
  for (const x of S.texts) { x.life -= dt; x.y -= dt * .7; }
  S.texts = S.texts.filter(x => x.life > 0); if (S.texts.length > 80) S.texts.splice(0, S.texts.length - 80);
  if (S.lastStand && S.lives > S.maxLives * .25) S.lastStand = false;
  if (S.lives <= 0) { S.over = true; S.win = false; ev(S, 'end', {win: false}); }
  else if (S.wave >= S.waves.length && !S.groups.length && !S.enemies.length && !S.pending.length) {
    if (S.waveLeaks === 0) { S.streak++; S.stats.perfect++; S.stats.bestStreak = Math.max(S.stats.bestStreak, S.streak); }
    S.stats.memMaster = S.towers.some(t => TD.bestMem(t).tier >= 3) || S.stats.memMaster;
    S.over = true; S.win = true; S.missionOk = TD.missionDone(S); ev(S, 'end', {win: true});
  }
};
TD.starsFor = S => { const f = S.lives / S.maxLives; return f >= .9 ? 3 : f >= .5 ? 2 : 1; };
})(TD);
