(() => {
  'use strict';
  const brand = window.BRAND;
  const tr = {
    navProjects:'Projeler',navApproach:'Yaklaşımımız',navAbout:'Hakkımızda',
    heroLabel:'İŞ ODAKLI YAZILIM GELİŞTİRME',heroLine1:'Gerçek ihtiyaçlar.',heroLine2:'Akıllı çözümler.',
    heroDesc:'Günlük iş akışlarını sadeleştiren, sahadan ilham alan masaüstü ve mobil yazılımlar geliştiriyoruz.',
    explore:'Projeleri keşfet',learn:'Nasıl çalışıyoruz?',desktopPreview:'Masaüstü önizleme',
    rx:'E-Reçete',rights:'Hak Sorgulama',summary:'Özet',rxSearch:'E-Reçete Sorgula',demo:'Örnek ekran',identity:'Kimlik Numarası',code:'Reçete Kodu',search:'Sorgula',far:'Uzak',near:'Yakın',right:'Sağ',left:'Sol',
    visualCaption:'Masaüstü uygulaması ve mobil tasarım · Örnek görünüm',
    projectsLabel:'PROJELER',projectsTitle:'Sahada başlayan çözümler.',projectsDesc:'İşin içinden gelen ihtiyaçları, kullanımı kolay yazılımlara dönüştürüyoruz.',
    projectType:'MASAÜSTÜ & MOBİL',projectDesc:'Optik mağazalarının reçete ve hak sorgulama iş akışlarını tek bir arayüzde düzenlemek için geliştirilen bağımsız yazılım projesi.',
    desktopTab:'Masaüstü',mobileTab:'Mobil prototip',desktopStatus:'Geliştirme ve kullanım testleri',mobileStatus:'Mobil prototip · Örnek veri modu',
    rightsSummary:'Hak Sahibi Özeti',rightLens:'Sağ Cam Hakkı',leftLens:'Sol Cam Hakkı',frame:'Çerçeve Hakkı',
    projectNote:'Bağımsız bir geliştirme projesidir; resmî SGK uygulaması değildir. Mobil sürüm ve kayıt işlevleri henüz geliştirme aşamasındadır.',
    approachLabel:'YAKLAŞIMIMIZ',approachTitle:'İyi yazılım, iyi bir deneyimdir.',approachDesc:'Tasarımı, işlevselliği ve sürdürülebilir geliştirmeyi birlikte düşünüyoruz.',
    p1Title:'Gerçek ihtiyaçlar',p1Desc:'Kullanıcının günlük işini anlamadan çözüm üretmiyoruz.',
    p2Title:'Sade deneyim',p2Desc:'Gereksiz adımlar yerine anlaşılır, amaca yönelik arayüzler.',
    p3Title:'Sorumlu geliştirme',p3Desc:'Gizliliği, veri güvenliğini ve bakım kolaylığını önceliklendiriyoruz.',
    aboutLabel:'HAKKIMIZDA',aboutTitle:'Amacı olan yazılım.',aboutDesc:'{brand}, iş yaşamında karşılaşılan pratik ihtiyaçlara yönelik yazılım projeleri geliştiren bağımsız bir teknoloji markasıdır. Ürünlerimizi adım adım, kullanıcı deneyimini merkeze alarak geliştiriyoruz.',
    githubFollow:"GitHub'da takip edin",backToTop:'Yukarı çık ↑',
    desktopFeatures:['Reçete bilgilerini okunaklı görüntüleme','Hak durumu ve numara karşılaştırması','Karekod kayıt alanları için yerel önizleme'],
    mobileFeatures:['Telefon ekranlarına uyarlanmış arayüz','Örnek verilerle reçete ve hak sorgulama','Android ve iOS için geliştirme süreci'],
    home:'Ana sayfa',menu:'Menü',title:'İş odaklı yazılım geliştirme'
  };
  const en = {
    navProjects:'Projects',navApproach:'Our approach',navAbout:'About',
    heroLabel:'WORKFLOW-FOCUSED SOFTWARE',heroLine1:'Real needs.',heroLine2:'Smart solutions.',
    heroDesc:'We develop desktop and mobile software inspired by real-world needs, making everyday workflows simpler.',
    explore:'Explore projects',learn:'How we work',desktopPreview:'Desktop preview',
    rx:'E-prescription',rights:'Eligibility check',summary:'Summary',rxSearch:'E-prescription lookup',demo:'Sample screen',identity:'Identity number',code:'Prescription code',search:'Search',far:'Distance',near:'Near',right:'Right',left:'Left',
    visualCaption:'Desktop application and mobile design · Illustrative preview',
    projectsLabel:'PROJECTS',projectsTitle:'Solutions grounded in real work.',projectsDesc:'We turn everyday workplace needs into software that is easy to use.',
    projectType:'DESKTOP & MOBILE',projectDesc:'An independent software project designed to organize prescription and eligibility workflows for optical stores in one interface.',
    desktopTab:'Desktop',mobileTab:'Mobile prototype',desktopStatus:'Development and usage testing',mobileStatus:'Mobile prototype · Sample data mode',
    rightsSummary:'Eligibility summary',rightLens:'Right lens eligibility',leftLens:'Left lens eligibility',frame:'Frame eligibility',
    projectNote:'An independent development project, not an official SGK application. The mobile version and registration features remain in development.',
    approachLabel:'OUR APPROACH',approachTitle:'Good software is a good experience.',approachDesc:'We bring design, functionality and maintainability together.',
    p1Title:'Real needs',p1Desc:'We start by understanding the work people do every day.',
    p2Title:'Simple experiences',p2Desc:'Clear, purposeful interfaces instead of unnecessary steps.',
    p3Title:'Responsible development',p3Desc:'We prioritize privacy, data security and maintainability.',
    aboutLabel:'ABOUT',aboutTitle:'Software with purpose.',aboutDesc:'{brand} is an independent technology brand developing software projects for practical workplace needs. We build our products step by step, with the user experience at the center.',
    githubFollow:'Follow on GitHub',backToTop:'Back to top ↑',
    desktopFeatures:['Clear presentation of prescription information','Eligibility and prescription comparison','Local preview for barcode registration fields'],
    mobileFeatures:['An interface adapted for phone screens','Prescription and eligibility demo with sample data','Development for Android and iOS'],
    home:'Home',menu:'Menu',title:'Workflow-focused software development'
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
