# v0.14 — Fotoğrafik malzeme ve cephe paketi

- `dist/assets/materials/neighborhood-atlas.jpg`: asfalt, mineral sıva, beton kaldırım, cam yansıması.
- `dist/assets/materials/facade-atlas.jpg`: panjurlu pencere, cam balkon, demir balkon ve temsili mağaza vitrini.
- Her iki atlas bu oyun için yapay zekâ ile özgün olarak üretilmiştir; belirli gerçek konutları veya dükkânları göstermez. 1024 × 1024 JPEG atlasları yalnızca oyunun kendi yayın adresinden yüklenir.
- `photo-surfaces.js` atlasları dört bağımsız yüzeye böler. `surfaces.js` hem CPU yazılımsal çizim hem Babylon.js için malzeme üretir, dosya yüklenmezse prosedürel doku kullanır.
- `apartment.js` gerçek GIS bina izlerini değiştirmez. Cephe bayları fotoğrafik yüzey kullanır, seçili ön cepheler geometrik balkonları korur. Fotoğrafik kaplama 3B tarama değildir.
- Yakın yüzeylerde 256×256 doku, sabit bakışta yüksek yedek çizim çözünürlüğü, belirgin ışık/gölge, kavşak üstünde gereksiz kaldırım çizgilerini azaltma ve araç modelinin yönünü düzeltme.
- `interiors/soft-furniture.js` yuvarlatılmış döşeme, yastık ve yatak modellerini ayrı tutar; çarpışma alanları korunur.
- GPU gölgeleri otomatik/yüksek kalite modlarında; düşük kalite modunda kapalıdır. Cihazdaki performans GPU/CPU ve ekran çözünürlüğüne göre farklı olabilir.

Sınırlar: atlaslar temsili ve tekrarlanabilir; landmark mimarisi yaklaşık, insan ve hayvan modelleri henüz basit, cam yansıması gerçek zamanlı değil. Fotoğrafik kaplamaların 3B çıkıntısı yalnız geometrik model bulunan ön cephelerde gerçektir.
