# v0.5 — Bostanlı 3B mimarisi

- `city-world.js`: haritadan katmanlar, gerçek bina izleri, modül çağrıları.
- `models/facade.js`: dışa bakan duvar koordinatları, paneller, cam, balkon ve özgün blok yazılar.
- `models/apartment.js`: bina kimliğine bağlı deterministik mimari çeşitlilik (kişisel mülk verisi yoktur).
- `models/landmarks.js`: 384738291 Migros, 377719863 Suat Taşer, 867141367 okul alanındaki bina, 37246474 iskele. Park Kafe ve çocuk oyun alanı özgün temsili modellerdir.
- `models/streetscape.js`: parkların OSM çokgenlerinde ağaçlar, kaldırım kenarları ve yol dışında lambalar.

Gerçek geometri OSM (ODbL) veri setinden gelir. Görsel özellikler yaklaşık olup fotoğraf, gerçek iç mekân planı, marka görseli veya özel adres kopyası kullanılmaz. Model ayrıntısı simülasyon ve yürüyüş grafiğinden ayrılmıştır. Dünya için 475 bin köşe bütçesi test edilir; cephe detayları uzun yüzlerde yoğunlaştırılır. Okul ve iskele yükseklikleri görünüm için yaklaşık olarak ayarlanmıştır.
