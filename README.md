# CODVEX SOFTWARE — Kurumsal portföy, v0.1

Bu klasör, masaüstü ve mobil cihazlarda çalışan, bağımlılıksız bir statik web sitesidir.
`index.html` dosyasını tarayıcıda açarak önizleyin. Sunucu, Python veya Node.js gerekmez.

## Dosyalar
- index.html: sayfa yapısı ve içerik
- styles.css: duyarlı tasarım
- brand.js: marka adı, alt başlık, logo, renkler, GitHub bağlantısı ve varsayılan dil
- site.js: Türkçe/İngilizce içerikler, platform seçimi ve mobil menü
- assets/mark.svg: mevcut CODVEX amblemi
- assets/wordmark.svg: üst menü ve alt bilgi için hizalanmış vektör logo
- .nojekyll: GitHub Pages'ın standart statik dosya sunumu için

## Marka ve alan adı değişikliği
Marka ayarlarını brand.js'de değiştirin; yeni amblemi assets/mark.svg yerine koyun. Tam vektör logonuzu assets/wordmark.svg yerine koyun veya wordmark ayarını null yaparak dinamik marka yazılarını kullanın.
JavaScript kapalı tarayıcılar için index.html'deki yedek marka adını, açıklamayı ve bağlantıları da güncelleyin. Ana renklerin başlangıç değerleri styles.css içindedir.
Site herhangi bir alan adına sabitlenmemiştir. Tüm dosyaları başka bir statik barındırma servisine taşıyabilir veya GitHub Pages üzerinde özel alan adı tanımlayabilirsiniz.

## Yayın
Önce tasarımı inceleyin. GitHub'da MEDULA Asistan'ın özel kaynak kodu deposundan ayrı bir web sitesi deposu kullanın.
Önerilen depo: codvexsoftware/codvexsoftware.github.io
GitHub Pages ayarlarında main dalını ve /(root) klasörünü seçin.
URL: https://codvexsoftware.github.io/ (yayın başarıyla oluşturulduktan sonra).

Bu paket yalnızca kamuya açık tanıtım içeriği ve örnek arayüzler içerir.
Gerçek hasta verisi, hesap bilgisi, MEDULA oturum bilgileri veya özel uygulama kaynak kodu eklemeyin.
Canlı MEDULA bağlantısı, veri toplama, analiz servisi ya da işlevsel reçete sorgulaması içermez.
