(() => {
  'use strict';
  const brand = window.BRAND;
  const tr = {
    navProjects:'Projeler',navApproach:'Yaklaşımımız',navAbout:'Hakkımızda',
    heroLabel:"OPTİK MAĞAZALARI İÇİN",heroLine1:"MEDULA",heroLine2:"Asistan",
    heroDesc:"E-reçeteyi sorgulayın, cam değerlerini ve hak bilgilerini inceleyin. Kaydetmeden önce ürünleri tek ekranda kontrol edin.",
    explore:"Ekranları incele",learn:'Nasıl çalışıyoruz?',desktopPreview:'Masaüstü önizleme',
    rx:'E-Reçete',rights:'Hak Sorgulama',summary:'Özet',rxSearch:'E-Reçete Sorgula',demo:'Örnek ekran',identity:'Kimlik Numarası',code:'Reçete Kodu',search:'Sorgula',far:'Uzak',near:'Yakın',right:'Sağ',left:'Sol',
    visualCaption:"MEDULA Asistan 0.2.25 · Örnek görünüm",
    projectsLabel:'PROJELER',projectsTitle:"Reçeteden arşive",projectsDesc:"E-reçete sorgusunu, kayıt onayını, yerel arşivi ve aylık özeti örnek verilerle inceleyin.",
    projectType:'MASAÜSTÜ & MOBİL',projectDesc:"Reçete bilgileriyle karekod alanlarını yan yana görün. Geçmiş sorgulara yerel arşivden ulaşın.",
    desktopTab:'Masaüstü',mobileTab:'Mobil prototip',desktopStatus:"Masaüstü · Sürüm 0.2.25",mobileStatus:'Mobil prototip · Örnek veri modu',
    rightsSummary:'Hak Sahibi Özeti',rightLens:'Sağ Cam Hakkı',leftLens:'Sol Cam Hakkı',frame:'Çerçeve Hakkı',
    projectNote:"CODVEX MEDULA Asistan bağımsız bir yazılımdır. SGK’nın resmî uygulaması değildir. Görseller 0.2.25 sürümü temel alınarak örnek verilerle çizildi. Mobil sürüm prototiptir.",
    approachLabel:'YAKLAŞIMIMIZ',approachTitle:'İyi yazılım, iyi bir deneyimdir.',approachDesc:'Tasarımı, işlevselliği ve sürdürülebilir geliştirmeyi birlikte düşünüyoruz.',
    p1Title:'Gerçek ihtiyaçlar',p1Desc:'Kullanıcının günlük işini anlamadan çözüm üretmiyoruz.',
    p2Title:'Sade deneyim',p2Desc:'Gereksiz adımlar yerine anlaşılır, amaca yönelik arayüzler.',
    p3Title:'Sorumlu geliştirme',p3Desc:'Gizliliği, veri güvenliğini ve bakım kolaylığını önceliklendiriyoruz.',
    aboutLabel:'HAKKIMIZDA',aboutTitle:'Amacı olan yazılım.',aboutDesc:'{brand}, iş yaşamında karşılaşılan pratik ihtiyaçlara yönelik yazılım projeleri geliştiren bağımsız bir teknoloji markasıdır. Ürünlerimizi adım adım, kullanıcı deneyimini merkeze alarak geliştiriyoruz.',
    githubFollow:"GitHub'da takip edin",backToTop:'Yukarı çık ↑',
    desktopFeatures:["Kayıt öncesinde cam ve çerçeve kontrolü","Tarih aralığına ve kayıt durumuna göre arama","Aylık özet ve günlük sorgu grafiği"],
    mobileFeatures:['Telefon ekranlarına uyarlanmış arayüz','Örnek verilerle reçete ve hak sorgulama','Android ve iOS için geliştirme süreci'],
    home:'Ana sayfa',menu:'Menü',title:"MEDULA Asistan",
    views:["E-Reçete","Kayıt onayı","Arşiv","Özet"],
    zoom:"Büyüt",
    fit:"Sığdır",
    close:"Kapat",
    prev:"Önceki",
    next:"Sonraki",
    alts:["Cam değerleri ve karekod alanları","Kayıt öncesi ürün kontrolü","Tarih aralığına göre yerel reçeteler","Aylık sayılar ve günlük sorgular"]
  };
  const en = {
    navProjects:'Projects',navApproach:'Our approach',navAbout:'About',
    heroLabel:"FOR OPTICAL STORES",heroLine1:"MEDULA",heroLine2:"Asistan",
    heroDesc:"Look up an e-prescription, check lens values and eligibility, then review the products before saving.",
    explore:"Explore the screens",learn:'How we work',desktopPreview:'Desktop preview',
    rx:'E-prescription',rights:'Eligibility check',summary:'Summary',rxSearch:'E-prescription lookup',demo:'Sample screen',identity:'Identity number',code:'Prescription code',search:'Search',far:'Distance',near:'Near',right:'Right',left:'Left',
    visualCaption:"MEDULA Asistan 0.2.25 · Sample view",
    projectsLabel:'PROJECTS',projectsTitle:"From lookup to archive",projectsDesc:"Explore prescription lookup, confirmation, the local archive and the monthly overview with sample data.",
    projectType:'DESKTOP & MOBILE',projectDesc:"View prescription details alongside product code fields. Find previous searches in the local archive.",
    desktopTab:'Desktop',mobileTab:'Mobile prototype',desktopStatus:"Desktop · Version 0.2.25",mobileStatus:'Mobile prototype · Sample data mode',
    rightsSummary:'Eligibility summary',rightLens:'Right lens eligibility',leftLens:'Left lens eligibility',frame:'Frame eligibility',
    projectNote:"CODVEX MEDULA Asistan is independent software and is not an official SGK application. Illustrations are based on version 0.2.25 with sample data. The mobile version is a prototype.",
    approachLabel:'OUR APPROACH',approachTitle:'Good software is a good experience.',approachDesc:'We bring design, functionality and maintainability together.',
    p1Title:'Real needs',p1Desc:'We start by understanding the work people do every day.',
    p2Title:'Simple experiences',p2Desc:'Clear, purposeful interfaces instead of unnecessary steps.',
    p3Title:'Responsible development',p3Desc:'We prioritize privacy, data security and maintainability.',
    aboutLabel:'ABOUT',aboutTitle:'Software with purpose.',aboutDesc:'{brand} is an independent technology brand developing software projects for practical workplace needs. We build our products step by step, with the user experience at the center.',
    githubFollow:'Follow on GitHub',backToTop:'Back to top ↑',
    desktopFeatures:["Review lenses and frames before saving","Search by date range and registration status","Monthly totals and daily lookup chart"],
    mobileFeatures:['An interface adapted for phone screens','Prescription and eligibility demo with sample data','Development for Android and iOS'],
    home:'Home',menu:'Menu',title:"MEDULA Asistan",
    views:["Prescription","Confirmation","Archive","Overview"],
    zoom:"Enlarge",
    fit:"Fit",
    close:"Close",
    prev:"Previous",
    next:"Next",
    alts:["Lens values and product codes","Review before registration","Local prescriptions by date range","Monthly totals and daily lookups"]
  };
  const translations = {tr,en};
  let language = brand.defaultLanguage in translations ? brand.defaultLanguage : 'tr';
  let platform = 'desktop';
  const fullName = brand.name + ' ' + brand.suffix;
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];
  document.documentElement.style.setProperty('--navy',brand.primary);
  document.documentElement.style.setProperty('--accent',brand.accent);
  qa('[data-brand]').forEach(el => el.textContent=brand.name);
  qa('[data-suffix]').forEach(el => el.textContent=brand.suffix);
  qa('[data-logo]').forEach(el => el.src=brand.logo);
  qa('[data-wordmark]').forEach(el => {
    el.hidden = !brand.wordmark;
    if (brand.wordmark) {
      el.src=brand.wordmark;
      el.alt=fullName;
      el.addEventListener('error',()=>{
        el.hidden=true;
        el.parentElement.querySelectorAll('[data-brand-fallback]').forEach(part=>part.hidden=false);
      },{once:true});
    }
  });
  qa('[data-brand-fallback]').forEach(el => el.hidden=Boolean(brand.wordmark));
  q('link[rel="icon"]').href=brand.logo;
  q('meta[name="theme-color"]').content=brand.primary;
  qa('[data-github]').forEach(el => el.href=brand.github);
  q('#year').textContent = new Date().getFullYear();
  const images=['recete','onay','arsiv','ozet'];
  const viewer=q('#viewer'), pan=q('.pan');
  let selected=1;
  function fitImage(){
    pan.classList.remove('full');
    q('#zoom').textContent=translations[language].zoom;
    q('#zoom').setAttribute('aria-pressed','false');
    pan.scrollTop=pan.scrollLeft=0;
  }
  function showScreen(index){
    const d=translations[language];
    selected=(index+images.length)%images.length;
    qa('[data-screen]').forEach((button,i)=>{
      button.textContent=d.views[i];
      button.setAttribute('aria-pressed',String(i===selected));
    });
    for(const [selector,i] of [['#hero-open',0],['#gallery-open',selected]]){
      q(selector).setAttribute('aria-label',d.zoom+' · '+d.alts[i]);
      q(selector+' img').alt=d.alts[i];
    }
    q('#gallery-open img').src='assets/'+images[selected]+'.svg';
    q('#caption').textContent=d.alts[selected];
    q('#dismiss').setAttribute('aria-label',d.close);
    if(viewer.open){
      q('#large').src=q('#gallery-open img').src;
      q('#large').alt=d.alts[selected];
      q('#view-title').textContent=d.views[selected]+' · '+(selected+1)+' / '+images.length;
      fitImage();
    }
  }
  qa('[data-screen]').forEach(el=>el.addEventListener('click',()=>showScreen(Number(el.dataset.screen))));
  function enlarge(index){
    viewer.showModal();
    showScreen(index);
  }
  q('#hero-open').onclick=()=>enlarge(0);
  q('#gallery-open').onclick=()=>enlarge(selected);
  q('#dismiss').onclick=()=>viewer.close();
  q('#prev').onclick=()=>showScreen(selected-1);
  q('#next').onclick=()=>showScreen(selected+1);
  q('#zoom').onclick=()=>{
    if(pan.classList.contains('full'))return fitImage();
    pan.classList.add('full');
    q('#zoom').textContent=translations[language].fit;
    q('#zoom').setAttribute('aria-pressed','true');
  };
  viewer.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      showScreen(selected+(e.key==='ArrowRight'?1:-1));
    }
  };
  viewer.onclick=e=>{
    if(e.target===viewer)viewer.close();
  };
  function updatePlatform(){
    const d = translations[language];
    qa('[data-platform]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.platform===platform)));
    q('.platform-status b').textContent = d[platform+'Status'];
    qa('[data-feature]').forEach(el => el.textContent=d[platform+'Features'][Number(el.dataset.feature)]);
    q('.project-screen').hidden = platform!=='desktop';
    q('.project-mobile').hidden = platform!=='mobile';
  }
  function updateLanguage(){
    const d=translations[language];
    document.documentElement.lang=language;
    document.title=fullName+' — '+d.title;
    q('meta[name="description"]').content=d.heroDesc;
    qa('[data-t]').forEach(el => { const value=d[el.dataset.t]; if(typeof value==='string')el.textContent=value.replaceAll('{brand}',fullName); });
    qa('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===language)));
    q('.header .brand').setAttribute('aria-label',d.home);
    q('.menu-toggle').setAttribute('aria-label',d.menu);
    q('#nav').setAttribute('aria-label',d.menu);
    q('.visual').setAttribute('aria-label',d.visualCaption);
    updatePlatform();
    showScreen(selected);
  }
  qa('[data-lang]').forEach(el=>el.addEventListener('click',()=>{language=el.dataset.lang;updateLanguage();}));
  qa('[data-platform]').forEach(el=>el.addEventListener('click',()=>{platform=el.dataset.platform;updatePlatform();}));
  const menu=q('.menu-toggle'), nav=q('#nav');
  const closeNav=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');};
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  qa('#nav a').forEach(el=>el.addEventListener('click',closeNav));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav();});
  updateLanguage();
})();
