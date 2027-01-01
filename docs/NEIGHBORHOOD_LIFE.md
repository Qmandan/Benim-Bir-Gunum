# v0.9 – Yaşayan Bostanlı
- `world/life/routes.js`: OSM yol türlerinden güvenli örnek araç ve yaya koridorları; bina kontrolü. Gerçek güzergâh geometrisi korunur.
- `traffic.js`: kurgusal yaya geçitleri, 24 saniyelik ışık döngüsü, görsel uyarı. Belediye sinyal konumlarının doğrulanmış verisi değildir.
- `models.js`: renk çeşitleri, paylaşılan dört kareli yürüme animasyonu ve düşük poligonlu araçlar.
- `motion.js`: yakın çevreyle sınırlı hareket, yaya/oyuncu ve kırmızı ışık önceliği, kısa araç devriyeleri, parkta hareket eden iki kurgusal arkadaş. Park sohbet/oyun seçimi etkinlikleri mevcut oyun API'sini kullanır.
- `daylight.js`: oyun saatine göre gökyüzü, güneş yönü, renk, aydınlık; iç mekân aydınlığı korunur.
- Gölge: dinamik varlıklar için basit temas gölgeleri; bina gölgeleri ve fiziksel ışın izleme yoktur. Canvas uyumluluğunda yalnızca gökyüzü/aydınlık değişir.
- Tam trafik mikrosimülasyonu değildir: araçlar yerel yol kesimlerinde dönerek dolaşır; yaya geçidi ve trafik davranışları oyun için sadeleştirilmiştir. Harita ağı, görevler ve kayıt şeması değişmedi.
