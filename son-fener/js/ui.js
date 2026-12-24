/* Son Fener — arayüz, menüler, giriş ve döngü (v5: Hafıza Savaşı, 100 bölüm) */
(function (TD) {
const $ = id => document.getElementById(id);
const R = TD.R, A = TD.A, N = TD.NLEVELS;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const FAMCOL = {swarm: '#ff9fc4', armor: '#8fb3c6', wing: '#8a84b8', spirit: '#b8a6ea', mystic: '#e0a0de'};

/* ---------- kayıt ---------- */
const KEY = 'sonfener3';
const defaults = () => ({v: 3, stars: Array(N).fill(0), crowns: Array(N).fill(0), miss: Array(N).fill(0), up: {}, seen: {}, set: {sfx: true, music: true, nums: false, shake: true, weather: true}, tut: {}, legacy: 0, best: {streak: 0, masters: 0}});
let P = defaults();
function loadP(d) {
  let x = d && d.v === 3 ? d : null;
  if (!x) { try { x = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} }
  const p = defaults();
  if (x && Array.isArray(x.stars)) {
    for (let i = 0; i < N; i++) { p.stars[i] = Math.min(3, +x.stars[i] || 0); p.crowns[i] = +(x.crowns && x.crowns[i]) ? 1 : 0; p.miss[i] = +(x.miss && x.miss[i]) ? 1 : 0; }
    if (x.up && typeof x.up === 'object') for (const u of TD.UPGRADES) { const r = +x.up[u.id] || 0; if (r > 0) p.up[u.id] = Math.min(TD.UP_MAX, r); }
    if (x.seen && typeof x.seen === 'object') for (const k in x.seen) if (TD.ENEMIES[k]) p.seen[k] = 1;
    if (x.set && typeof x.set === 'object') for (const k in p.set) if (typeof x.set[k] === 'boolean') p.set[k] = x.set[k];
    if (x.tut && typeof x.tut === 'object') for (const k in x.tut) p.tut[k] = 1;
    p.legacy = Math.max(0, Math.min(200, +x.legacy || 0));
    if (x.best) { p.best.streak = +x.best.streak || 0; p.best.masters = +x.best.masters || 0; }
  } else {
    /* eski sürümden geçiş: ayarlar, ansiklopedi ve kazanılmış özler korunur */
    try { const o = JSON.parse(localStorage.getItem('sonfener2') || 'null'); if (o && Array.isArray(o.stars)) { p.legacy = o.stars.reduce((a, b) => a + (+b || 0), 0) + 2 * (o.crowns || []).reduce((a, b) => a + (+b || 0), 0); if (o.set) for (const k in p.set) if (typeof o.set[k] === 'boolean') p.set[k] = o.set[k]; if (o.seen) for (const k in o.seen) if (TD.ENEMIES[k]) p.seen[k] = 1; p.tut.old = 1; } } catch (e) {}
  }
  P = p;
  while (essFree() < 0) { const u = TD.UPGRADES.find(u => P.up[u.id]); if (!u) break; P.up[u.id]--; if (!P.up[u.id]) delete P.up[u.id]; }
}
function saveP() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
const unlocked = L => L === 1 || P.stars[L - 2] > 0;
const sum = a => a.reduce((x, y) => x + y, 0);
const essEarned = () => sum(P.stars) + sum(P.miss) + 2 * sum(P.crowns) + P.legacy;
const essSpent = () => TD.UPGRADES.reduce((a, u) => { let s = 0; for (let i = 0; i < (P.up[u.id] || 0); i++) s += u.cost[i]; return a + s; }, 0);
const essFree = () => essEarned() - essSpent();
const nextLevel = () => { for (let i = 1; i <= N; i++) if (unlocked(i) && !P.stars[i - 1]) return i; let m = 1; for (let i = 1; i <= N; i++) if (unlocked(i)) m = i; return m; };

/* ---------- ekranlar ---------- */
const SCREENS = ['title', 'map', 'upg', 'codex', 'game'];
let G = null;
function go(id) {
  if (id !== 'game') { G = null; hideOv(); if (P.set.music && touched) A.menuMusic(); }
  SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== id));
  if (id === 'title') renderTitle();
  if (id === 'map') renderMap();
  if (id === 'upg') renderUpg();
  if (id === 'codex') renderCodex();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; firstTouch(); A.play('click'); go(b.dataset.go); });
let touched = false;
function firstTouch() { A.unlock(); if (!touched) { touched = true; A.setSfx(P.set.sfx); A.setMusic(P.set.music); if (P.set.music && !G) A.menuMusic(); } }
document.addEventListener('pointerdown', firstTouch, true);
document.addEventListener('touchend', () => A.unlock(), true);

function renderTitle() {
  $('tStat').textContent = sum(P.stars) + ' / ' + N * 3 + ' yıldız · ' + sum(P.miss) + ' görev · ' + sum(P.crowns) + ' taç';
  const f = essFree(); $('essBadge').textContent = f + ' öz'; $('essBadge').classList.toggle('hidden', f <= 0);
  const any = P.stars.some(x => x), nx = nextLevel();
  $('bPlay').textContent = any ? 'Devam et · Bölüm ' + nx : 'Oyna';
}
$('bPlay').addEventListener('click', () => { firstTouch(); A.play('click'); if (P.stars.some(x => x)) go('map'); else brief(1); });
$('bUpg').addEventListener('click', () => { firstTouch(); A.play('click'); go('upg'); });
$('bCodex').addEventListener('click', () => { firstTouch(); A.play('click'); go('codex'); });
$('bSet').addEventListener('click', () => { firstTouch(); A.play('click'); settings(); });

function renderMap() {
  $('mapStars').textContent = '★ ' + sum(P.stars) + ' / ' + N * 3;
  const nx = nextLevel();
  $('levels').innerHTML = TD.BIOMES.map((b, bi) => {
    const lo = bi * 20 + 1, got = sum(P.stars.slice(lo - 1, lo + 19));
    return `<div class="band" style="--b:${b.band};--t:${b.txt}"><div class="in"><h2>${esc(b.name)}</h2><p>${esc(b.blurb)} Bölüm ${lo}–${lo + 19} · ${got} / 60 yıldız. Bölüm ${lo + 9}: ${esc(TD.ENEMIES[TD.BOSS_OF[bi]].name)} gölgesi, Bölüm ${lo + 19}: ${esc(TD.ENEMIES[TD.BOSS_OF[bi]].name)}.</p><div class="lv">${Array.from({length: 20}, (_, j) => {
      const L = lo + j, u = unlocked(L), st = P.stars[L - 1], boss = L % 10 === 0;
      return `<button data-l="${L}" ${u ? '' : 'disabled'} class="${boss ? 'boss' : ''} ${L === nx ? 'next' : ''}" aria-label="Bölüm ${L}"><b>${L}</b>${u ? `<span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span>` : '<small>Kilitli</small>'}<span class="flags">${P.miss[L - 1] ? '<i class="fm" title="Görev"></i>' : ''}${P.crowns[L - 1] ? '<i class="fc" title="Taç"></i>' : ''}</span></button>`;
    }).join('')}</div></div></div>`;
  }).join('');
  const n = $('levels').querySelector('.next'); if (n) setTimeout(() => n.scrollIntoView({block: 'center'}), 30);
}
$('levels').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (b && !b.disabled) { A.play('click'); brief(+b.dataset.l); } });

/* ---------- pencereler ---------- */
function showOv(html, after) { $('ovCard').innerHTML = html; $('ov').classList.remove('hidden'); $('ovCard').scrollTop = 0; if (after) after($('ovCard')); }
function hideOv() { $('ov').classList.add('hidden'); }
let ovHandler = null;
$('ov').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; firstTouch(); A.play('click'); if (ovHandler) ovHandler(b.dataset.a, b); });
$('ov').addEventListener('change', e => { if (ovHandler) ovHandler('toggle', e.target); });
function iconInto(root) {
  root.querySelectorAll('[data-ei]').forEach(el => el.prepend(R.enemyIcon(el.dataset.ei, +el.dataset.sz || 44)));
  root.querySelectorAll('[data-ti]').forEach(el => el.prepend(R.towerIcon(el.dataset.ti, +el.dataset.lv || 0, el.dataset.br === undefined ? null : +el.dataset.br, +el.dataset.sz || 44)));
}
const modChips = mods => mods.map(m => `<div class="mod"><b>${esc(TD.MODS[m].name)}</b> ${esc(TD.MODS[m].desc)}</div>`).join('');

function brief(L) {
  const lv = TD.LEVELS[L - 1], b = TD.BIOMES[lv.w], waves = TD.genWaves(L, false);
  const types = [...new Set(waves.flat().map(g => g.type))];
  const fresh = types.filter(k => TD.ENEMIES[k].from === L || TD.ENEMIES[k].boss);
  const towers = TD.TOWER_ORDER.filter(k => TD.TOWERS[k].unlock === L);
  const canHard = P.stars[L - 1] > 0; let hard = false;
  const adaptNote = L >= TD.UNLOCK.adapt ? `<p class="small">Gölge bu bölümde bir elemente en fazla <b>${TD.ADAPT.maxByWorld[lv.w]}</b> seviye uyum sağlar (seviye başına %${Math.round(TD.ADAPT.perLevel * 100)} direnç).</p>` : '';
  const draw = () => showOv(`<h2>${esc(lv.name)}</h2><div class="sub">Bölüm ${L} · ${esc(b.name)}${L % 10 === 0 ? ' · Boss' : ''}</div>
    <p>${waves.length} dalga, ${lv.paths.length > 1 ? lv.paths.length + ' ayrı giriş' : 'tek giriş'}. Düşmanlar: ${types.filter(k => !TD.ENEMIES[k].boss).map(k => esc(TD.ENEMIES[k].name)).join(', ')}.</p>
    ${fresh.length || towers.length ? `<div class="newE">${fresh.map(k => `<div data-ei="${k}">${esc(TD.ENEMIES[k].name)}</div>`).join('')}${towers.map(k => `<div data-ti="${k}">Yeni: ${esc(TD.TOWERS[k].short)}</div>`).join('')}</div>` : ''}
    ${lv.mods.length ? `<div class="mods">${modChips(lv.mods)}</div>` : ''}
    ${lv.mission ? `<div class="mission${P.miss[L - 1] ? ' done' : ''}"><b>Görev: ${esc(TD.MISSIONS[lv.mission].name)}</b> ${esc(TD.missionText(L, lv.mission))}${P.miss[L - 1] ? ' Tamamlandı.' : ' +1 öz.'}</div>` : ''}
    ${adaptNote}
    <div class="seg"><button data-a="n" class="${hard ? '' : 'on'}">Normal</button><button data-a="h" class="${hard ? 'on' : ''}" ${canHard ? '' : 'disabled'}>Kahraman</button></div>
    <p class="small">${canHard ? (hard ? 'Düşmanlar %30 güçlü ve kalabalık, fenerin 10 ışığı var. Kazanırsan taç (+2 öz).' : 'Kalan ışığa göre 1–3 yıldız; her yıldız 1 öz.') : 'Kahraman zorluğu bu bölümü Normal\'de geçince açılır.'}</p>
    <button class="pri" data-a="go">Başla</button><button data-a="x">Vazgeç</button>`, iconInto);
  ovHandler = a => { if (a === 'n') { hard = false; draw(); } else if (a === 'h') { hard = true; draw(); } else if (a === 'go') startLevel(L, hard); else if (a === 'x') hideOv(); };
  draw();
}
function settings(inGame) {
  const rows = [['sfx', 'Ses efektleri'], ['music', 'Müzik'], ['nums', 'Hasar sayıları'], ['shake', 'Ekran sarsıntısı'], ['weather', 'Hava efektleri']];
  let arm = false;
  const draw = () => showOv(`<h2>Ayarlar</h2><div style="margin:10px 0">${rows.map(([k, n]) => `<label class="tog"><span>${n}</span><input type="checkbox" id="set-${k}" data-k="${k}" ${P.set[k] ? 'checked' : ''}></label>`).join('')}</div>
    ${inGame ? '' : `<button data-a="reset" style="background:${arm ? 'var(--rose)' : 'var(--card2)'}">${arm ? 'Emin misin? Tüm ilerleme silinir' : 'İlerlemeyi sıfırla'}</button>`}
    <button class="pri" data-a="close">${inGame ? 'Geri' : 'Kapat'}</button>`);
  ovHandler = (a, el) => {
    if (a === 'toggle') { const k = el.dataset.k; P.set[k] = el.checked; saveP(); if (k === 'sfx') A.setSfx(el.checked); if (k === 'music') { A.setMusic(el.checked); if (el.checked) { if (G) A.startMusic(G.S.bi); else A.menuMusic(); } else A.stopMusic(); } if (k === 'nums' && G) G.S.nums = el.checked; }
    else if (a === 'reset') { if (!arm) { arm = true; draw(); } else { const s = P.set; P = defaults(); P.set = s; saveP(); hideOv(); renderTitle(); } }
    else if (a === 'close') { if (inGame) pauseMenu(); else hideOv(); }
  };
  draw();
}

/* ---------- gelişim ---------- */
function renderUpg() {
  const f = essFree(); $('essNum').textContent = f;
  $('essInfo').textContent = 'Fener Özü. Yıldız 1, görev 1, taç 2 öz verir.' + (P.legacy ? ' Eski sürümden ' + P.legacy + ' öz aktarıldı.' : '') + ' Toplam kazanılan: ' + essEarned() + '.';
  $('ugrid').innerHTML = TD.UPGRADES.map(u => {
    const r = P.up[u.id] || 0, mx = r >= TD.UP_MAX, c = mx ? 0 : u.cost[r];
    return `<div class="uc ${mx ? 'max' : ''}"><h3>${esc(u.name)}</h3><p>${esc(u.desc)} · ${r}/${TD.UP_MAX}</p><div class="pips">${Array.from({length: TD.UP_MAX}, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</div><button data-u="${u.id}" class="${mx ? '' : 'pri'}" ${mx || f < c ? 'disabled' : ''}>${mx ? 'Tamamlandı' : c + ' öz ile al'}</button></div>`;
  }).join('');
}
$('ugrid').addEventListener('click', e => { const b = e.target.closest('button[data-u]'); if (!b || b.disabled) return; const u = TD.UPGRADES.find(x => x.id === b.dataset.u), r = P.up[u.id] || 0; if (r < TD.UP_MAX && essFree() >= u.cost[r]) { P.up[u.id] = r + 1; saveP(); A.play('master'); renderUpg(); } });
$('bReset').addEventListener('click', () => { P.up = {}; saveP(); A.play('sell'); renderUpg(); });

/* ---------- ansiklopedi ve nasıl oynanır ---------- */
let codexTab = 'h';
function statLine(type, st) {
  const D = TD.TOWERS[type], k = st.kind || D.kind, a = [];
  if (k === 'support') { a.push('Hasar +%' + Math.round(st.buff * 100)); if (st.haste) a.push('Hız +%' + Math.round(st.haste * 100)); if (st.goldKill) a.push('+' + st.goldKill + ' altın/ölüm'); a.push('Menzil ' + st.rng, 'Öğrenme +%50'); return a.join(' · '); }
  if (k === 'aura') return 'Yavaşlatma %' + Math.round(st.slow * 100) + ' · Zırh -%' + Math.round(st.shred * 100) + ' · ' + st.dps + '/sn · Menzil ' + st.rng;
  if (k === 'beam') { a.push(st.dps + '/sn (x' + st.ramp + "'e kadar)"); if (st.beams) a.push(st.beams + ' ışın'); }
  else a.push('Hasar ' + st.dmg + (st.multi ? ' x' + st.multi : '') + (st.cluster ? ' x' + st.cluster : ''));
  a.push('Menzil ' + st.rng); if (st.rate) a.push('Hız ' + st.rate + '/sn'); if (st.aoe) a.push('Alan ' + st.aoe); if (st.slow) a.push('Yavaş %' + Math.round(st.slow * 100)); if (st.chain) a.push('Zincir ' + st.chain); if (st.poison) a.push('Zehir ' + st.poison.dps + '/sn'); if (st.crit) a.push('Kritik %' + Math.round(st.crit * 100));
  return a.join(' · ');
}
function howTo() {
  const fam = TD.FAM_ORDER.map(f => `<div class="cc"><h3 style="color:${FAMCOL[f]}">${esc(TD.FAMILIES[f].name)}</h3><div class="meta">Uzman perki: ${esc(TD.FAMILIES[f].perk)}</div><p>${esc(TD.FAMILIES[f].desc)}</p><p>${Object.keys(TD.ENEMIES).filter(k => TD.ENEMIES[k].fam === f && !TD.ENEMIES[k].minion && !TD.ENEMIES[k].boss).map(k => esc(TD.ENEMIES[k].name)).join(', ')}</p></div>`).join('');
  return `<div class="cc wide"><h3>Hafıza Savaşı</h3><p>Son Fener'de iki hafıza birbirine karşı yarışır. <b>Kuleler</b> öldürdükleri düşman ailelerinden öğrenir ve o aileye karşı güçlenir. <b>Gölge</b> ise seni izler: bir dalgada hasarının üçte birinden fazlasını tek bir elemente yüklersen, Gölge sonraki dalgalarda o elemente direnç kazanır.</p></div>
  <div class="cc wide"><h3>Kule hafızası</h3><p>Bir kule aynı aileden ${TD.MEM_TIERS[1]} düşman öldürünce <b>Tanıdık</b> (+%15), ${TD.MEM_TIERS[2]} öldürünce <b>Uzman</b> (+%35 ve aileye özel perk), ${TD.MEM_TIERS[3]} öldürünce <b>Usta Avcı</b> (+%60 ve her öldürmede +1 altın) olur. Totem'in yanındaki kuleler %50 daha hızlı öğrenir. Bir kuleyi satarsan hafızasının yarısı en yakın aynı tür kuleye <b>miras</b> kalır, aksi halde kaybolur.</p></div>
  <div class="cc wide"><h3>Gölge'nin uyumu</h3><p>Her elementin (${TD.ELEM_ORDER.map(e => TD.ELEMENTS[e].name + ' = ' + TD.ELEMENTS[e].of).join(', ')}) 0'dan başlayan bir uyum seviyesi var. Her seviye o elementin hasarını %${Math.round(TD.ADAPT.perLevel * 100)} azaltır. Bir dalgada hasarının %8'inden azını alan elementleri Gölge yavaşça unutur. Gölge bir elementte 2. seviyeye ulaşınca hiç öğrenmediği elementler <b>kör nokta</b> olur ve %15 fazla hasar alır. <b>Unutuş Çanı</b> (Bölüm ${TD.SPELLS.forget.unlock}) en güçlü iki uyumu 2 seviye geriletir, ${TD.SPELLS.forget.waves} dalgada bir çalar.</p></div>
  <div class="cc wide"><h3>Kazanç ve kayıp</h3><p>Hiç ışık kaçırmadığın her dalga <b>kusursuz</b> sayılır. Seri büyüdükçe dalga başına bonus altın artar, ilk kaçışta seri sıfırlanır. Fenerin ışığı %25'in altına düşerse <b>Son Direniş</b> başlar, kuleler %15 güçlenir. Erken çağrılan dalgalar kalan süre kadar altın kazandırır. Her bölüm kuralı bir zorluk getirir ve çoğu bir ödülle dengelenir.</p></div>
  ${fam}`;
}
function renderCodex() {
  for (const [id, k] of [['tabH', 'h'], ['tabE', 'e'], ['tabT', 't']]) $(id).classList.toggle('on', codexTab === k);
  if (codexTab === 'h') { $('cgrid').innerHTML = howTo(); return; }
  if (codexTab === 'e') {
    const list = Object.keys(TD.ENEMIES).filter(k => !TD.ENEMIES[k].minion);
    $('cgrid').innerHTML = list.map(k => { const d = TD.ENEMIES[k], s = P.seen[k]; return `<div class="cc ${s ? '' : 'unk'}" data-ei="${k}" data-sz="64"><h3>${s ? esc(d.name) : '???'}</h3><div class="meta">${d.boss ? 'Boss · Bölüm ' + ((TD.BOSS_OF.indexOf(k) + 1) * 20) : 'Bölüm ' + d.from + "'den itibaren"} · ${esc(TD.FAMILIES[d.fam].name)}</div><p>${s ? esc(d.info) + ' Can ' + d.hp + ', hız ' + d.sp + ', fenerden ' + d.lives + ' ışık götürür.' : 'Henüz karşılaşmadın.'}</p></div>`; }).join('');
    $('cgrid').querySelectorAll('[data-ei]').forEach(el => { const c = R.enemyIcon(el.dataset.ei, 64); if (!P.seen[el.dataset.ei]) c.style.filter = 'brightness(0) opacity(.35)'; el.prepend(c); });
  } else {
    $('cgrid').innerHTML = TD.TOWER_ORDER.map(k => { const D = TD.TOWERS[k], el = TD.ELEM_OF[k]; return `<div class="cc" data-ti="${k}" data-lv="2" data-sz="64"><h3>${esc(D.name)}</h3><div class="meta">${D.cost} altın · Bölüm ${D.unlock}${el ? ' · ' + TD.ELEMENTS[el].name : ' · element yok'}</div><p>${esc(D.desc)}</p><p>${statLine(k, D.lv[2])} (III)</p><div class="brs">${D.br.map(b => `<b>${esc(b.name)}</b>: ${esc(b.desc)}`).join('<br>')}</div></div>`; }).join('');
    iconInto($('cgrid'));
  }
}
$('tabH').addEventListener('click', () => { codexTab = 'h'; renderCodex(); });
$('tabE').addEventListener('click', () => { codexTab = 'e'; renderCodex(); });
$('tabT').addEventListener('click', () => { codexTab = 't'; renderCodex(); });

/* ---------- oyun ---------- */
const stage = $('stage'), cv = $('cv');
R.init(cv);
const ro = new ResizeObserver(() => { const r = stage.getBoundingClientRect(); R.resize(r.width, r.height); });
ro.observe(stage);

function startLevel(L, hard) {
  firstTouch(); hideOv(); go('game');
  const S = TD.newGame(L, {hard, up: P.up, nums: P.set.nums});
  G = {S, L, hard, sel: null, preview: null, previewBr: null, aim: null, speed: 1, paused: false, sellArm: false, hint: null, tut: 0, live: {}, memToasts: 0};
  const r = stage.getBoundingClientRect(); R.resize(r.width, r.height); R.setLevel(S);
  $('bSpeed').textContent = '1x'; $('bossBar').classList.add('hidden'); $('banner').classList.remove('on');
  renderPanel(); hud(true); renderStrip(true);
  if (P.set.music) A.startMusic(S.bi);
  toastQ.length = 0; $('toast').classList.remove('on');
  const lv = TD.LEVELS[L - 1];
  if (L === 1 && !P.tut.t1) { G.tut = 1; G.hint = suggestCell(S); toast('Yolun yanındaki parlayan kareye dokun.', 0); return; }
  if (P.tut.old && !P.tut.v5) { toast('Son Fener artık 100 bölüm ve Hafıza Savaşı ile geldi. Eski özlerin Gelişim Ağacı\'na aktarıldı.', 6000); P.tut.v5 = 1; saveP(); }
  if (L === TD.UNLOCK.hero && !P.tut.hero) { toast('Yeni: ' + TD.HERO.name + '. Ona dokun, sonra haritada bir yere dokun. Yolda durursa iki düşmanı tutar.', 7000); P.tut.hero = 1; }
  if (L === TD.UNLOCK.adapt && !P.tut.adapt) { toast('Gölge artık seni izliyor! Bir elemente fazla yüklenirsen ona direnç kazanır. Sağ üstteki şeride dokun.', 8000); P.tut.adapt = 1; }
  if (L === TD.UNLOCK.branches && !P.tut.br) { toast('Uzmanlıklar açıldı: III. seviyedeki kuleye dokun ve iki yoldan birini seç.', 7000); P.tut.br = 1; }
  if (L === TD.SPELLS.forget.unlock && !P.tut.forget) { toast('Yeni: Unutuş Çanı. Gölge şeridine dokun; Gölge\'nin en güçlü iki uyumunu 2 seviye geriletir.', 7000); P.tut.forget = 1; }
  TD.TOWER_ORDER.forEach(k => { if (TD.TOWERS[k].unlock === L && L > 1) toast('Yeni kule: ' + TD.TOWERS[k].name + '. ' + TD.TOWERS[k].desc, 5500); });
  if (L === TD.UNLOCK.freeze) toast('Yeni büyü: Buz Mührü. Bir alandaki düşmanları 3 saniye dondurur.', 5000);
  if (lv.mods.length) toast('Kural: ' + lv.mods.map(m => TD.MODS[m].name + ' (' + TD.MODS[m].desc + ')').join(' · '), 6000);
  if (S.arsenal) toast('Bu bölümde kullanılabilen kuleler: ' + S.arsenal.map(k => TD.TOWERS[k].short).join(', ') + '.', 5000);
  if (L % 10 === 0) toast('Son dalgada ' + TD.ENEMIES[TD.BOSS_OF[lv.w]].name + (L % 20 === 10 ? ' gölgesi' : '') + ' geliyor. ' + TD.ENEMIES[TD.BOSS_OF[lv.w]].info, 6000);
  saveP();
}
function suggestCell(S) {
  let best = null, bs = -1;
  for (let c = 0; c < 9; c++) for (let r = 0; r < 15; r++) { if (TD.blockedCell(S, c, r)) continue; let v = 0; for (const k of S.pathCells) { const [pc, pr] = k.split(',').map(Number); if ((pc - c) ** 2 + (pr - r) ** 2 <= 6.25) v++; } if (v > bs) { bs = v; best = {c, r}; } }
  return best;
}

cv.addEventListener('pointerdown', ev => {
  if (!G || G.S.over || G.paused || ev.isPrimary === false) return;
  firstTouch();
  const rc = cv.getBoundingClientRect(), w = R.toWorld(ev.clientX - rc.left, ev.clientY - rc.top), S = G.S, h = S.hero;
  if (G.aim) { if (TD.castSpell(S, G.aim, w.x, w.y)) { G.aim = null; renderPanel(); } return; }
  const c = Math.floor(w.x), r = Math.floor(w.y);
  if (G.sel && G.sel.hero && h && h.dead <= 0) { if ((w.x - h.x) ** 2 + (w.y - h.y + .2) ** 2 >= .3) TD.heroMove(S, w.x, w.y); G.sel = null; G.preview = null; renderPanel(); return; }
  if (h && h.dead <= 0 && (w.x - h.x) ** 2 + (w.y - h.y + .2) ** 2 < .33) { G.sel = {hero: true}; G.preview = null; renderPanel(); A.play('click'); return; }
  G.preview = null; G.previewBr = null; G.sellArm = false;
  if (c < 0 || c >= TD.COLS || r < 0 || r >= TD.ROWS) G.sel = null;
  else {
    const t = S.towers.find(t => t.c === c && t.r === r), o = S.obstacles.find(o => o.c === c && o.r === r);
    if (t) G.sel = G.sel && G.sel.tower === t ? null : {tower: t};
    else if (o) G.sel = {obstacle: o};
    else if (S.pathCells.has(c + ',' + r)) G.sel = null;
    else if (S.water && S.water.has(c + ',' + r)) { G.sel = null; toast(S.bi === 3 ? 'Lav akıntısına kule kurulamaz.' : S.bi === 4 ? 'Boşluğa kule kurulamaz.' : S.bi === 2 ? 'Buz tutmuş göl kule taşımaz.' : 'Suya kule kurulamaz.', 1800); }
    else G.sel = G.sel && G.sel.cell && G.sel.cell.c === c && G.sel.cell.r === r ? null : {cell: {c, r}};
  }
  if (G.tut === 1 && G.sel && G.sel.cell) { G.tut = 2; toast('Diken Kulesi\'ne dokun: menzili görürsün. Bir kez daha dokununca kurulur.', 0); }
  A.play('click'); renderPanel();
});

/* ---------- Gölge şeridi ---------- */
function renderStrip(force) {
  const S = G.S, el = $('memStrip');
  if (!S.adaptOn) { el.classList.add('hidden'); return; }
  const key = TD.ELEM_ORDER.map(e => S.adapt[e]).join('') + (TD.forgetReady(S) ? 'f' : '') + S.spells.forget.cd;
  if (!force && G.live.strip === key) return; G.live.strip = key;
  el.classList.remove('hidden');
  const avail = TD.ELEM_ORDER.filter(e => S.L >= TD.TOWERS[Object.keys(TD.ELEM_OF).find(k => TD.ELEM_OF[k] === e)].unlock);
  el.innerHTML = `<span class="sh">Gölge</span>` + avail.map(e => { const lv = S.adapt[e], blind = TD.blindSpot(S, e); return `<span class="el${blind ? ' blind' : ''}" style="--c:${TD.ELEMENTS[e].col}" title="${esc(TD.ELEMENTS[e].name)}"><i></i>${lv ? '<b>' + lv + '</b>' : blind ? '<b>!</b>' : ''}</span>`; }).join('') + (S.L >= TD.SPELLS.forget.unlock ? `<span class="bell${TD.forgetReady(S) ? ' ready' : ''}">${TD.forgetReady(S) ? '♪' : S.spells.forget.cd}</span>` : '');
}
$('memStrip').addEventListener('click', () => { if (!G) return; firstTouch(); A.play('click'); G.sel = {shadow: true}; G.aim = null; renderPanel(); });

/* ---------- alt çubuk ve açılır pencere ---------- */
const COIN = '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px;margin-right:2px"><circle cx="12" cy="12" r="9.5" fill="#ffd36e" stroke="#e8a93a" stroke-width="2.5"/></svg>';
function renderPanel() { renderBar(); renderPop(); live(true); }
function renderBar() {
  const p = $('panel'); if (!G) { p.innerHTML = ''; return; }
  const S = G.S, hasHero = !!S.hero, fz = S.L >= TD.UNLOCK.freeze;
  p.innerHTML = `<div class="main ${hasHero ? '' : 'nh'}"><button class="wbtn" data-act="wave" id="bWave"><b id="wT"></b><small id="wS"></small></button>
    ${hasHero ? '<button class="hero" data-act="hero" id="bHero"><span id="hBtn">Nur</span><i class="hpb"><i id="hHp"></i></i></button>' : ''}
    <button class="met" data-act="sp" data-k="meteor" id="bSp-meteor" style="${G.aim === 'meteor' ? 'background:#fff;color:#5a2418' : ''}"><div class="cdm" id="cd-meteor"></div><span>Göktaşı</span><i id="t-meteor"></i></button>
    <button class="frz" data-act="sp" data-k="freeze" id="bSp-freeze" ${fz ? '' : 'disabled'} style="${G.aim === 'freeze' ? 'background:#fff;color:#1f4560' : ''}"><div class="cdm" id="cd-freeze"></div><span>Buz Mührü</span><i id="t-freeze">${fz ? '' : 'Bölüm ' + TD.UNLOCK.freeze}</i></button></div>`;
}
function memRows(t) {
  const rows = TD.FAM_ORDER.filter(f => t.mem[f] > 0);
  if (!rows.length) return '<div class="memrow empty">Henüz hafıza yok. Düşman öldürdükçe öğrenir.</div>';
  return rows.map(f => { const m = t.mem[f], k = TD.tierOf(t, f), nx = TD.MEM_TIERS[k + 1], pv = TD.MEM_TIERS[k]; const pct = nx ? Math.round((m - pv) / (nx - pv) * 100) : 100;
    return `<div class="memrow"><span class="fn" style="color:${FAMCOL[f]}">${esc(TD.FAMILIES[f].name)}</span><span class="bar"><i style="width:${pct}%;background:${FAMCOL[f]}"></i></span><span class="tn">${esc(TD.MEM_NAMES[k])}${k >= 2 ? ' · ' + esc(TD.FAMILIES[f].perk) : ''}</span></div>`; }).join('');
}
function renderPop() {
  const p = $('pop'); G.live = {strip: G.live.strip};
  const S = G.S, sel = G.sel;
  let html = '', anchor = null;
  if (G.aim) html = `<div class="info"><div><h3>${esc(TD.SPELLS[G.aim].name)}</h3><p>Haritada hedefe dokun. ${G.aim === 'meteor' ? 'Uçanlar dahil alandaki herkesi yakar. Büyüler elementsizdir, Gölge onlara uyum sağlamaz.' : 'Alandaki düşmanları 3 saniye dondurur.'}</p></div></div><div class="row"><button data-act="cancel">İptal</button></div>`;
  else if (sel && sel.shadow) {
    const av = TD.ELEM_ORDER.filter(e => S.L >= TD.TOWERS[Object.keys(TD.ELEM_OF).find(k => TD.ELEM_OF[k] === e)].unlock);
    const sh = S.lastAdapt ? S.lastAdapt.share : null;
    html = `<div class="info"><div style="flex:1"><h3>Gölge'nin hafızası</h3><p>Bir dalgada hasarının %${Math.round(TD.ADAPT.up * 100)}'inden fazlasını tek elemente yüklersen Gölge ona uyum sağlar. En fazla ${S.adaptMax}. seviye.</p></div></div>
      <div class="elgrid">${av.map(e => { const lv = S.adapt[e], blind = TD.blindSpot(S, e); return `<div class="elc" style="--c:${TD.ELEMENTS[e].col}"><b>${esc(TD.ELEMENTS[e].name)}</b><span>${esc(TD.ELEMENTS[e].of)}</span><span class="pp">${Array.from({length: S.adaptMax}, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><em>${blind ? 'Kör nokta +%15' : lv ? 'Direnç %' + Math.round(TD.adaptResist(S, e) * 100) : 'Bilmiyor'}</em>${sh ? `<small>Son dalga %${Math.round((sh[e] || 0) * 100)}</small>` : ''}</div>`; }).join('')}</div>
      <div class="row">${S.L >= TD.SPELLS.forget.unlock ? `<button class="pri" data-act="forget" ${TD.forgetReady(S) ? '' : 'disabled'}>Unutuş Çanı${S.spells.forget.cd > 0 ? '<br>' + S.spells.forget.cd + ' dalga' : ''}</button>` : `<button disabled>Unutuş Çanı<br>Bölüm ${TD.SPELLS.forget.unlock}</button>`}<button class="x" data-act="close" aria-label="Kapat">✕</button></div>`;
  } else if (sel && sel.tower) {
    const t = sel.tower, D = TD.TOWERS[t.type], st = TD.stats(t), kind = st.kind || D.kind, el = TD.ELEM_OF[t.type]; anchor = t;
    const lvName = t.br != null ? D.br[t.br].name : 'Seviye ' + ['I', 'II', 'III'][t.lv];
    let info = statLine(t.type, st);
    if (G.previewBr != null) info = '<em>' + esc(D.br[G.previewBr].name) + ':</em> ' + esc(D.br[G.previewBr].desc) + '<br><em>' + statLine(t.type, D.br[G.previewBr]) + '</em>';
    else if (t.lv < 2 && t.br == null) info += '<br><em>Sonraki: ' + statLine(t.type, D.lv[t.lv + 1]) + '</em>';
    let elNote = '';
    if (el && S.adaptOn) { const rs = TD.adaptResist(S, el); elNote = TD.blindSpot(S, el) ? `<span class="tag good">${TD.ELEMENTS[el].name}: kör nokta +%15</span>` : rs > 0 ? `<span class="tag bad">${TD.ELEMENTS[el].name}: Gölge %${Math.round(rs * 100)} dirençli</span>` : `<span class="tag">${TD.ELEMENTS[el].name}</span>`; }
    let acts = '';
    if (t.br == null && t.lv < 2) { const c = TD.upgradeCost(S, t); acts += `<button class="up" data-act="up" data-cost="${c}">Yükselt<br>${COIN}${c}</button>`; }
    else if (t.br == null && S.L >= TD.UNLOCK.branches) acts += D.br.map((b, i) => { const c = TD.branchCost(S, t, i); return `<button class="brb ${G.previewBr === i ? 'pick' : ''}" data-act="br" data-i="${i}" data-cost="${c}">${G.previewBr === i ? 'Onayla' : esc(b.name)}<br>${COIN}${c}</button>`; }).join('');
    else if (t.br == null) acts += `<button disabled style="font-size:13px">Uzmanlık<br>Bölüm ${TD.UNLOCK.branches}</button>`;
    if (!['support', 'aura'].includes(kind)) acts += `<button data-act="mode" style="flex:.7">Hedef<br>${TD.TARGET_MODES[t.mode]}</button>`;
    const heir = TD.heir(S, t), hasMem = TD.FAM_ORDER.some(f => t.mem[f] > 0);
    acts += `<button class="sell ${G.sellArm ? 'warn' : ''}" data-act="sell" style="flex:.7">${G.sellArm ? 'Emin?' : 'Sat'}<br>+${TD.refund(S, t)}</button><button class="x" data-act="close" aria-label="Kapat">✕</button>`;
    html = `<div class="info"><span data-ti="${t.type}" data-lv="${t.lv}" ${t.br != null ? 'data-br="' + t.br + '"' : ''} data-sz="46"></span><div style="flex:1"><h3>${esc(D.name)} <small>${esc(lvName)}</small></h3><p>${info}</p>${elNote}</div></div>
      ${kind !== 'support' ? `<div class="mem">${memRows(t)}</div>` : '<p class="pdesc">Totem yanındaki kuleler %50 daha hızlı öğrenir.</p>'}
      ${G.sellArm && hasMem ? `<p class="pdesc">${heir ? 'Hafızanın %' + Math.round((.5 + .1 * (S.up.legacy || 0)) * 100) + '\'i en yakın ' + esc(D.short) + ' kulesine miras kalır.' : 'Aynı türden başka kule yok: hafıza kaybolacak.'}</p>` : ''}
      <div class="row">${acts}</div>`;
  } else if (sel && sel.cell) {
    anchor = {x: sel.cell.c + .5, y: sel.cell.r + .5};
    const pv = G.preview ? TD.TOWERS[G.preview] : null;
    html = `<div class="bgrid">${TD.TOWER_ORDER.map(k => { const D = TD.TOWERS[k], lock = S.L < D.unlock, ban = !lock && !TD.allowed(S, k), c = TD.price(S, D.cost), el = TD.ELEM_OF[k], rs = el && S.adaptOn ? S.adapt[el] : 0;
      return `<button data-act="b" data-k="${k}" class="${lock || ban ? 'lock' : ''} ${G.preview === k ? 'pick' : ''}" ${lock || ban ? 'disabled' : 'data-cost="' + c + '"'} data-ti="${k}" data-sz="38"><b>${esc(D.short)}</b><span>${lock ? 'Bölüm ' + D.unlock : ban ? 'Kural dışı' : G.preview === k ? 'Kur ✓' : COIN + c}</span>${rs ? `<em class="rs">-%${Math.round(TD.adaptResist(S, el) * 100)}</em>` : TD.blindSpot(S, el) ? '<em class="rs good">+%15</em>' : ''}</button>`; }).join('')}<button class="x" data-act="close" aria-label="Kapat">✕</button></div>
      <p class="pdesc">${pv ? '<b>' + esc(pv.name) + ':</b> ' + esc(pv.desc) + ' ' + statLine(G.preview, pv.lv[0]) + '. Kurmak için tekrar dokun.' : 'Bir kuleye dokun: menzilini gör. İkinci dokunuşta kurulur. Köşedeki sayı Gölge\'nin o elemente direnci.'}${S.hill && S.hill.has(sel.cell.c + ',' + sel.cell.r) ? ' <b>Tepe: bu karedeki kulenin menzili %15 fazla.</b>' : ''}</p>`;
  } else if (sel && sel.obstacle) {
    const o = sel.obstacle; anchor = o;
    html = `<div class="info"><div><h3>${o.chest ? 'Hazine sandığı' : 'Engel'}</h3><p>${o.chest ? 'İçinde ' + o.gold + ' altın var. Açmak bedava.' : 'Bu kareye kule kurmak için önce temizlemelisin.'}</p></div></div><div class="row"><button class="pri" data-act="clear" data-cost="${o.cost}">${o.chest ? 'Aç +' + o.gold : 'Temizle ' + COIN + o.cost}</button><button class="x" data-act="close" aria-label="Kapat">✕</button></div>`;
  } else if (sel && sel.hero && S.hero) {
    anchor = S.hero;
    html = `<div class="info"><div style="flex:1"><h3>${esc(TD.HERO.name)} <small id="hLv"></small></h3><p id="hInfo"></p><div class="xpbar"><i id="hXp"></i></div></div></div><div class="row"><button class="pri" data-act="nova" id="bNova">Işık Patlaması</button><button class="x" data-act="close" aria-label="Kapat">✕</button></div>`;
  }
  if (!html) { p.classList.add('hidden'); p.innerHTML = ''; return; }
  p.innerHTML = html; iconInto(p); p.classList.remove('hidden');
  const sw = stage.clientWidth, sh = stage.clientHeight, pw = p.offsetWidth, ph = p.offsetHeight;
  let left = (sw - pw) / 2, top = 8;
  if (anchor) { const a = R.toScreen(anchor.x, anchor.y), cs = R.cell(); left = Math.max(6, Math.min(sw - pw - 6, a.x - pw / 2)); top = a.y > sh / 2 ? a.y - cs * .75 - ph : a.y + cs * .75; top = Math.max(6, Math.min(sh - ph - 6, top)); }
  else if (sel && sel.shadow) top = 44;
  p.style.left = left + 'px'; p.style.top = top + 'px';
}
$('game').addEventListener('click', e => {
  const b = e.target.closest('#panel button, #pop button'); if (!b || b.disabled || !G || G.S.over) return;
  firstTouch();
  const S = G.S, a = b.dataset.act, sel = G.sel;
  if (a === 'b') { const k = b.dataset.k; if (G.preview === k) { const t = TD.build(S, sel.cell.c, sel.cell.r, k); if (t) { G.sel = {tower: t}; G.preview = null; if (G.tut === 2) { G.tut = 3; G.hint = null; toast('Güzel! Altının yettikçe kule ekle. Hazır olunca Dalgayı başlat.', 0); } } } else { G.preview = k; A.play('click'); } }
  else if (a === 'close') { G.sel = null; G.preview = null; G.previewBr = null; A.play('click'); }
  else if (a === 'up') TD.upgrade(S, sel.tower);
  else if (a === 'br') { const i = +b.dataset.i; if (G.previewBr === i) { if (TD.branch(S, sel.tower, i)) G.previewBr = null; } else { G.previewBr = i; A.play('click'); } }
  else if (a === 'mode') { TD.cycleMode(sel.tower); A.play('click'); }
  else if (a === 'sell') { if (G.sellArm) { TD.sell(S, sel.tower); G.sel = null; G.sellArm = false; } else { G.sellArm = true; A.play('click'); } }
  else if (a === 'clear') { if (TD.clearObstacle(S, sel.obstacle)) G.sel = null; }
  else if (a === 'wave') { if (TD.callWave(S) && G.tut === 3) { G.tut = 4; toast('Canavarlar öldükçe altın düşer. Kuleler öldürdükleri türden öğrenir: bir kuleye dokunup hafızasını gör.', 6500); } }
  else if (a === 'sp') { const k = b.dataset.k; if (S.spells[k].cd <= 0) { G.aim = k; G.sel = null; A.play('click'); } }
  else if (a === 'cancel') G.aim = null;
  else if (a === 'hero') { if (S.hero && S.hero.dead <= 0) { G.sel = {hero: true}; A.play('click'); } }
  else if (a === 'nova') TD.heroAbility(S);
  else if (a === 'forget') { if (TD.castSpell(S, 'forget')) { G.sel = null; } }
  renderPanel();
});

function set(id, prop, v) { const k = id + prop; if (G.live[k] === v) return; G.live[k] = v; const el = $(id); if (el) { if (prop === 'text') el.textContent = v; else if (prop === 'html') el.innerHTML = v; else if (prop === 'dis') el.disabled = v; else el.style[prop] = v; } }
function live(force) {
  if (!G) return;
  const S = G.S, g = Math.floor(S.gold);
  if (force || G.live.g !== g) { G.live.g = g; for (const b of document.querySelectorAll('#panel [data-cost], #pop [data-cost]')) b.disabled = S.gold < +b.dataset.cost || S.over; }
  if ($('bWave')) {
    let t, s = '', dis = false;
    if (S.wave === 0) { t = 'Dalgayı başlat'; s = S.waves[0].reduce((a, x) => a + x.count, 0) + ' düşman'; }
    else if (S.countdown > 0) { const c = Math.ceil(S.countdown); t = 'Dalga ' + (S.wave + 1); s = c + ' sn · çağır +' + c * 2; }
    else if (S.wave >= S.waves.length) { t = S.over ? 'Bitti' : 'Son dalga'; s = S.enemies.length + ' kaldı'; dis = true; }
    else { t = 'Dalga ' + S.wave; s = S.enemies.length + ' sahada'; dis = true; }
    set('wT', 'text', t); set('wS', 'text', s); set('bWave', 'dis', dis || S.over);
    for (const k of ['meteor', 'freeze']) {
      if (!$('bSp-' + k) || (k === 'freeze' && S.L < TD.UNLOCK.freeze)) continue;
      const cd = S.spells[k].cd, full = TD.spellCd(S, k);
      set('cd-' + k, 'height', cd > 0 ? Math.round(cd / full * 100) + '%' : '0%'); set('t-' + k, 'text', cd > 0 ? Math.ceil(cd) + ' sn' : 'hazır'); set('bSp-' + k, 'dis', cd > 0 || S.over);
    }
    if (S.hero && $('hBtn')) { const h = S.hero; set('hBtn', 'text', h.dead > 0 ? 'Nur ' + Math.ceil(h.dead) + ' sn' : 'Nur · Sv ' + h.lv); set('hHp', 'width', (h.dead > 0 ? 0 : Math.round(h.hp / h.max * 100)) + '%'); set('bHero', 'dis', h.dead > 0); }
  }
  if ($('hInfo') && S.hero) {
    const h = S.hero, nx = h.lv < 10 ? TD.HERO_XP[h.lv] : null, pv = TD.HERO_XP[h.lv - 1];
    set('hLv', 'text', 'Seviye ' + h.lv);
    set('hInfo', 'text', h.dead > 0 ? Math.ceil(h.dead) + ' saniye sonra yeniden doğacak.' : 'Can ' + Math.ceil(h.hp) + '/' + h.max + ' · Hasar ' + Math.round(h.dmg) + '. Haritada bir yere dokun, oraya yürür. Yolda durursa iki düşmanı tutar. Nur\'un ışığı elementsizdir.');
    set('hXp', 'width', nx ? Math.round((h.xp - pv) / (nx - pv) * 100) + '%' : '100%');
    set('bNova', 'text', h.ab > 0 ? 'Işık Patlaması ' + Math.ceil(h.ab) + ' sn' : 'Işık Patlaması'); set('bNova', 'dis', h.ab > 0 || h.dead > 0);
  }
  if (G.sel && G.sel.tower && $('pop') && !G.sellArm && G.previewBr == null) {
    const t = G.sel.tower, mk = TD.FAM_ORDER.map(f => Math.floor(t.mem[f] || 0)).join(',');
    if (G.live.mk !== undefined && G.live.mk !== mk) { G.live.mk = mk; const m = $('pop').querySelector('.mem'); if (m) m.innerHTML = memRows(t); } else G.live.mk = mk;
  }
}

/* ---------- HUD ---------- */
const enemyImg = {};
function eimg(k) { if (!enemyImg[k]) enemyImg[k] = R.enemyIcon(k, 44).toDataURL(); return enemyImg[k]; }
function hud(force) {
  const S = G.S, L = G.live;
  if (force || L.hl !== S.lives) { if (L.hl != null && S.lives < L.hl) { const c = $('hLives').parentNode; c.style.background = '#ffc2cc'; setTimeout(() => c.style.background = '', 250); } L.hl = S.lives; $('hLives').textContent = S.lives; $('hLives').parentNode.classList.toggle('stand', S.lastStand); }
  const g = Math.floor(S.gold); if (force || L.hg !== g) { L.hg = g; $('hGold').textContent = g; }
  const w = S.wave + '/' + S.waves.length; if (force || L.hw !== w) { L.hw = w; $('hWave').textContent = w; }
  if (force || L.hs !== S.streak) { L.hs = S.streak; const c = $('hStreak'); c.classList.toggle('hidden', S.streak < 1); c.textContent = '×' + S.streak + ' seri'; }
  const showPrev = S.wave < S.waves.length && (S.wave === 0 || S.countdown > 0) && !S.over, pk = showPrev ? 'p' + S.wave : '';
  if (force || L.pk !== pk) {
    L.pk = pk; const wp = $('wavePrev');
    if (!showPrev) wp.classList.add('hidden');
    else { const agg = {}; for (const gr of S.waves[S.wave]) agg[gr.type] = (agg[gr.type] || 0) + gr.count; wp.innerHTML = 'Dalga ' + (S.wave + 1) + ':' + Object.keys(agg).map(k => `<span><img src="${eimg(k)}" alt="${esc(TD.ENEMIES[k].name)}">${agg[k]}</span>`).join(''); wp.classList.remove('hidden'); }
  }
  const boss = S.enemies.find(e => e.d.boss);
  $('bossBar').style.top = S.adaptOn ? '52px' : '8px'; $('wavePrev').style.top = boss && !S.adaptOn ? '64px' : '8px';
  if (boss) { $('bossBar').classList.remove('hidden'); if (L.bn !== boss.d.name) { L.bn = boss.d.name; $('bossName').textContent = boss.d.name; } $('bossHp').style.width = Math.max(0, boss.hp / boss.max * 100).toFixed(1) + '%'; $('bossHp').style.background = boss.inv ? '#c9b4ff' : ''; }
  else if (L.bn) { L.bn = null; $('bossBar').classList.add('hidden'); }
  renderStrip(false);
}

/* ---------- bildirimler ---------- */
const toastQ = []; let toastT = 0, toastBusy = false, banT = 0;
function toast(s, ms) { toastQ.push([s, ms]); if (!toastBusy) nextToast(); }
function nextToast() { const t = $('toast'), it = toastQ.shift(); if (!it) { toastBusy = false; t.classList.remove('on'); return; } toastBusy = true; t.textContent = it[0]; t.classList.add('on'); clearTimeout(toastT); if (it[1]) toastT = setTimeout(nextToast, it[1]); else toastBusy = false; }
function banner(s) { const b = $('banner'); b.textContent = s; b.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 2600); }
const elName = e => TD.ELEMENTS[e].name;

function handleEvents() {
  const S = G.S;
  for (const e of S.events) {
    if (e.k === 'sfx') A.play(e.n);
    else if (e.k === 'banner') banner(e.s);
    else if (e.k === 'toast') toast(e.s, 4500);
    else if (e.k === 'seen') { if (!P.seen[e.type]) { P.seen[e.type] = 1; saveP(); const d = TD.ENEMIES[e.type]; if (!d.minion && d.info && S.L > 1) toast('Yeni düşman: ' + d.name + ' (' + TD.FAMILIES[d.fam].name + '). ' + d.info, 5500); } }
    else if (e.k === 'wave') { if (e.w === 2 && G.tut === 4) { G.tut = 0; P.tut.t1 = 1; saveP(); toast('Sıkışırsan Göktaşı\'na, sonra haritaya dokun. Hızı üstteki 1x düğmesiyle artırabilirsin.', 6500); } }
    else if (e.k === 'adapt') {
      const parts = [];
      if (e.gained.length) parts.push('Gölge ' + e.gained.map(x => elName(x) + '\'ya (' + S.adapt[x] + '. seviye, -%' + Math.round(TD.adaptResist(S, x) * 100) + ')').join(', ') + ' uyum sağladı.');
      if (e.lost.length) parts.push(e.lost.map(elName).join(', ') + ' unutuluyor.');
      const blind = TD.ELEM_ORDER.filter(x => TD.blindSpot(S, x) && S.towers.some(t => TD.ELEM_OF[t.type] === x));
      if (blind.length) parts.push('Kör nokta: ' + blind.map(elName).join(', ') + ' +%15.');
      toast(parts.join(' '), 5000); renderStrip(true);
      if (e.gained.length) { $('memStrip').classList.remove('pulse'); void $('memStrip').offsetWidth; $('memStrip').classList.add('pulse'); }
      if (G.sel && (G.sel.shadow || G.sel.tower || G.sel.cell)) renderPanel();
    }
    else if (e.k === 'forget') { banner('Gölge unuttu!'); toast(e.els.map(elName).join(' ve ') + ' uyumu 2 seviye geriledi.', 4000); renderStrip(true); }
    else if (e.k === 'mem') { if (G.memToasts < 4 || e.tier >= 3) { G.memToasts++; toast(TD.TOWERS[e.tower.type].short + ' kulesi ' + TD.FAMILIES[e.fam].name + ' ailesinde ' + TD.MEM_NAMES[e.tier] + ' oldu' + (e.tier >= 2 ? ': ' + TD.FAMILIES[e.fam].perk + ' açıldı.' : '.'), 4000); } if (G.sel && G.sel.tower === e.tower) renderPanel(); }
    else if (e.k === 'streak') { if (e.n >= 2) toast('Kusursuz dalga! Seri ×' + e.n + ': +' + e.gold + ' altın.', 2600); }
    else if (e.k === 'streakLost') { if (e.n >= 3) toast('Seri bozuldu (×' + e.n + ').', 2200); }
    else if (e.k === 'end') onEnd(e.win);
  }
  S.events.length = 0;
}
function onEnd(win) {
  const S = G.S, L = G.L; G.sel = null; G.aim = null; renderPanel();
  const st = S.stats, mm = Math.floor(st.time / 60), ss = String(Math.floor(st.time % 60)).padStart(2, '0');
  const masters = S.towers.filter(t => TD.bestMem(t).tier >= 3).length, experts = S.towers.filter(t => TD.bestMem(t).tier >= 2).length;
  const maxA = Math.max(...TD.ELEM_ORDER.map(e => S.adapt[e]));
  const kv = `<div class="kv"><span>Süre</span><b>${mm}:${ss}</b><span>Öldürülen</span><b>${st.kills}</b><span>Kazanılan altın</span><b>${st.gold}</b><span>En uzun kusursuz seri</span><b>${st.bestStreak}</b><span>Uzman / Usta kule</span><b>${experts} / ${masters}</b>${S.adaptOn ? `<span>Gölge'nin en yüksek uyumu</span><b>${st.maxAdapt}</b>` : ''}<span>Kaçan ışık</span><b>${st.leaked}</b></div>`;
  if (win) {
    const before = essEarned(), stars = TD.starsFor(S);
    if (!G.hard && stars > P.stars[L - 1]) P.stars[L - 1] = stars;
    if (G.hard) { P.crowns[L - 1] = 1; if (!P.stars[L - 1]) P.stars[L - 1] = 1; }
    const missOk = S.missionOk; if (missOk) P.miss[L - 1] = 1;
    P.best.streak = Math.max(P.best.streak, st.bestStreak); P.best.masters = Math.max(P.best.masters, masters);
    saveP(); const gain = essEarned() - before;
    A.play('win');
    const fin = L === N;
    setTimeout(() => {
      showOv(`<h2>${fin ? 'Vadi kurtuldu!' : G.hard ? 'Taç senin!' : 'Zafer'}</h2><div class="sub">Bölüm ${L} · ${esc(TD.LEVELS[L - 1].name)}${G.hard ? ' · Kahraman' : ''}</div>
        ${G.hard ? '' : `<div class="st" style="margin-top:10px">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>`}
        ${S.mission ? `<div class="mission${missOk ? ' done' : ''}"><b>${missOk ? 'Görev tamam' : 'Görev kaçtı'}: ${esc(TD.MISSIONS[S.mission].name)}</b> ${esc(TD.missionText(L, S.mission))}</div>` : ''}
        <p>${fin ? 'Gölge Kral düştü. Son fener artık sonsuza dek yanıyor.' : 'Fenerde ' + S.lives + ' / ' + S.maxLives + ' ışık kaldı.'}${gain > 0 ? ' <b class="gold">+' + gain + ' Fener Özü</b>' : ''}</p>${kv}
        ${!fin && !G.hard ? '<button class="pri" data-a="next">Sonraki bölüm</button>' : ''}${essFree() > 0 ? '<button data-a="upg">Gelişim Ağacı (' + essFree() + ' öz)</button>' : ''}<button data-a="retry">Tekrar oyna</button><button data-a="map">Bölümler</button>`);
      ovHandler = a => { if (a === 'next') brief(Math.min(N, L + 1)); else if (a === 'retry') brief(L); else if (a === 'map') go('map'); else if (a === 'upg') go('upg'); };
    }, 900);
  } else {
    A.play('lose');
    setTimeout(() => {
      showOv(`<h2>Fener söndü</h2><div class="sub">Bölüm ${L} · ${S.wave}. dalga</div><p>${tipFor(S, maxA)}</p>${kv}<button class="pri" data-a="retry">Tekrar dene</button>${essFree() > 0 ? '<button data-a="upg">Gelişim Ağacı (' + essFree() + ' öz)</button>' : ''}<button data-a="map">Bölümler</button>`);
      ovHandler = a => { if (a === 'retry') startLevel(L, G ? G.hard : false); else if (a === 'map') go('map'); else if (a === 'upg') go('upg'); };
    }, 700);
  }
}
function tipFor(S, maxA) {
  const types = new Set(S.waves.slice(0, S.wave).flat().map(g => g.type)), has = k => S.towers.some(t => t.type === k);
  if (S.adaptOn && maxA >= 3) { const top = TD.ELEM_ORDER.slice().sort((a, b) => S.adapt[b] - S.adapt[a])[0]; return 'Gölge ' + elName(top) + ' hasarına %' + Math.round(TD.adaptResist(S, top) * 100) + ' direnç kazanmıştı. Elementlerini çeşitlendir, kör noktalara yüklen' + (S.L >= TD.SPELLS.forget.unlock ? ' ve Unutuş Çanı\'nı kullan.' : '.'); }
  if (types.has('bat') && !S.towers.some(t => t.type !== 'mortar')) return 'Gece Kanatları uçar, Havan onlara işlemez. Diken ya da Fırtına kur.';
  if ([...types].some(k => TD.ENEMIES[k].stealth) && !has('totem')) return 'Hayaletler görünmez. Fener Totemi, Bekçi Nur ya da Ruh ailesinde Uzman bir kule onları açığa çıkarır.';
  if ([...types].some(k => TD.ENEMIES[k].fam === 'armor') && !has('mortar') && !has('sun')) return 'Zırhlılar hasarın büyük kısmını yutar. Havan ve Yakıcı Ayna zırhı deler; Zırhlı ailesinde Uzman olan her kule de deler.';
  if (S.towers.length < 4) return 'Daha çok kule kur. İlk dalgalarda altın biriktirmek yerine erken savunma kur.';
  return 'Kuleleri yolun kıvrımlarına topla ve aynı aileyi öldüren kuleleri satma: hafızaları değerli. Totem\'in yanındaki kuleler daha hızlı öğrenir.';
}
function pauseMenu() {
  if (!G || G.S.over) return;
  G.paused = true;
  const lv = TD.LEVELS[G.L - 1];
  showOv(`<h2>Duraklatıldı</h2><div class="sub">Bölüm ${G.L} · ${esc(lv.name)}${G.hard ? ' · Kahraman' : ''}</div><p>${G.S.wave} / ${G.S.waves.length} dalga · ${G.S.lives} ışık</p>
    ${lv.mods.length ? `<div class="mods">${modChips(lv.mods)}</div>` : ''}${lv.mission ? `<div class="mission"><b>Görev: ${esc(TD.MISSIONS[lv.mission].name)}</b> ${esc(TD.missionText(G.L, lv.mission))}</div>` : ''}
    <button class="pri" data-a="resume">Devam et</button><button data-a="set">Ayarlar</button><button data-a="retry">Baştan başla</button><button data-a="map">Bölümlerden çık</button>`);
  ovHandler = a => { if (a === 'resume') { G.paused = false; hideOv(); } else if (a === 'set') settings(true); else if (a === 'retry') startLevel(G.L, G.hard); else if (a === 'map') go('map'); };
}
$('bPause').addEventListener('click', () => { firstTouch(); A.play('click'); pauseMenu(); });
$('bSpeed').addEventListener('click', () => { if (!G) return; firstTouch(); G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1; $('bSpeed').textContent = G.speed + 'x'; A.play('click'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && !G.paused && !G.S.over) pauseMenu(); A.stopMusic(); } else if (P.set.music && touched) { if (G) A.startMusic(G.S.bi); else A.menuMusic(); } });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ---------- döngü ---------- */
let lastTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (ts - lastTs) / 1000 || 0); lastTs = ts;
  if (!G) return;
  const S = G.S;
  try {
    if (!G.paused && !S.over) for (let i = 0; i < G.speed && !S.over; i++) TD.step(S, dt);
    handleEvents(); if (!G) return;
    R.draw(S, {sel: G.sel, preview: G.preview, previewBr: G.previewBr, aim: G.aim, hint: G.hint, shake: P.set.shake, weather: P.set.weather}, dt);
    hud(); live();
  } catch (e) { console.error(e); }
}

/* ---------- başlat ---------- */
function boot(d) { loadP(d); A.setSfx(P.set.sfx); A.music = P.set.music; renderTitle(); }
const H = window.claude && window.claude.hot;
if (H && H.snapshot) H.snapshot(() => P);
if (H && H.ready) H.ready(boot); else boot((H && H.data) || {});
requestAnimationFrame(frame);
TD.__ui = {get G() { return G; }, startLevel, P: () => P};
})(TD);
