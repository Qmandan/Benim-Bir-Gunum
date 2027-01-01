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
