# Bostanlı oyun dünyası (v0.3)

İzmir Karşıyaka Bostanlı sahilinden esinlenen özgün ve sıkıştırılmış, yürünebilir mahalle. Gerçek binaların adresleri veya birebir sokak geometrisi kullanılmaz. Ev, okul, market, park ve hayvan bakım merkezi mevcut konumlarını korur. Yeni sahil bölgesi, dere köprüsü ve deniz sınırı ayrı modülde tasarlanır.

- Sahil geometrisi: dist/src/world/bostanli.js
- Dünya birleştirme: dist/src/world/world.js
- Yürünebilir alanlar, engeller: dist/src/engine/navigation.js
- Görevler: dist/src/gameplay/activities.js
- Bölge ve gün durumu: dist/src/gameplay/simulation.js
- Çizim: src/engine/babylon-adapter.js
- Testler: tests/bostanli.test.js, tests/babylon.test.js

Kıyıdaki ahşap oturma terası, yaya köprüsü, bisiklet ve yürüyüş alanları için İzmir Büyükşehir Belediyesi'nin Bostanlı kıyı düzenlemesi referans alınmıştır. Tüm 3D geometri bu proje için üretildi. Deniz ve dere yürüyüş için kapalıdır; köprü bağlantı sağlar.

Henüz fotogerçekçi değildir. Gerçek cihazda GPU performansı, kaliteli glTF modelleri, ayrıntılı trafik, fizik ve karakter animasyonu ileriki aşamalardadır.

## Kamusal konumlarla yeniden düzenleme

Kıyı prototipi, gerçek mekânların göreli kuzey/güney ve doğu/batı konumlarına göre yeniden düzenlendi. Kamusal referans noktaları WGS84 olarak bostanli-geography.js içindedir. Model boyutları oyun için sıkıştırılmıştır; yol çizgileri henüz gerçek GIS merkez çizgileri değildir.

- Suat Taşer Tiyatrosu: https://www.visitizmir.org/tr/Destinasyon/8955
- Park Kafe ve çocuk parkı: https://www.karsiyaka.bel.tr/park-kafe
- 3M Migros: Şehitler Bulvarı, kamusal mağaza konumu.
- Mustafa Reşitpaşa İlkokulu: https://mrpilkokulu.meb.k12.tr/tema/iletisim.php — yalnızca dış konum referansı; iç mekân ve karakterler kurgusal.
- Uluoğlu Pastanesi: kamusal işletme; oyun içi pastane ve etkinlikler kurgusal.

Kişisel ev adresi, gerçek öğrenciler veya özel kişi verisi bu depoda yer almaz. Ev generik bir oyun alanıdır.
Sonraki adım: OpenStreetMap'ten lisansına uygun gerçek yol, bina sınırı ve kıyı geometrisi verisini içe aktarma, yaya rotaları ve yol geçişlerini yeniden oluşturma; ardından halkın erişimine açık cephelerden özgün 3D modeller.

## v0.4 — Gerçek OSM coğrafyası

2027-01-01 tarihinde OpenStreetMap API üzerinden indirilen Bostanlı kesiti: 27.092,38.450,27.105,38.460. Yaklaşık 1.13 × 1.11 km, WGS84 yerel düzlemde 0.5 oyun birimi/metre. 272 uygun yol çizgisi, 846 bina izi, 16 yeşil alan, kıyı, dere ve tramvay çizgileri. Oyun ağına bağlanan 778 düğüm ve 938 kenar. Harita yolu ve bina izleri açık kaynak verisinden gelir; mevcut bina yükseklikleri varsa kullanılır, diğer yükseklikler, cepheler, yol genişlikleri ve zemin yükseklikleri tahminidir. 14 oyun hedefi en yakın bağlı, bina dışında kalan yaya noktalarına bağlanır. Gerçek özel ikamet adresleri ve kullanıcı konumu depoya alınmadı.

- scripts/import-osm.py: OSM XML → filtrelenmiş çevrimdışı veri; kişisel adres ve katkıcı metadatasını çıkarır.
- dist/src/world/osm/bostanli-data.js: ODbL 1.0 türetilmiş veri. Lisans: aynı dizindeki OSM-LICENSE.md. https://www.openstreetmap.org/copyright
- city-network.js: yol grafiği, yürünebilir koridorlar, bina çarpışması ve rota.
- city-world.js: gerçek polygonlardan prosedürel 3B dünya; oyun için sadeleştirilmiş cepheler.
- city-places.js: gerçek kamusal konumlar, kurgusal ev ve hayvan merkezi; mevcut iç mekânların giriş/çıkış bağlantıları.
- dist/src/ui/city-map.js: aynı OSM verisinden etkileşimli üstten harita.

Ev, okul, market, çocuk parkı ve hayvan merkezi önceki kurgusal iç mekânlara kapı geçişiyle bağlanır. Mahallede yürüyüş, gerçek yol ağına göre yapılır. Canlı araç trafiği, bina fotoğraflarından modellenmiş cepheler ve gerçek iç mekânlar henüz yoktur. Oyun coğrafya verisini yerel paketten kullanır; çocuğun cihazından konum veya harita API isteği yapılmaz.

Yeniden veri üretmek (geliştirici tarafından):
```sh
curl -L 'https://api.openstreetmap.org/api/0.6/map?bbox=27.092,38.450,27.105,38.460' -o bostanli.osm
python scripts/import-osm.py bostanli.osm
npm test
```
