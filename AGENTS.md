# CODVEX SOFTWARE — kurumsal web sitesi geliştirme rehberi

Bu depo GitHub Pages üzerinde sunulan **kamuya açık**, bağımlılıksız statik tanıtım sitesidir. Önce README.md ve PROJECT_STATUS.md dosyalarını, güncel Git geçmişini ve kaynak kodu oku.

## Mimari
- `index.html`: sayfa yapısı, JavaScript kapalı durumdaki yedek içerik.
- `styles.css`: duyarlı masaüstü/mobil tasarım.
- `brand.js`: marka adı, logo, bağlantılar, başlangıç renkleri ve dil.
- `site.js`: Türkçe/İngilizce içerik, mobil navigasyon, platform görünümü, örnek galeri ve önizleme etkileşimleri.
- `assets/`: marka görselleri ve temsili arayüz SVG'leri. `.nojekyll`: Pages statik sunumu.
- Tasarım ve metin değişikliklerini iki dilde tutarlı uygula. Marka ayarı ve HTML yedek içeriğini eşleştir; masaüstü/mobil erişilebilirliği, galeri, klavye ve odak davranışını koru.

## Kamuya açık içerik
- Bu site yalnızca ürün tanıtımıdır; canlı MEDULA bağlantısı, reçete sorgulama, sağlık verisi toplama, hesap veya analiz servisi içermez.
- Temsili arayüz görsellerinin örnek olduğunu belirt. Gerçek hasta, T.C. kimlik no, sağlık verisi, oturum, şifre, lisans/anahtar, özel uygulama kaynağı veya kamuya açık olmayan proje bilgilerini hiçbir dosyaya koyma.
- Ürün özelliklerini doğrulamadan yayınlama; prototip, örnek, plan ve gerçekten yayınlanmış işlevleri ayrı ifade et. Markaların/varlıkların kullanım haklarına dikkat et. Resmî kurumun sitesi veya onaylı ürünü olduğu izlenimini verme.

## Test ve yayın
- `index.html` yerel tarayıcıda açılabilir; derleme veya sunucu gerektirmez.
- Türkçe/İngilizce, masaüstü ve mobil genişlikler, menü, platform değiştirme, galeri/modal, zoom, Escape/klavye kullanımı, bozuk bağlantı ve tarayıcı konsolunu kontrol et. JS kapalı yedek metnini ve varlık yollarını da doğrula.
- Yayın kaynağı `main` / kök dizin (README'deki Pages ayarı). Yayın sonucu ve siteye erişimi kontrol etmeden yeni sürümün canlı olduğunu söyleme.
- Küçük, geri alınabilir commit yap; force-push ve kapsam dışı değişiklikten kaçın; yeni durum ve test bilgisini güncelle.
