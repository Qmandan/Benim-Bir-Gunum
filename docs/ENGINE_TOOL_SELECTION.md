# 20 açık kaynak oyun aracı: Benim Bir Günüm için kararlar

Mevcut mimari: Babylon.js 9.40.0 (GPU), özgün CPU çizici, GIS tabanlı sokak ağı, Ajian Motion 6.5 (ayrı animasyon motoru). Tek oyunculu ve çevrimdışı çalışabilecek bir çocuk simülasyonu. Fizik ve ses modülleri renderer'dan bağımsızdır.

| # | Araç | Karar | Gerekçe |
|---|---|---|---|
| 1 | [postprocessing](https://github.com/pmndrs/postprocessing) | Hayır | Three.js bağımlılığı. Babylon'un kendi post-process altyapısı yeterli. |
| 2 | [LYGIA](https://github.com/patriciogonzalezvivo/lygia) | Daha sonra | Seçili shader fonksiyonları su ve materyallerde değerlendirilebilir; CPU karşılığı ve lisans kontrolü gerekli. |
| 3 | [OpenVFX](https://github.com/open-era/OpenVFX) | Şimdilik hayır | Ağırlık görsel efektlerde; günlük yaşam için yağmur gibi sınırlı efektler gerekirse yalnız seçili efekt. |
| 4 | [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Daha sonra | Sıvı simülasyonu ayrı GPU iş yükü; musluk, yıkama gibi durumlarla sınırlı prototip. |
| 5 | [WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse) | Daha sonra | Özgün iç mekân çeşitliliği için offline; gerçek Bostanlı sokak geometrisini değiştirmemeli. |
| 6 | [EZ-Tree](https://github.com/dgreenheck/ez-tree) | Offline aday | Three.js tabanlı üretici; GLB çıktı ile özgün zeytin/çam/ağaç üretimi. Çalışma zamanına Three.js eklenmez. |
| 7 | [ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains) | Hayır | Three.js tabanlı GPU arazi; gerçek kıyı/sokak verisinin yerine rastgele arazi koymayacağız. |
| 8 | [Spark](https://github.com/sparkjsdev/spark) | Hayır | Three.js Gaussian splat, uygun lisanslı sahne verisi gerekir, mobil ve çarpışma ek yükü. |
| 9 | [Three.js](https://github.com/mrdoob/three.js) | Hayır | Babylon yanında ikinci 3D motor değil. |
| 10 | [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Mevcut | Grafik, ışık, materyal ve gölge. Var olan GPU ve CPU yedeğini koru. |
| 11 | [PlayCanvas](https://github.com/playcanvas/engine) | Hayır | Alternatif tam motor, yeniden yazım gereksiz. |
| 12 | [LittleJS](https://github.com/KilledByAPixel/LittleJS) | Hayır | Hafif motor ancak mevcut mimariyi tekrar eder. |
| 13 | [Q1K3](https://github.com/phoboslab/q1k3) | Hayır | FPS oyun örneği, motor bağımlılığı değil; oyun ve içerikleri kopyalanmayacak. |
| 14 | [Rapier](https://github.com/dimforge/rapier) | Entegre | 0.21.0 Compat JS/WASM. Yerel katıların kapsül süpürmesi, güvenli yatay hareket, lazy yükleme ve yedek. |
| 15 | [camera-controls](https://github.com/yomotsu/camera-controls) | Hayır | Three.js orbit kontrolü; çocuk gözünden birinci şahıs kamera mevcut. |
| 16 | [ZzFX](https://github.com/KilledByAPixel/ZzFX) | Entegre | MIT, küçük yerel sentezleyici. İsteğe bağlı görev/varış/UI sesleri. |
| 17 | [Anime.js](https://github.com/juliangarnier/anime) | Hayır | Mevcut CSS ve JS ile basit UI geçişleri yeterli. |
| 18 | [nipplejs](https://github.com/yoannmoinet/nipplejs) | Hayır | Mevcut dokunmatik joystick, pointer capture ve klavye zaten çalışıyor. |
| 19 | [Trystero](https://github.com/dmotz/trystero) | Hayır | 6 yaş için yabancılarla P2P, kimlik ve mikrofon gereksiz. |
| 20 | [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) | Hayır | Esbuild ve Pages, modüler önbelleğe alınabilir paketler; bütün oyunu tek HTML yapmak gereksiz. |

## Faz 2: çalışan entegrasyon

- `dist/src/engine/physics/rapier-world.js`: Rapier'in sabit kutu çarpışma geometrisi ve kapsül shape cast. Yerel oyun alanları (ev, okul, market, park vb.) için mevcut katı footprint'leri kullanır. Dış GIS alanında özgün sokak ve bina sınırları yetkili kalır.
- `dist/src/engine/physics/movement.js`: 12 cm alt adım, duvar boyunca kayma, eski harita ve bisiklet kısıtlarının korunması. WASM yüklenmezse aynı fonksiyon eski geometrik kontrollerle çalışır.
- `dist/src/engine/audio/effects.js`: ZzFX 1.4.1 ile üç kısa özgün efekt. Varsayılan kapalı; ayarlardan açılır. Ses bağlamı yalnız kullanıcı hareketiyle başlar. Sesli anlatımdan bağımsızdır. Ses dosyası, müzik, ağ bağlantısı ve dış servis yok.
- ZzFX kaynak commit: 7e0cd48da2c1cb6b16b4a7ad7e87bf3f0cf321b8; MIT bildirimi korunmuş, yalnız AudioContext'in oluşturulması geciktirilmiştir. Rapier Apache-2.0 lisansı build çıktısına kopyalanır.
- Tek yeni çalışma zamanı npm bağımlılığı Rapier; WASM içeren bölüm Oynamaya başla sonrasında dinamik yüklenir. İlk indirmenin boyutu artar; mobil gerçek cihaz değerlendirmesi gerekli.
- Şu anda dinamik araç fiziği, yerçekiminin oyuncuya uygulanması, merdiven/eğim, fiziksel nesne taşıma, gerçek bina 3D çarpışma yüzeyleri veya IK uygulanmadı. Bunlar sonraki fazlar.
- Canlı v0.17.0 korunur; v0.18.0-dev ayrı geliştirme dalıdır.

Yerel ölçüm: Rapier dinamik paketi esbuild ile 4.338.537 byte (sıkıştırılmamış). Fizik ilk oyun açılışında yüklenir; indirme sürerken eski hareket çalışır.
