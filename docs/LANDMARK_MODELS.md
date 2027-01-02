# v0.7 — Özgün kamusal yapılar ve cephe ayrıntısı

## Modül ağacı
- `models/frontage.js`: gerçek yol ağından cephe yönü sıralaması. Bu, gerçek özel apartman giriş adresi değildir.
- `models/apartment.js`: deterministik mimari tipler; ayrıntı bütçesi kamusal hedeflerin çevresinde ve seçili binalarda yoğunlaştırıldı.
- `models/facade.js`: yerel cephe koordinatında pencere çerçevesi, eşik, balkon, korkuluk ve saçak; tüm modellerle kullanılabilir.
- `models/public/market.js`: üst katlı otopark, çoklu camlı vitrin ve girişler.
- `models/public/theatre.js`: özgün çokgen çatı karakteri, camlı fuaye, sütunlar, tabela.
- `models/public/school.js`: kurgusal okul dış cephesi; gerçek kapı, güvenlik veya iç plan verisi içermez.
- `models/public/ferry.js`: iskele istasyonu cephe detayları.
- `models/public/park-cafe.js`: park alanı içinde çakışmayan temsilî pavyon, fıskiye, şemsiye, masa, bank, oyun düzeneği.
- `city-places.js`: rota koordinatlarından bağımsız kamusal modele bakış; varışta ve Dışarıdan bak komutunda kullanılır.

## Kaynak ve sınırlar
OSM taban izleri ve kamusal POI'ler korunur. Görsel referans: [Karşıyaka Belediyesi Park Kafe](https://www.karsiyaka.bel.tr/park-kafe) (bahçe, çocuk parkı, süs havuzu), [Visit İzmir Suat Taşer](https://www.visitizmir.org/tr/Destinasyon/8955) (açılır kapanır çatı), [Migros/otopark](https://www.insaatderyasi.com/izmir-buyuksehirden-kiralik-supermarket-ve-otopark-10692h.htm) (katlı otopark), [okulun resmi sayfası](https://mrpilkokulu.meb.k12.tr/). Tasarımlar özgün yorum olup fotoğraf, marka logosu veya tam mimari çizim kopyası içermez. Okul ve özel apartman detayları gerçek giriş planı değildir. Harita ve mevcut iç mekân etkinlikleri değişmez. Kullanılan model formatı yine prosedürel vertex geometrisidir; gerçekçi GLB modeli veya fotogrametri değildir. GPU performansı gerçek telefonda ölçülmedi. Şehir için 575 bin köşe üst sınırı test edilir.
