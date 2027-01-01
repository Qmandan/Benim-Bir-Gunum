# v0.10 – Bostanlı dış görünümü
- `world/osm/models/exterior-details.js`: altı cephe ailesi, vitrinler, gölgelikler, pencere panjurları/perdeler, saksılar ve cephe ayrıntıları.
- `vegetation.js`: katmanlı, üç farklı ağaç formu; gövde/taç modelleme ve saksı.
- `street-furniture.js`: haritadaki sokak adlarından örnek 3B tabelalar; yerleri kurgusal ve yaya koridoru dışında.
- `world/life/models.js`: daha ince oranlı eklem hareketli karakterler, otomobil gövde profili, yan aynalar, tekerlekler, farlar.
- `engine/materials/surfaces.js`: tuğla, karo, panjur ve tente yüzey haritaları; mevcut asfalt/bitki dokusu revizyonu.
- `src/engine/mesh-batches.js`: 80 birimlik bölgesel malzeme grupları, karakterlere ortak köşelerde normal yumuşatma.
- Harita ve çarpışma ağı korunur. Yakın çevredeki ayrıntılar artırılıp uzaktaki yan cepheler sadeleştirilmiştir.
- Fotoğraf/Street View veya gerçek bina cephe taraması kullanılmamıştır. Dış cepheler, tabela yerleri ve vitrin çeşitleri temsili modellerdir. Dinamik gölgeler yaklaşık, fiziksel cihaz performansı doğrulanmamıştır.

