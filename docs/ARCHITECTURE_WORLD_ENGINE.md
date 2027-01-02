# Faz 7 — Bostanlı mimari dünya motoru

## Amaç ve sınır

`v0.23.0-dev` önceki insan animasyon, GLB, fizik ve navigasyon motorlarını korur. [Unmotor şehir inşası](https://github.com/azakhary/unmotor/tree/main/skills/building-cities), [scenery](https://github.com/azakhary/unmotor/tree/main/skills/modeling-scenery) ve [profiling](https://github.com/azakhary/unmotor/tree/main/skills/profiling-performance) rehberlerindeki tek sahne pilotu, tek sorumlu modül ve geometri bütçesi kavramları uyarlandı. Unmotor veya Three.js çalışma zamanı eklenmedi. OSM2World kullanılmadı; mevcut OSM türev verisi doğrudan kullanılıyor, dolayısıyla bina ayak izleri ve tahmini yükseklikleri değiştirilmedi. Gerçek özel ev, pencere ya da balkon ayrıntıları çıkarılmadı; cephe tasarımları özgün ve temsilîdir.

## Bağımsız modüller

- `dist/src/world/osm/models/architecture-plan.js`: 56 bina için deterministik, her kamu odağına ve kurgusal ev alanına sıra ile öncelik veren detay seçimi; özel kamu binası modellerini dışarıda bırakır. Sabit detay bütçesi ve dört malzeme profili; çevrimdışı çalışır.
- `dist/src/world/osm/models/architecture-detail.js`: pencere nişi, bağımsız pencere/kapı materyalleri, gerçek çıkıntılı balkon tabanı ve korkuluk, çatı kenarı. Mevcut ortak yüzey geometri API'sini kullanır (Babylon ve CPU). Dış görünüm dışında etki yapmaz; çarpışma, kayıt ve rota modülleri değişmez.
- `dist/src/world/osm/models/apartment.js`: seçili cephede her katta bir hacimli detay bölmesi, diğer bölmeler mevcut fotoğrafik atlas; uzak cephelerde atlasla tekrar eden yatay çizgiler ve zemin şeritleri azaltıldı. Bu, kalite dağılımında kasıtlı bir bütçe tercihidir.

## Kontroller

- Şehir geometrisi: 542.601 → 546.639 vertex (%0,75 artış), önceki 548.715 sınırının altında. Bu sayım FPS ölçümü değildir.
- 56 detaylı bina seçimi; kurgusal ev seçenekleri ve kamu odaklarının yakınlığı test edilir. Geometri sonlu, OSM çatı düzlemi korunmuş, yeni öğeler çarpışma eklemiyor. Okul-market rotası önce/sonra eşit.
- `npm run build` ve `npm test` çalıştırılır; gerçek mobil GPU, FPS, ısınma ve tüm günlük senaryo henüz ölçülmedi.
- [CPU ön izlemesi](architecture-preview.jpg): okul çevresindeki kamu yolundan, oyun yazılımsal çizicisi ve yerel fotoğrafik dokularla üretilmiş çevrimdışı kare. Tarayıcı ekran görüntüsü değildir; kamera, kullanıcı arayüzü ve NPC'ler olmadan mimariyi gösterir. Canvas gölge maskesi mock olduğundan yer gölgesi gösterilmez. Birebir gerçek sokak fotoğrafı değildir.

## Sonraki işler

Bölge paketlerini talebe göre yükleme/boşaltma; daha çeşitli bina ve sokak modelleri; kamu binalarını referanslara göre modelleme; gerçek cihazda görüntü/FPS kanıtı. Ana dal ve Pages yayını bu ayrı geliştirme paketinin dışında tutuldu.
