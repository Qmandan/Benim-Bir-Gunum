# Bostanlı görsel referansları — v0.13

Bu sürüm kamusal dış görünüş referanslarından esinlenen özgün, prosedürel 3B modeller kullanır. Kaynak görseller oyun dosyalarına kopyalanmaz. OSM geometri atfı mevcut biçimiyle korunur. Kaynakların tarihleri farklıdır; güncel cephelerin tüm ayrıntıları doğrulanmış değildir.

| Mekân | Kamusal referans | Uygulanan karakter |
| --- | --- | --- |
| Mustafa Reşitpaşa İlkokulu | [MEB](https://turkmasha.meb.gov.tr/turkiye/izmir/karsiyaka/mustafa-resitpasa-ilkokulu) | Taş kaplama ve mavi pencere doğramaları; kurgusal mimari detaylar. |
| 3M Migros | [Cephe referansı](https://www.gercekgundem.com/yurttan-haberler/99831/izmir-buyuksehirde-migros-ve-katli-otopark-ihalesi-sonuclandi) | Açık yeşil katlı cephe ve yatay açıklıklar, turuncu tabela. |
| Suat Taşer Tiyatrosu | [Yenileme görseli](https://www.egeninsesi.com/haber/215321-bostanli-suat-taser-tiyatrosu-yenilendi) | Açık renk çatı örtüsü ve cephe karakteri. |
| Park Kafe | [Kent A.Ş.](https://karsiyakakentas.com/park-kafe/) | Koyu metal doğramalar, sıcak ahşap, temsili bahçe mobilyaları. |

Apartmanlar, pastane ve iç mekânlar özgün temsilî modellerdir. Çocuk ve aileye ait konut adresi, gerçek okul iç planı veya erişim ayrıntısı kaydedilmez. Keşif noktaları oyun içindeki kamusal yol grafiğinden hesaplanır.

## Bağımsız modüller

- `dist/src/world/osm/models/public/`: her kamusal yapı ayrı model.
- `dist/src/world/osm/models/exterior-details.js`: ortak cephe donatıları.
- `dist/src/engine/materials/surfaces.js`: özgün taş, sıva, asfalt, cam ve çatı doku üretimi.
- `dist/src/engine/frustum.js`: görüş alanı dışında kalan statik yüzeyleri eleme.
- `dist/src/world/osm/viewpoints.js`: 10 kamusal keşif hedefi, görünüş ve navigasyon.
- `tests/visual-v13.test.js`: geometri, yönlendirme, doku ve erişilebilirlik kontrolleri.

Keşif menüsü oyuncuyu seçilen noktaya mevcut yol ağından götürür; ulaştığında kamera temsili yapıya döner. Keşif ilerlemesi yerel oyun kaydındadır. Görüntüler gerçek sokak fotoğrafı veya birebir 3B tarama değildir.
