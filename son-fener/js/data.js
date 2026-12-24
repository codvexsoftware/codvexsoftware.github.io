/* Son Fener — oyun verileri */
var TD = (typeof window !== 'undefined' ? (window.TD = window.TD || {}) : (globalThis.TD = globalThis.TD || {}));
(function (TD) {
TD.COLS = 9; TD.ROWS = 15;

TD.BIOMES = [
 {name:'Yosun Ormanı', blurb:'Sis köklerin arasından sızıyor.', g1:'#9fd18f', g2:'#95c985', speck:'#e8f5c8', path:'#f8ebcf', edge:'#d6bb8c', deco:'tree', band:'#bfe3b4', txt:'#3d5a3a', weather:'leaf', root:220, shadow:'#3c6a48', sky:['#fff4dc','#d9f0cf']},
 {name:'Kızıl Kumlar', blurb:'Kum fırtınası gölge taşıyor.', g1:'#f5c98e', g2:'#efc084', speck:'#fff0d8', path:'#fef4e2', edge:'#ddb886', deco:'cactus', band:'#fbd9ae', txt:'#6a4426', weather:'sand', root:196, shadow:'#a0603a', sky:['#fff1dc','#ffd9b8']},
 {name:'Ayaz Tepeleri', blurb:'Donmuş göl, uyanan dişler.', g1:'#e2f0f8', g2:'#d6e9f5', speck:'#ffffff', path:'#bcd9eb', edge:'#94bcd6', deco:'pine', band:'#d6ebf5', txt:'#34566e', weather:'snow', root:247, shadow:'#5a7fa0', sky:['#f4fbff','#dbeaf7']},
 {name:'Kül Dağı', blurb:'Lav damarları, kızgın kabuklar.', g1:'#cf9c99', g2:'#c69290', speck:'#ffd6c0', path:'#f4e0d6', edge:'#c99a8c', deco:'lava', band:'#e9b7aa', txt:'#5a2e2a', weather:'ember', root:174, shadow:'#7a3a4a', sky:['#ffd8c4','#e5a7a8']},
 {name:'Gölge Diyarı', blurb:'Son fener burada yanıyor.', g1:'#a196d2', g2:'#988dcb', speck:'#e8e2ff', path:'#e0daf7', edge:'#a99edb', deco:'shroom', band:'#c4bbe8', txt:'#3e3466', weather:'spore', root:233, shadow:'#4a3a8a', sky:['#e8dcff','#b9b0e6']}
];

TD.HANDMADE = [
 [[[1,-1],[1,4],[7,4],[7,10],[4,10],[4,15]]],
 [[[7,-1],[7,3],[1,3],[1,8],[6,8],[6,12],[2,12],[2,15]]],
 [[[4,-1],[4,2],[1,2],[1,6],[7,6],[7,11],[4,11],[4,15]]],
 [[[1,-1],[1,2],[7,2],[7,5],[2,5],[2,8],[7,8],[7,11],[3,11],[3,15]]],
 [[[-1,2],[5,2],[5,6],[2,6],[2,10],[7,10],[7,15]]],
 [[[6,-1],[6,4],[2,4],[2,9],[5,9],[5,13],[9,13]]],
 [[[-1,1],[3,1],[3,6],[6,6],[6,3],[8,3],[8,10],[4,10],[4,15]]],
 [[[1,-1],[1,6],[4,6],[4,15]],[[7,-1],[7,9],[4,9],[4,15]]],
 [[[2,-1],[2,1],[6,1],[6,4],[1,4],[1,12],[5,12],[5,8],[7,8],[7,15]]],
 [[[4,-1],[4,3],[1,3],[1,7],[4,7],[4,5],[7,5],[7,13],[2,13],[2,15]]],
 [[[-1,3],[3,3],[3,8],[6,8],[6,12],[4,12],[4,15]],[[9,1],[6,1],[6,5],[3,5],[3,8],[6,8],[6,12],[4,12],[4,15]]],
 [[[1,-1],[1,10],[4,10],[4,4],[7,4],[7,13],[3,13],[3,15]]],
 [[[8,-1],[8,2],[2,2],[2,5],[6,5],[6,8],[1,8],[1,11],[6,11],[6,15]]],
 [[[0,-1],[0,3],[4,3],[4,7],[1,7],[1,11],[7,11],[7,15]],[[8,-1],[8,5],[4,5],[4,7],[1,7],[1,11],[7,11],[7,15]]],
 [[[4,-1],[4,1],[7,1],[7,4],[1,4],[1,7],[7,7],[7,10],[1,10],[1,13],[5,13],[5,15]]],
 [[[-1,6],[3,6],[3,2],[6,2],[6,9],[2,9],[2,12],[5,12],[5,15]],[[9,4],[8,4],[8,13],[7,13],[7,15]]],
 [[[1,-1],[1,5],[7,5],[7,15]],[[7,-1],[7,2],[4,2],[4,9],[1,9],[1,15]]],
 [[[-1,1],[7,1],[7,4],[1,4],[1,8],[7,8],[7,12],[1,12],[1,15]]],
 [[[2,-1],[2,3],[6,3],[6,7],[2,7],[2,11],[6,11],[6,15]],[[9,1],[8,1],[8,13],[6,13],[6,15]]],
 [[[4,-1],[4,2],[1,2],[1,6],[4,6],[4,10],[7,10],[7,15]],[[9,3],[7,3],[7,7],[4,7],[4,10],[7,10],[7,15]],[[-1,9],[2,9],[2,13],[5,13],[5,15]]]
];

TD.UNLOCK = {hero:3, branches:6, freeze:12, adapt:6, forget:21, mission:2};
TD.NLEVELS = 100; TD.PER_WORLD = 20;
TD.BOSS_OF = ['rootking','sandworm','icemother','magmalord','shadowking'];

/* Kuleler: lv[0..2] temel seviyeler, br[0..1] seviye IV uzmanlaşmaları */
TD.TOWERS = {
 thorn:{name:'Diken Kulesi', short:'Diken', col:'#8fd6a0', unlock:1, kind:'arrow', air:true, cost:70,
  desc:'Hızlı ve ucuz. Uçanları da vurur.',
  lv:[{dmg:9,rng:2.5,rate:1.8},{up:60,dmg:15,rng:2.7,rate:2.1},{up:110,dmg:24,rng:2.9,rate:2.4}],
  br:[{name:'Keskin Nişancı', up:230, desc:'Dev menzil, %25 ihtimalle 3 kat kritik vuruş.', dmg:70,rng:4.6,rate:.9,crit:.25,col:'#d4ff9c'},
      {name:'Diken Yağmuru', up:210, desc:'Aynı anda 3 farklı düşmana atar.', dmg:26,rng:3.1,rate:2.6,multi:3,col:'#9cffb8'}]},
 mortar:{name:'Havan', short:'Havan', col:'#f0a888', unlock:1, kind:'shell', air:false, pierce:true, cost:100,
  desc:'Alan hasarı, zırhı deler. Uçanları vuramaz.',
  lv:[{dmg:26,rng:2.9,rate:.5,aoe:.9},{up:90,dmg:44,rng:3.1,rate:.55,aoe:1},{up:150,dmg:68,rng:3.3,rate:.6,aoe:1.1}],
  br:[{name:'Kıyamet Topu', up:290, desc:'Dev patlama, yeri 3 saniye yakar.', dmg:150,rng:3.6,rate:.45,aoe:1.6,ground:{dps:22,t:3}},
      {name:'Şarapnel', up:260, desc:'Her atışta 3 küçük bomba yağdırır.', dmg:60,rng:3.4,rate:.65,aoe:.9,cluster:3}]},
 frost:{name:'Ayaz Kristali', short:'Ayaz', col:'#9fd8f2', unlock:4, kind:'shard', air:true, cost:80,
  desc:'Vurduğu küçük alanı yavaşlatır.',
  lv:[{dmg:4,rng:2.3,rate:1.2,slow:.35,aoe:.6},{up:70,dmg:7,rng:2.5,rate:1.4,slow:.45,aoe:.65},{up:120,dmg:11,rng:2.7,rate:1.6,slow:.52,aoe:.7}],
  br:[{name:'Buzul Kalbi', up:240, desc:'Her 4. atış düşmanları 1.5 sn dondurur.', dmg:22,rng:2.9,rate:1.6,slow:.55,aoe:.8,freezeEvery:4,freezeT:1.5},
      {name:'Kırağı Sisi', up:220, desc:'Menzildeki herkesi sürekli yavaşlatır, zırhını %15 eritir.', kind:'aura',rng:2.4,slow:.5,shred:.15,dps:10}]},
 storm:{name:'Fırtına Direği', short:'Fırtına', col:'#c4b0f0', unlock:8, kind:'chain', air:true, cost:130,
  desc:'Yıldırım düşmandan düşmana sıçrar.',
  lv:[{dmg:18,rng:2.6,rate:.8,chain:3},{up:110,dmg:28,rng:2.8,rate:.9,chain:4},{up:180,dmg:42,rng:3,rate:1,chain:5}],
  br:[{name:'Gök Gürültüsü', up:300, desc:'Vurduklarını 0.6 sn sersemletir.', dmg:72,rng:3.2,rate:.8,chain:5,stun:.6},
      {name:'Plazma Bobini', up:300, desc:'9 hedefe sıçrar, hasar neredeyse azalmaz.', dmg:48,rng:3.1,rate:1.3,chain:9,falloff:.95}]},
 totem:{name:'Fener Totemi', short:'Totem', col:'#7fe0c4', unlock:13, kind:'support', air:true, cost:110,
  desc:'Yakındaki kulelerin hasarını artırır, görünmezleri açığa çıkarır.',
  lv:[{rng:1.6,buff:.15},{up:100,rng:1.8,buff:.22},{up:160,rng:2,buff:.3}],
  br:[{name:'Altın Kandil', up:220, desc:'Menzilde ölen her düşman +3 altın, her dalga +30 altın.', rng:2,buff:.3,goldKill:3,waveGold:30},
      {name:'Savaş Davulu', up:240, desc:'Yakındaki kuleler %25 daha hızlı ateş eder.', rng:2.2,buff:.35,haste:.25}]},
 sun:{name:'Güneş Aynası', short:'Güneş', col:'#ffd98a', unlock:18, kind:'beam', air:true, cost:160,
  desc:'Odaklandıkça ışını 3 katına çıkar. Boss avcısı.',
  lv:[{dps:24,rng:2.7,ramp:3},{up:140,dps:38,rng:2.9,ramp:3},{up:220,dps:58,rng:3.1,ramp:3}],
  br:[{name:'Prizma', up:360, desc:'Işını 3 hedefe böler.', dps:55,rng:3.2,ramp:2,beams:3},
      {name:'Yakıcı Ayna', up:340, desc:'4 kata kadar güçlenir, zırhı yok sayar, yakar.', dps:85,rng:3.3,ramp:4,burn:{dps:25,t:3},pierce:true}]},
 poison:{name:'Zehir Kovanı', short:'Zehir', col:'#c8e68a', unlock:24, kind:'glob', air:true, cost:90,
  desc:'Alan zehri. İyileşenlere ve kalkanlılara karşı etkili.',
  lv:[{dmg:3,rng:2.5,rate:.9,aoe:.7,poison:{dps:12,t:4}},{up:80,dmg:5,rng:2.7,rate:1,aoe:.75,poison:{dps:20,t:4}},{up:130,dmg:8,rng:2.9,rate:1.1,aoe:.8,poison:{dps:30,t:4}}],
  br:[{name:'Veba Kovanı', up:260, desc:'Zehirli ölen düşman zehri çevresine bulaştırır.', dmg:10,rng:3,rate:1.1,aoe:.9,poison:{dps:42,t:5},spread:true},
      {name:'Asit Kovanı', up:240, desc:'Zehir zırhı %30 eritir.', dmg:10,rng:3,rate:1.2,aoe:.85,poison:{dps:34,t:4},shred:.3}]}
};
TD.TOWER_ORDER = ['thorn','mortar','frost','storm','totem','sun','poison'];
TD.TARGET_MODES = ['İlk','Son','Güçlü','Yakın'];

/* Düşmanlar. pts: dalga bütçesindeki maliyeti */
TD.ENEMIES = {
 crawl:{name:'Sürüngen', fam:'swarm', hp:34, sp:1, gold:5, r:.28, col:'#b8a2f0', lives:1, atk:5, pts:1, from:1, info:'Sıradan gölge yaratığı.'},
 runner:{name:'Çevik', fam:'swarm', hp:22, sp:1.9, gold:4, r:.22, col:'#ffa6c9', lives:1, atk:3, pts:.7, from:3, info:'Çok hızlı koşar.'},
 shell:{name:'Kabuklu', fam:'armor', hp:130, sp:.6, gold:12, r:.36, col:'#93b6c6', armor:.4, lives:2, atk:10, pts:3, from:5, info:'%40 zırh. Havan ve Yakıcı Ayna zırhı deler.'},
 bat:{name:'Gece Kanadı', fam:'wing', hp:30, sp:1.35, gold:7, r:.24, col:'#8a84b8', fly:1, lives:1, atk:0, pts:1.3, from:9, info:'Uçar. Havan ve kahramanın engellemesi işlemez.'},
 healer:{name:'Şifacı', fam:'mystic', hp:60, sp:.85, gold:10, r:.3, col:'#8fe0bf', heal:1, lives:1, atk:4, pts:2.2, from:14, info:'Yakındakileri iyileştirir. Önce onu vur.'},
 split:{name:'Bölünen', fam:'swarm', hp:80, sp:.8, gold:9, r:.32, col:'#ffbb8c', split:1, lives:1, atk:6, pts:3.4, from:17, info:'Ölünce üç yavruya ayrılır.'},
 ghost:{name:'Hayalet', fam:'spirit', hp:50, sp:1.1, gold:10, r:.27, col:'#eef0ff', stealth:1, lives:1, atk:5, pts:1.6, from:22, info:'Görünmez. Totem ya da kahraman yakınındayken veya hasar alınca görünür.'},
 shield:{name:'Kalkanlı', fam:'spirit', hp:70, sp:.85, gold:11, r:.3, col:'#9ec6f2', shield:60, lives:1, atk:6, pts:2.4, from:27, info:'Büyü kalkanı önce hasarı emer, vurulmazsa yenilenir. Zehir kalkanı atlar.'},
 burrow:{name:'Kazıcı', fam:'armor', hp:65, sp:.9, gold:10, r:.3, col:'#d8b48c', burrow:1, lives:1, atk:6, pts:2, from:33, info:'Ara ara toprağa gömülür, o sırada vurulamaz.'},
 giant:{name:'Dev', fam:'armor', hp:440, sp:.45, gold:30, r:.46, col:'#aac992', armor:.2, lives:3, atk:40, pts:9, from:38, info:'Çok dayanıklı. Kahramana sert vurur.'},
 summon:{name:'Çağırıcı', fam:'mystic', hp:95, sp:.7, gold:14, r:.3, col:'#eaa6e8', summon:1, lives:1, atk:5, pts:3.5, from:45, info:'Her 6 saniyede iki Sürüngen çağırır.'},
 douse:{name:'Söndürücü', fam:'mystic', hp:72, sp:.95, gold:12, r:.29, col:'#9a98b0', douse:1, lives:1, atk:6, pts:2.2, from:52, info:'Ölünce yakınındaki kuleleri 3 saniye susturur.'},
 mini:{name:'Yavru', fam:'swarm', hp:16, sp:1.5, gold:2, r:.17, col:'#ffd3ad', lives:1, atk:2, pts:0, minion:1, from:99},
 shade:{name:'Gölge', fam:'spirit', hp:60, sp:1.2, gold:3, r:.24, col:'#b8a6ea', stealth:1, lives:1, atk:8, pts:0, minion:1, from:99},
 rootking:{name:'Kök Devi', fam:'armor', hp:2300, sp:.34, gold:200, r:.6, col:'#9fc47e', armor:.3, lives:10, atk:60, boss:'root', from:99, info:'Kökleriyle sürekli Sürüngen çağırır.'},
 sandworm:{name:'Kum Solucanı', fam:'armor', hp:3200, sp:.42, gold:250, r:.58, col:'#f2b47e', armor:.2, lives:10, atk:70, boss:'worm', from:99, info:'Kuma dalar, dalgalanarak hızla ilerler.'},
 icemother:{name:'Buz Anası', fam:'mystic', hp:4200, sp:.36, gold:300, r:.58, col:'#ace0f4', armor:.25, lives:10, atk:80, boss:'ice', from:99, info:'En yakın iki kuleyi dondurur.'},
 magmalord:{name:'Magma Lordu', fam:'armor', hp:5400, sp:.36, gold:350, r:.6, col:'#ff967e', armor:.35, lives:10, atk:90, boss:'magma', from:99, info:'Yarı canında öfkelenir, hızlanır ve Çeviklerini çağırır.'},
 shadowking:{name:'Gölge Kral', fam:'spirit', hp:7600, sp:.36, gold:500, r:.62, col:'#a283dc', armor:.25, lives:20, atk:110, boss:'shadow', from:99, info:'İki kez dokunulmaz olur, gölgeler çağırır, ileri ışınlanır.'}
};

TD.HERO = {name:'Bekçi Nur', hp:260, dmg:16, rate:1.2, rng:1.7, sp:2.4, block:2, abCd:24, respawn:12};
TD.HERO_XP = [0,40,100,180,280,400,550,730,940,1200]; /* seviye 1..10 için gereken toplam xp */

TD.SPELLS = {
 meteor:{name:'Göktaşı', cd:40, r:1.5, unlock:1},
 freeze:{name:'Buz Mührü', cd:45, r:2, unlock:12},
 forget:{name:'Unutuş Çanı', waves:5, unlock:21}
};

/* Kalıcı gelişim ağacı, Fener Özü ile alınır */
TD.UPGRADES = [
 {id:'dmg', name:'Kule Ustası', desc:'Tüm kuleler +%4 hasar', cost:[2,3,4,5,6]},
 {id:'mem', name:'Keskin Hafıza', desc:'Kuleler %12 daha hızlı öğrenir', cost:[2,3,4,5,6]},
 {id:'fog', name:'Gölge Sisi', desc:'Gölgenin her uyum seviyesi %1 daha zayıf korur', cost:[2,3,4,5,6]},
 {id:'legacy', name:'Miras', desc:'Satılan kulenin hafızasından +%10 daha fazlası kardeşine geçer', cost:[1,2,3,4,5]},
 {id:'gold', name:'Hazine', desc:'Başlangıçta +30 altın', cost:[2,3,4,5,6]},
 {id:'loot', name:'Ganimet', desc:'Düşmanlar +%5 altın düşürür', cost:[2,3,4,5,6]},
 {id:'lives', name:'Güçlü Alev', desc:'Fener +2 ışık', cost:[2,3,4,5,6]},
 {id:'cost', name:'Tüccar', desc:'Kule ve yükseltmeler %3 ucuz', cost:[2,3,4,5,6]},
 {id:'sell', name:'Pazarlıkçı', desc:'Satışta +%5 iade', cost:[1,2,3,4,5]},
 {id:'spell', name:'Büyücü', desc:'Büyüler %8 hızlı dolar, Göktaşı +%10', cost:[2,3,4,5,6]},
 {id:'hero', name:'Bekçi Eğitimi', desc:'Kahraman +%8 can ve hasar', cost:[2,3,4,5,6]}
];
TD.UP_MAX = 5;

/* ---------- HAFIZA SAVAŞI ---------- */
TD.ELEMENTS = {
 pierce:{name:'Delici', col:'#7fcf94', of:'Diken'}, blast:{name:'Patlama', col:'#f39a7c', of:'Havan'}, frost:{name:'Ayaz', col:'#86cdee', of:'Ayaz'},
 bolt:{name:'Yıldırım', col:'#b49df0', of:'Fırtına'}, light:{name:'Işık', col:'#f6c45a', of:'Güneş'}, venom:{name:'Zehir', col:'#a9d45a', of:'Zehir'}
};
TD.ELEM_ORDER = ['pierce','blast','frost','bolt','light','venom'];
TD.ELEM_OF = {thorn:'pierce', mortar:'blast', frost:'frost', storm:'bolt', sun:'light', poison:'venom'};
TD.FAMILIES = {
 swarm:{name:'Sürü', perk:'Biçici', desc:'Vurduğu Sürü düşmanının çevresine hasarın %30\'u sıçrar.'},
 armor:{name:'Zırhlı', perk:'Delici Bakış', desc:'Zırhlıların zırhını tamamen yok sayar.'},
 wing:{name:'Kanatlı', perk:'Gökgözü', desc:'Uçanlara karşı +%25 menzil. Havan bile uçanları vurur.'},
 spirit:{name:'Ruh', perk:'Gerçek Görüş', desc:'Menzilindeki görünmezleri açığa çıkarır, kalkanları 2 kat hızlı deler.'},
 mystic:{name:'Büyücü', perk:'Susturucu', desc:'Vurduğu büyücüleri 2 sn susturur: iyileştiremez, çağıramaz, söndüremez.'}
};
TD.FAM_ORDER = ['swarm','armor','wing','spirit','mystic'];
TD.MEM_TIERS = [0, 8, 25, 60];
TD.MEM_NAMES = ['Öğreniyor', 'Tanıdık', 'Uzman', 'Usta Avcı'];
TD.MEM_MUL = [1, 1.15, 1.35, 1.6];
TD.ADAPT = {perLevel:.14, blind:.15, up:.32, down:.08, maxByWorld:[2,3,4,4,4]};

TD.MODS = {
 fog:{name:'Sis', desc:'Kule menzilleri %10 kısa, düşmanlar %10 fazla altın düşürür.', from:8},
 scarce:{name:'Kıtlık', desc:'Düşmanlar %20 az altın düşürür, başlangıç altını %60 fazla.', from:6},
 rush:{name:'Telaşlı Gölgeler', desc:'Düşmanlar %15 hızlı ama %15 fazla altın düşürür.', from:6},
 quick:{name:'Hızlı Öğrenen Gölge', desc:'Gölge her dalgada iki seviye uyum sağlar. Unutuş Çanı daha sık çalar.', from:25},
 cramped:{name:'Dar Vadi', desc:'Haritada 6 fazladan engel ve 1 fazladan sandık var.', from:7},
 wings:{name:'Kanat Fırtınası', desc:'Dalgalarda uçanlar çoğunlukta, %10 fazla altın düşürürler.', from:11},
 iron:{name:'Demir Gece', desc:'Dalgalarda zırhlılar çoğunlukta.', from:7},
 bounty:{name:'Bereket', desc:'Sandıklar 2 kat altın verir, düşmanlar %10 dayanıklı.', from:6},
 arsenal:{name:'Kısıtlı Cephanelik', desc:'Yalnızca 4 kule türü kullanılabilir, başlangıç altını %20 fazla.', from:26},
 veteran:{name:'Usta Gölge', desc:'Gölge iki elementi baştan biliyor, başlangıç altını %15 fazla.', from:16},
 amnesia:{name:'Unutkan Kuleler', desc:'Kuleler yarı hızda öğrenir, Gölge de daha zor uyum sağlar.', from:12}
};
TD.MISSIONS = {
 master:{name:'Usta Avcı', desc:'Bir kuleyi herhangi bir ailede Usta Avcı yap.', from:2},
 veteran3:{name:'Gaziler', desc:'Üç kuleyi bir ailede Uzman yap.', from:4},
 diverse:{name:'Çok Renkli', desc:'Aynı anda 4 farklı elementten kule bulundur.', from:9},
 cap:{name:'Sırrını Sakla', desc:'Gölgenin hiçbir elementte 3. seviyeye ulaşmasına izin verme.', from:21},
 streak5:{name:'Kusursuz Seri', desc:'Üst üste 5 kusursuz dalga yakala.', from:2},
 lean:{name:'Az ve Öz', desc:'En fazla 9 kule kurarak kazan.', from:5},
 nosell:{name:'Sadakat', desc:'Hiç kule satmadan kazan.', from:3},
 nospell:{name:'Büyüsüz', desc:'Hiç büyü kullanmadan kazan.', from:3}
};

/* ---------- 100 bölüm üretimi ---------- */
TD.rng = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function walk(R, avoid, minLen, maxLen, colLo, colHi) {
  const key = (c, r) => c + ',' + r;
  for (let at = 0; at < 800; at++) {
    const vis = new Set();
    const near = (c, r, ex) => { for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(c + dc, r + dr); if (k !== ex && (vis.has(k) || avoid.has(k))) return true; } return false; };
    const side = R(); let c, r, h, hd = 0, start;
    if (side < .72) { c = colLo + Math.floor(R() * (colHi - colLo + 1)); r = 0; start = [c, -1]; h = 'v'; }
    else if (side < .86 && colLo === 0) { c = 0; r = 1 + Math.floor(R() * 4); start = [-1, r]; h = 'h'; hd = 1; }
    else if (colHi === 8) { c = 8; r = 1 + Math.floor(R() * 4); start = [9, r]; h = 'h'; hd = -1; }
    else continue;
    if (avoid.has(key(c, r)) || near(c, r, null)) continue;
    vis.add(key(c, r));
    const pts = [start]; let ok = true, turns = 0, g = 0;
    while (g++ < 40) {
      let dc = 0, dr = 0, len;
      if (h === 'v') { dr = (r > 4 && r < 11 && R() < .14) ? -1 : 1; len = 2 + Math.floor(R() * 4); }
      else { dc = hd || (c <= colLo + 1 ? 1 : c >= colHi - 1 ? -1 : (R() < .5 ? -1 : 1)); hd = 0; len = 2 + Math.floor(R() * 5); }
      let mv = 0;
      for (let i = 0; i < len; i++) {
        const nc = c + dc, nr = r + dr;
        if (nc < colLo || nc > colHi || nr < 0 || nr > 14) break;
        const k = key(nc, nr);
        if (vis.has(k) || avoid.has(k) || near(nc, nr, key(c, r))) break;
        vis.add(k); c = nc; r = nr; mv++;
      }
      if (mv < 2 && !(h === 'v' && r >= 14)) { ok = false; break; }
      if (r >= 14) break;
      pts.push([c, r]); turns++; h = h === 'v' ? 'h' : 'v';
    }
    if (!ok || r < 14) continue;
    pts.push([c, 15]);
    if (vis.size < minLen || vis.size > maxLen || turns < 3) continue;
    let lo = 9, hi = -1; vis.forEach(k => { const x = +k.split(',')[0]; lo = Math.min(lo, x); hi = Math.max(hi, x); });
    if (hi - lo < Math.min(4, colHi - colLo - 1)) continue;
    return {pts, cells: vis};
  }
  return null;
}
const NAMES = [
 [['Sisli','Yosunlu','Fısıltılı','Gizli','Eski','Çiçekli','Kök','Mantarlı','Derin','Sessiz','Yeşil','Uykulu'],['Patika','Koru','Çayır','Köprü','Vadi','Pınar','Geçit','Yuva','Tepe','Bahçe','Dere','Orman']],
 [['Kızıl','Kavrulmuş','Rüzgârlı','Kemik','Altın','Yalnız','Sıcak','Unutulmuş','Tuzlu','Gölgeli','Kayıp','Serap'],['Geçit','Vaha','Kanyon','Kum Saati','Kervan Yolu','Kuyu','Tepe','Çukur','Ova','Kale','Pazar','Kemer']],
 [['Donmuş','Ayaz','Kristal','Beyaz','Sessiz','Buzlu','Soğuk','Karlı','Mavi','Parlak','Uyuyan','Rüzgârlı'],['Göl','Sırt','Mağara','Zirve','Vadi','Çağlayan','Geçit','Orman','Tepe','Köprü','Koy','Ova']],
 [['Kül','Kızgın','Kor','Yanık','Kara','Erimiş','Duman','Alevli','Sıcak','Kızıl','Çatlak','Közlü'],['Ova','Nehir','Örs','Kalp','Krater','Yamaç','Geçit','Ocak','Tepe','Vadi','Köprü','Kuyu']],
 [['Unutulmuş','Yankılı','Kırık','Mor','Rüya','Gölge','Hayalet','Sonsuz','Fısıltılı','Ay','Yıldızlı','Son'],['Kapı','Bahçe','Ay','Saray','Koridor','Ayna','Kule','Göl','Avlu','Merdiven','Köprü','Fener']]
];

/* ---------- arazi: nehir/göl, köprü, tepe ---------- */
function pathMap(paths) {
  const m = new Set();
  paths.forEach(wp => { for (let i = 0; i < wp.length - 1; i++) { let [c, r] = wp[i]; const [c2, r2] = wp[i + 1], dc = Math.sign(c2 - c), dr = Math.sign(r2 - r); for (let g = 0; g < 40; g++) { if (c >= 0 && c < 9 && r >= 0 && r < 15) m.add(c + ',' + r); if (c === c2 && r === r2) break; c += dc; r += dr; } } });
  return m;
}
function makeTerrain(L, paths, R) {
  const P = pathMap(paths), K = (c, r) => c + ',' + r, isP = (c, r) => P.has(K(c, r));
  const water = new Set(), bridges = [], hills = [];
  const roll = R(), kind = roll < .42 ? 'river' : roll < .72 ? 'lake' : 'none';
  if (kind === 'river') {
    for (let at = 0; at < 40; at++) {
      const vert = R() < .35, cells = [];
      let a = vert ? 2 + Math.floor(R() * 5) : 3 + Math.floor(R() * 9);
      const n = vert ? 15 : 9;
      for (let i = 0; i < n; i++) {
        if (i > 0 && R() < .28) { const na = Math.max(1, Math.min(vert ? 7 : 13, a + (R() < .5 ? -1 : 1))); if (na !== a) { cells.push(vert ? [a, i] : [i, a]); a = na; } }
        cells.push(vert ? [a, i] : [i, a]);
      }
      const uniq = [...new Map(cells.map(c => [K(c[0], c[1]), c])).values()];
      let ok = true, cross = [], dry = 0;
      for (const [c, r] of uniq) {
        if (!isP(c, r)) { dry++; continue; }
        const straight = vert ? (isP(c - 1, r) && isP(c + 1, r) && !isP(c, r - 1) && !isP(c, r + 1)) : (isP(c, r - 1) && isP(c, r + 1) && !isP(c - 1, r) && !isP(c + 1, r));
        const riverStraight = vert ? uniq.some(([x, y]) => x === c && y === r - 1) && uniq.some(([x, y]) => x === c && y === r + 1) : uniq.some(([x, y]) => y === r && x === c - 1) && uniq.some(([x, y]) => y === r && x === c + 1);
        if (!straight || !riverStraight) { ok = false; break; }
        cross.push([c, r, vert ? 'h' : 'v']);
      }
      if (!ok || !cross.length || cross.length > 3 || dry > 14 || dry < 7) continue;
      for (const [c, r] of uniq) if (!isP(c, r)) water.add(K(c, r));
      bridges.push(...cross); break;
    }
  } else if (kind === 'lake') {
    for (let at = 0; at < 30 && !water.size; at++) {
      const c0 = Math.floor(R() * 9), r0 = Math.floor(R() * 15); if (isP(c0, r0)) continue;
      const want = 3 + Math.floor(R() * 4), lake = [[c0, r0]], seen = new Set([K(c0, r0)]);
      while (lake.length < want) { const [c, r] = lake[Math.floor(R() * lake.length)]; const [dc, dr] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(R() * 4)]; const nc = c + dc, nr = r + dr; if (nc < 0 || nc > 8 || nr < 0 || nr > 14 || isP(nc, nr) || seen.has(K(nc, nr))) { if (R() < .1) break; continue; } seen.add(K(nc, nr)); lake.push([nc, nr]); }
      if (lake.length >= 3) lake.forEach(([c, r]) => water.add(K(c, r)));
    }
  }
  const nh = 2 + Math.floor(R() * 2), used = new Set();
  for (let h = 0, at = 0; h < nh && at < 80; at++) {
    const c = Math.floor(R() * 9), r = Math.floor(R() * 15), k = K(c, r);
    if (isP(c, r) || water.has(k) || used.has(k)) continue;
    let near = false; for (let dc = -2; dc <= 2; dc++) for (let dr = -2; dr <= 2; dr++) if (isP(c + dc, r + dr)) near = true;
    if (!near) continue;
    const grp = [[c, r]]; used.add(k);
    for (const [dc, dr] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { if (grp.length >= 1 + Math.floor(R() * 3)) break; const nc = c + dc, nr = r + dr, nk = K(nc, nr); if (nc < 0 || nc > 8 || nr < 0 || nr > 14 || isP(nc, nr) || water.has(nk) || used.has(nk)) continue; grp.push([nc, nr]); used.add(nk); }
    hills.push(...grp); h++;
  }
  return {water: [...water].map(k => k.split(',').map(Number)), bridges, hills};
}
TD.makeTerrain = makeTerrain;
TD.LEVELS = [];
(function () {
  const ENEM = () => TD.ENEMIES;
  for (let L = 1; L <= 100; L++) {
    const w = Math.floor((L - 1) / 20), k = (L - 1) % 20 + 1, R = TD.rng(L * 7717 + 31);
    let paths;
    const hm = {1: 0, 7: 1, 14: 2, 20: 3}[k];
    if (hm != null && L > 1) paths = TD.HANDMADE[w * 4 + hm];
    else if (L === 1) paths = TD.HANDMADE[0];
    else {
      const two = L % 10 !== 0 && L >= 15 && R() < (L < 50 ? .28 : .45);
      let res = null;
      if (two) {
        const a = walk(R, new Set(), 20, 32, 0, 4);
        if (a) { const av = new Set(a.cells); const b = walk(R, av, 20, 32, 4, 8); if (b) res = [a.pts, b.pts]; }
      }
      if (!res) { const a = walk(R, new Set(), 26, 48, 0, 8); res = a ? [a.pts] : TD.HANDMADE[(L * 7) % 20]; }
      paths = res;
    }
    const pool = TD.NAMES_USED || (TD.NAMES_USED = new Set());
    let name; for (let t = 0; t < 50; t++) { const n = NAMES[w][0][Math.floor(R() * 12)] + ' ' + NAMES[w][1][Math.floor(R() * 12)]; if (!pool.has(n)) { name = n; break; } }
    if (!name) name = NAMES[w][0][k % 12] + ' ' + NAMES[w][1][(k * 5) % 12] + ' ' + k; pool.add(name);
    if (L % 20 === 0) name = ['Kök Devi\'nin İni', 'Solucan Çukuru', 'Buz Anası\'nın Tahtı', 'Magma Lordu\'nun Kalbi', 'Son Fener'][w];
    if (L % 20 === 10) name = ['Kök Kapısı', 'Kum Fırtınası', 'Buz Kulesi', 'Kor Kapısı', 'Gölge Kapısı'][w];
    /* kurallar */
    const mods = [];
    const avail = Object.keys(TD.MODS).filter(m => TD.MODS[m].from <= L);
    let nm = L < 6 ? 0 : L <= 30 ? (R() < .55 ? 1 : 0) : L <= 70 ? (R() < .3 ? 2 : 1) : (R() < .6 ? 2 : 1);
    if (L % 10 === 0) nm = Math.min(nm, 1);
    while (mods.length < nm && avail.length) { const m = avail.splice(Math.floor(R() * avail.length), 1)[0]; const clash = [['quick','amnesia'],['arsenal','quick'],['arsenal','veteran']]; if (clash.some(([a, b]) => (m === a && mods.includes(b)) || (m === b && mods.includes(a)))) continue; mods.push(m); }
    const ms = Object.keys(TD.MISSIONS).filter(m => TD.MISSIONS[m].from <= L);
    const mission = L >= TD.UNLOCK.mission ? ms[Math.floor(R() * ms.length)] : null;
    const terrain = makeTerrain(L, paths, TD.rng(L * 3301 + 7));
    TD.LEVELS.push({name, paths, mods, mission, w, k, seed: Math.floor(R() * 1e9), terrain});
  }
})();

})(TD);
