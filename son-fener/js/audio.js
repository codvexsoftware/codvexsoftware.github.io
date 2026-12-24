/* Son Fener — ses efektleri ve prosedürel müzik (WebAudio) */
(function (TD) {
const A = TD.A = {sfx: true, music: true};
let ac = null, master = null, musicBus = null, sfxBus = null, timer = 0, step = 0, nextT = 0, scale = null;
const last = {};

A.unlock = function () {
  try {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = A.music ? .5 : 0; musicBus.connect(master);
      const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0);
    }
    if (ac.state !== 'running') ac.resume();
  } catch (e) {}
};
A.setMusic = on => { A.music = on; if (musicBus) musicBus.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .3); };
A.setSfx = on => { A.sfx = on; };

function tone(f1, f2, d, type, v, bus, when) {
  const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + d + .03);
}
let noiseBuf = null;
function noise(d, v, f, q) {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(Math.max(60, f * .2), t + d); fl.Q.value = q || 1;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + d + .05);
}
const SFX = {
  thorn: () => tone(900, 1300, .04, 'triangle', .03),
  snipe: () => { tone(1800, 400, .12, 'square', .03); noise(.08, .08, 3000); },
  mortar: () => { tone(160, 60, .18, 'sine', .14); noise(.1, .05, 800); },
  boom: () => { noise(.35, .2, 900); tone(90, 40, .3, 'sine', .14); },
  bigboom: () => { noise(.8, .4, 1200); tone(70, 30, .7, 'sine', .25); },
  frost: () => tone(1600, 900, .09, 'sine', .035),
  freeze: () => { tone(2000, 600, .5, 'triangle', .06); noise(.4, .06, 6000, 4); },
  zap: () => { tone(300, 1800, .09, 'sawtooth', .035); noise(.06, .05, 5000); },
  beam: () => tone(640, 660, .06, 'sine', .012),
  glob: () => tone(220, 520, .12, 'sine', .05),
  pop: () => tone(520, 200, .07, 'square', .022),
  build: () => { tone(400, 820, .12, 'triangle', .08); noise(.12, .05, 1500); },
  up: () => { tone(523, 784, .12, 'triangle', .07); setTimeout(() => ac && tone(784, 1046, .18, 'triangle', .07), 90); },
  master: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => ac && tone(f, f, .3, 'triangle', .07), i * 80)); },
  sell: () => tone(900, 500, .12, 'square', .03),
  leak: () => { tone(220, 90, .35, 'sawtooth', .07); },
  horn: () => { tone(196, 196, .55, 'sawtooth', .04); tone(294, 294, .55, 'triangle', .05); },
  chest: () => { [784, 988, 1318].forEach((f, i) => setTimeout(() => ac && tone(f, f, .2, 'square', .04), i * 70)); },
  dig: () => noise(.25, .1, 600),
  step: () => tone(500, 700, .05, 'triangle', .03),
  nova: () => { tone(300, 1500, .4, 'triangle', .08); noise(.4, .1, 4000); },
  summon: () => tone(200, 600, .35, 'sawtooth', .03),
  warp: () => tone(900, 150, .4, 'sine', .07),
  roar: () => { noise(.9, .18, 500, 3); tone(110, 70, .8, 'sawtooth', .08); },
  douse: () => noise(.4, .1, 400),
  whoosh: () => noise(.6, .08, 2500),
  bossdie: () => { noise(1.2, .3, 700); tone(160, 30, 1.2, 'sawtooth', .1); },
  win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => ac && tone(f, f, .5, 'triangle', .08), i * 120)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => ac && tone(f, f * .97, .6, 'triangle', .07), i * 220)); },
  click: () => tone(700, 900, .04, 'triangle', .04)
};
A.play = function (n) {
  if (!A.sfx || !ac || ac.state !== 'running' || !SFX[n]) return;
  const t = ac.currentTime; if (last[n] && t - last[n] < (n === 'beam' ? .25 : .055)) return; last[n] = t;
  try { SFX[n](); } catch (e) {}
};

/* müzik: biyoma göre değişen yumuşak akorlar ve arpej */
const SCALES = [[0, 2, 3, 5, 7, 8, 10], [0, 1, 4, 5, 7, 8, 10], [0, 2, 3, 7, 8], [0, 1, 3, 5, 6, 8, 10], [0, 2, 3, 6, 7, 9, 10]];
A.startMusic = function (bi) {
  A.stopMusic(); if (!ac) return;
  const root = TD.BIOMES[bi] ? TD.BIOMES[bi].root : 220, sc = SCALES[bi] || SCALES[0];
  scale = {root, sc, bi}; step = 0; nextT = ac.currentTime + .1;
  timer = setInterval(tick, 120);
};
A.menuMusic = () => A.startMusic(4);
A.stopMusic = () => { clearInterval(timer); timer = 0; };
const note = (deg, oct) => { const s = scale.sc, n = s.length, i = ((deg % n) + n) % n, o = Math.floor(deg / n); return scale.root * Math.pow(2, (s[i] + 12 * (o + (oct || 0))) / 12); };
function tick() {
  if (!ac || !scale || ac.state !== 'running') return;
  const beat = .32;
  while (nextT < ac.currentTime + .4) {
    const bar = Math.floor(step / 16), pos = step % 16, prog = [0, 5, 3, 4][bar % 4];
    if (pos === 0) for (const d of [0, 2, 4]) { const f = note(prog + d, -1); tone(f, f, beat * 15, 'triangle', .022, musicBus, nextT); }
    if (pos === 0 || pos === 8) { const f = note(prog, -2); tone(f, f, beat * 7, 'sine', .05, musicBus, nextT); }
    const pat = [0, 2, 4, 7, 4, 2, 5, 4];
    if (pos % 2 === 0 && (step * 7919 % 5) !== 0) { const f = note(prog + pat[(pos / 2 + bar) % 8], 1); tone(f, f, beat * 1.5, 'sine', .018, musicBus, nextT); }
    nextT += beat / 2; step++;
  }
}
})(TD);
