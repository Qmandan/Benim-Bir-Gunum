# Benim Bir Günüm

6 yaşındaki çocuklar için Türkçe, reklamsız, birinci şahıs açık dünya yaşam simülasyonu. Web öncelikli, dokunmatik ekran ve klavye ile oynanabilir. Gerçek para, reklam, ağ üzerinden çocuk verisi toplama veya yabancılarla mesajlaşma yok. Cihaz içi yerel kayıt kullanılır.

## Oynanabilir özellikler (v0.8 — İç mekânlar ve Park Kafe)

- Serbest yürüyüş ve etkileşim: ev, bağlantılı iç koridor, oda, banyo, mutfak, oturma odası.
- Okulda matematik, harfler, resim çizme, okuma, öğretmen ve arkadaş seçenekleri.
- Markette reyonlardan ürün seçme, oyun jetonuyla ödeme ve eve götürülen ürünleri tüketme.
- Parkta arkadaşlar, kum havuzu, salıncak, kaydırak ve hareketli top.
- Mahalle haritası ve yürüyerek yönlendirme, bisiklete binme ve inme.
- Kedi veya köpek sahiplenme, hareketli takip eden hayvan, mama, su, oyun ve dinlenme ihtiyaçları.
- Gün boyunca ilerleyen saat, ihtiyaçlar, günlük, uyku ve yeni güne geçiş.

Bostanlı sürümünde özgün düşük poligonlu 3D geometri Babylon.js ile çizilir; WebGL desteklenmezse önceki çiziciler yedek olarak devreye girer. Körfez, sahil, bisiklet yolu, gün batımı terası, dere köprüsü ve vapur iskelesi mahalleye eklendi. Suat Taşer Tiyatrosu, Güzel Sanatlar Parkı / Park Kafe, 3M Migros, Mustafa Reşitpaşa İlkokulu ve Uluoğlu Pastanesi için gerçek kamusal konum verileri referans alındı. v0.4 ile gerçek OpenStreetMap yol çizgileri, 846 bina izi ve kıyı verisi çevrimdışı olarak 3B dünyaya aktarılır. Yükseklikler ve cepheler yaklaşık, iç mekânlar kurgusaldır. Oyun hedeflerine gerçek sokaklardan yürünür. Eşya etkileşimlerinin bir kısmı adım adım mini etkinlikler ve seçim panelleri olarak uygulanmıştır. Fotogerçekçi model, tam katı-cisim fiziği, iskelet animasyonu, serbest NPC sohbeti henüz yoktur. Babylon.js motor geçişi [docs/ENGINE_DECISION.md](docs/ENGINE_DECISION.md) içindedir.

v0.5: gerçek bina izlerinde özgün balkon, pencere, giriş ve cephe detayları; ayrı Migros, Suat Taşer, okul ve iskele modelleri; park çevresinde ağaçlar, oyun alanı, yaklaşık kafe pavyonu ve sokak lambaları. Bu modeller tasarım referansına dayalı yaklaşık yorumlardır; gerçek yapıların birebir kopyası veya doğrulanmış iç planı değildir. [Mimari modüller](docs/CITY_MODELS.md).

v0.6: özgün tekrarlanabilir sıva, asfalt, taş, kaldırım, çatı, cam, bitki örtüsü ve su dokuları. Babylon.js motorunda PBR yüzey malzemeleri ve normal haritaları, Canvas yedek motorunda yakın yüzeylere perspektif yaklaşık doku kaplama ve temsili cam ışıltısı eklenmiştir. [Malzeme sistemi](docs/SURFACE_MATERIALS.md). Henüz gerçek sokak fotoğrafı seviyesinde değildir.

v0.7: Migros, Suat Taşer, okul, iskele ve Park Kafe ayrı özgün model modülleri; kamusal yol yönüne göre apartman cepheleri, balkon, vitrin, pavyon, fıskiye, oyun alanı ve çevre donatıları. Dışarıdan bak seçeneği ile hedef yapıya dönülebilir. [Mimari modeller](docs/LANDMARK_MODELS.md).

v0.8: ev, okul ve market iç mekânlarına ahşap, seramik, kumaş, metal malzemeleri ve eşyalar; ayrı Park Kafe iç mekânı, tezgâh ve masa etkinlikleri; mevcut rotalar ve yerel kayıt korunur. [İç mekân modülleri](docs/INTERIOR_MODELS.md).

v0.13: kamusal görsel referanslardan esinlenen okul, Migros, tiyatro ve Park Kafe cepheleri; zenginleştirilmiş özgün malzemeler ve apartman donatıları; görüntü alanı elemesi ve daha yüksek yedek çizim çözünürlüğü; 10 kamusal hedefli mahalle keşif modu. [Referanslar, sınırlar ve modüller](docs/REAL_WORLD_REFERENCES.md).

v0.14: özgün fotoğrafik asfalt, sıva, kaldırım, cam ve apartman cephe atlasları; yuvarlatılmış yatak, iyileştirilmiş gölgeler ve araç yönü. [Görsel kalite paketi](docs/VISUAL_QUALITY_V14.md).

## Yerel çalıştırma

```bash
npm ci
npm run build
npm test
python -m http.server 8000 --directory dist
```

Tarayıcıda http://localhost:8000 açın. HTML dosyasını doğrudan çift tıklamayın; ES modülleri için HTTP sunucusu gereklidir.

## Proje ağacı

```
Benim-Bir-Gunum/
├── dist/                       # Web yayın kökü
│   ├── index.html
│   ├── style.css
│   └── src/
│       ├── main.js              # Koordinasyon, görsel oyun döngüsü
│       ├── engine/
│       │   ├── geometry.js      # 3D mesh veri modeli
│       │   ├── materials/       # Doku üretimi, UV, Canvas yüzeyleri
│       │   ├── renderer-loader.js # Babylon.js ve yedek motor seçimi
│       │   ├── renderer.js      # WebGL yedek
│       │   ├── software-renderer.js # Canvas yedek çizim
│       │   └── navigation.js    # Çarpışma ve rota
│       ├── world/
│       │   ├── world.js         # Bölgeleri birleştirir
│       │   ├── props.js         # Ortak modeller
│       │   ├── home.js
│       │   ├── school.js
│       │   ├── park.js
│       │   ├── neighborhood.js
│       │   ├── bostanli.js      # Sahil, köprü, teras, iskele
│       │   ├── bostanli-geography.js # Kamusal konumlar ve sokak referansları
│       │   ├── bostanli-landmarks.js # Önceki kamu mekânı modelleri
│       │   ├── osm/             # Gerçek coğrafya, yol grafiği, 3B dünya, kaynak lisansı
│       │   │   └── models/      # Cephe, apartman, kamu yapıları, sokak mobilyası
│       │   ├── market.js
│       │   ├── pet-center.js
│       │   ├── animals.js
│       │   └── bicycle.js
│       ├── gameplay/
│       │   ├── simulation.js    # Saat, ihtiyaç, kayıt, günlük
│       │   ├── activities.js    # Etkileşim noktaları ve etkinlik verileri
│       │   ├── experiences.js   # Mini etkinlik akışları
│       │   ├── shopping.js      # Sepet, ürün, oyun jetonları
│       │   ├── pet.js           # Hayvan bakımı
│       │   └── tasks.js         # V1 eski sıralı görev verileri (arşiv)
│       ├── input/controls.js
│       └── ui/
│           ├── panels.js
│           └── feedback.js
├── src/engine/babylon-adapter.js # Babylon.js çizim adaptörü
├── scripts/import-osm.py      # Açık OSM XML verisi dönüştürücü
├── scripts/build.mjs           # Yerel motor paketi üretimi
├── tests/
│   ├── navigation.test.js
│   ├── simulation.test.js
│   ├── bostanli.test.js
│   ├── babylon.test.js
│   └── osm-city.test.js
├── docs/ENGINE_DECISION.md
├── docs/BOSTANLI.md
├── .github/workflows/
├── package.json
└── README.md
```

## Geliştirme yöntemi

- Her büyük özellik için ayrı branch açın. Dünya, etkileşim/oyun mantığı, grafik ve kontrolleri birbirinden ayrı tutun.
- Hedef koordinatlarıyla ilgili nesneyi aynı anda güncelleyin; npm test ile tüm hedeflere erişim doğrulanır.
- Grafik motoru değiştirilirken shopping.js, pet.js, simulation.js ve activities.js gibi saf mantık modüllerini koruyun.
- Önce web sürümü ve hedefli testler, sonra kullanıcı onayı. APK yalnızca açık onay sonrası.
- Pages için Repository Settings > Pages > Source: GitHub Actions seçin. Yayın iş akışında test ön koşuldur. Pages ilk kez kullanıcı tarafından etkinleştirilebilir.
- Dış bağımlılık eklerken sürüm sabitleyin, lisansını depo içinde belgeleyin ve mobil performansı ölçün.

## Test

```bash
npm test
```

Testler dünya geometrisi, istasyonlara erişim, jeton/sepet, ürün tüketimi, hayvan bakımı ve günlük ilerlemeyi doğrular.

### v0.9 — Yaşayan Bostanlı
Yaya ve araç animasyonları, örnek yaya geçitleri, park arkadaşları ve saate bağlı aydınlatma. Modül ayrıntıları: [NEIGHBORHOOD_LIFE.md](docs/NEIGHBORHOOD_LIFE.md).

### v0.10 — Görsel gerçekçilik
Cephe arketipleri, yeni vitrin/panjur/bitki ve sokak tabelaları, daha ayrıntılı insan ve araç modelleri. [Görsel motor notları](docs/VISUAL_REALISM.md).

### v0.11 — Toplu iyileştirme paketi
Derinlik tamponlu alternatif 3B çizici, uyarlanabilir çözünürlük, günlük yaşam planı, hafıza ve seksek mini oyunları, hayvan bakım önerileri ve kalıcı kontrol ayarları. Ayrıntılar: [CONSOLIDATED_RELEASE.md](docs/CONSOLIDATED_RELEASE.md).

### v0.12 — Atmosfer ve günlük yaşam
Günün saatine göre panoramik gökyüzü, hava durumu, bina gölgeleri, yüksek kalitede Babylon gölgeleri, okul hazırlığı ve alışveriş listesi. [Sürüm notları](docs/ATMOSPHERE_AND_ROUTINES.md).

### v0.14.1 — Mobil grafik düzeltmesi

Babylon GPU çizicisi ve uyumlu CPU çizicisi aynı yüklenmiş fotoğrafik dokuları kullanır. Beyaza taşan gökyüzü düzeltildi. Ayarlarda sürüm, çizici ve doku yüklenme durumu görünür. GPU uyumsuzsa fotoğrafik CPU çizicisine geçilir; oyuncu da ayarlardan bunu seçebilir. Oyun kaydı korunur. GitHub Pages derlemesi içerik özetiyle adlandırılmış modüller kullanır.

### v0.15.0 — Sokak görselleri

Yakın apartmanların cephelerinde de özgün fotoğrafik atlas kullanılır; denizlik, balkon tabanı, yan dönüşler ve girişler üç boyutludur. Cephe düzeni bina ve kat bazında değişir. Yeni modüller: `models/photo-frontage.js` ve `models/road-details.js`. Yol ızgaraları rota grafiğini değiştirmez. Araç kaporta ayrıntıları ve mobilde açılır görev kartı eklendi. Bina modelleri yaklaşık ve temsilidir; gerçek ev adresi veya birebir bina fotoğrafı kullanılmaz.

### v0.16.0 — Canlı dünya ve iç mekânlar

İnsanların bağlı eklemleri, kıyafetleri, yüzleri ve yürüyüş pozları ayrı `world/life/models/person.js` modülünde. Araçlar `world/life/models/vehicle.js` içinde farklı kaporta, cam, kauçuk ve metal materyallerle modellenir. Babylon artık hareketli nesnelerde CPU çiziciyle aynı materyal gruplarını kullanır. Özgün üretilmiş ahşap parke, keten kumaş, seramik ve Akdeniz yaprak dokuları yerel atlas olarak yüklenir; çevrimdışı prosedürel yedekler korunur. Doğa, salon koltuğu, halı ve mutfak ayrıntıları geliştirilmiştir. Bunlar temsilî özgün modellerdir; gerçek insan fotoğrafları kullanılmaz.

### v0.17.0 — Mekânsal ışık ve iç mekân detayları

`engine/interior-lighting.js`: odalara bağlı pencere ve lamba konumları, saate bağlı ışık rengi, dış cephede yönlü güneş etkisi ve CPU temas gölgeleri. Babylon oda ışıkları mekâna girişte etkinleşir. Yakın dokularda daha ayrıntılı örnekleme, yüksek kalitede yumuşak filtreleme. `world/interiors/fixtures.js`: yuvarlatılmış lavabolar ve küvetler, ayrıca kumaş kıvrımları. Ayna yansıması henüz gerçek zamanlı değildir; modeller temsili ve özgündür.


### Deneysel animasyon motoru (ayrı geliştirme dalı)

Ajian Motion 6.5 ile uyumlu 51 eklemli hareket okuyucusu, zaman örnekleme, ileri kinematik ve özgün karaktere hareket aktarımı. Sokak ve park NPC yürüyüşü yeni modülü kullanır; koşu, oturma ve selamlaşma test klipleri hazırdır. Ayrıntılar: [AJIAN_MOTION.md](docs/AJIAN_MOTION.md). Ajian karakter varlıkları kullanılmaz.


### v0.18.0-dev — Fizik ve ses motoru (geliştirme dalı)

20 depo değerlendirmesi ve kararlar: [ENGINE_TOOL_SELECTION.md](docs/ENGINE_TOOL_SELECTION.md). Rapier 0.21.0 yerel alanlarda kapsül çarpışma ve alt adımlı hareket, ZzFX bağımsız opt-in ses efektleri. Babylon.js ve Ajian Motion korunur. Gerçek sokak ağı, kayıt ve canlı v0.17.0 değişmez; yeni fizik motoru desteklenmezse eski hareket kontrolleri çalışır.

### v0.19.0-dev — Etkileşim motoru (geliştirme dalı)

Parkta selamlaşma gerçek Ajian klibiyle yürüyüşten geçiş yapar. Top oyunu Rapier dinamik küre, yer çekimi, sürtünme ve sekme kullanır; uyumlu yedek mevcuttur. Ayrıntılar: [INTERACTION_ENGINE.md](docs/INTERACTION_ENGINE.md).

### v0.20.0-dev — Dünya ve karakter motoru (Faz 4)

Park NPC'leri Recast ile önceden üretilen güvenli güzergâhları izler, duraklarda dinlenir ve Mistreevous davranış ağaçlarıyla selamlaşmaya öncelik verir. Offline GLB hazırlama aracı eklendi; mevcut 3D modeller değişmedi. Ayrıntılar: [WORLD_CHARACTER_ENGINE.md](docs/WORLD_CHARACTER_ENGINE.md).

### v0.21.0-dev — Statik GLB model hattı (Faz 5)

Blender'da üretilen beş özgün GLB (yatak, koltuk, park bankı, şemsiyeli masa, Park Kafe) glTF Transform ile ortak oyun geometrisine derlenir. GPU/CPU çizicisi aynı modelleri kullanır. Kaynak GLB'ler ayrı klasörde; mevcut harita, çarpışma ve canlı sürüm korunur. Ayrıntılar: [STATIC_MODEL_PIPELINE.md](docs/STATIC_MODEL_PIPELINE.md).

### v0.22.0-dev — İnsan iskeleti ve karakter motoru (Faz 6)

51 eklemli Blender GLB skin, MPFB2 CC0 baş geometrisi ve 47 ağırlıklandırılmış eklemle Ajian Motion hareketleri bükülen insan yüzeyine aktarılıyor. Park arkadaşları ve yakın sokak NPC'leri yeni modeli kullanıyor; uzak NPC'lerde hafif model korunuyor. [Teknik açıklama](docs/SKINNED_CHARACTER_ENGINE.md) · [Model ön izlemesi](docs/character-preview.jpg).

### v0.23.0-dev — Bostanlı mimari dünya paketi (Faz 7)

56 apartmanda kamuya açık ilgi noktaları ve kurgusal ev bölgelerine göre seçilen temsilî 3B mimari detaylar: pencere camı, panjur, balkon çıkmaları ve çatı kenarları. OSM bina ayak izleri, yol ağı, kamusal yer modelleri ve güvenli rotalar korunur. Uzak cephede tekrarlanan geometrinin azaltılmasıyla önceki şehir geometri bütçesi korunmuştur. [Mimari dünya motoru](docs/ARCHITECTURE_WORLD_ENGINE.md) · [CPU sokak ön izlemesi](docs/architecture-preview.jpg).

### v0.24.0-dev — Bölgesel GPU yükleme ve detay LOD (Faz 8)

Babylon.js dünyasının tüm statik vertex'lerini başta GPU mesh'lerine çevirmek yerine yakın, görünür ve mesafe tamponuyla tutulan bölgeler kullanılır. Uzak mesh'ler paylaşılan materyalleri etkilemeden kaldırılır. Uzakta yalnız küçük, işaretli görsel ayrıntılar sadeleşir; bina kabuğu, yollar ve balkon ana geometrisi değişmez. Başlangıç kayıt konumu ve ayarlardaki GPU bölge sayacı desteklenir. [Bölgesel dünya motoru ve ölçüm](docs/WORLD_RESIDENCY_ENGINE.md).

### v0.25.0-dev — Sokak ve park 3D varlık paketi (Faz 9)

Üç özgün Blender GLB otomobil gövdesi (sedan, hatchback, crossover), altı gövde rengi, gerçek tekerlek/kaporta/kabin parçaları ve tasarruflu uzak trafik modeli. Kamusal parkın temsilî kaydırak-kule modeli yeni GLB ile değiştirildi. OSM güzergâhları, park yerleşimi, çarpışma ve günlük yaşam korunur. [Sokak varlık motoru](docs/STREET_ASSETS_ENGINE.md) · [Model ön izlemesi](docs/street-assets-preview.jpg) · [Oyunun CPU sokak çizimi](docs/street-traffic-preview.jpg).
