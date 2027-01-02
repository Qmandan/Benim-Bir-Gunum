# Motor değerlendirmesi — v0.3 motor geçişi

Hedef: Web öncelikli, Android tarayıcıda çalışan, çocuk boyunda birinci şahıs kamera ile gerçekçi fakat neşeli bir mahalle. Kullanıcının paylaşımındaki araçlar aynı işin 14 farklı motoru değildir; bir kısmı tasarım, varlık üretimi veya test aracıdır.

## Adaylar

- Babylon.js (https://github.com/BabylonJS/Babylon.js): Birincil öneri. WebGL ve WebGPU; 3D model, PBR, ışık, animasyon ve fizik eklentileri. Apache-2.0 lisansı.
- PlayCanvas (https://github.com/playcanvas/engine): Alternatif. WebGL2/WebGPU, fizik, dokunmatik giriş, animasyon, 3D ses. MIT. İki ana grafik motoru birlikte kullanılmamalı.
- meshoptimizer (https://github.com/zeux/meshoptimizer): GLB/glTF modelleri küçültmek ve GPU yükünü yönetmek için; model tabanlı varlık hattından sonra.
- Howler.js (https://github.com/goldfire/howler.js): Web ses ve 3D konumsal ses; motorun kendi ses sistemiyle kıyaslanmalı.
- Coqui TTS: Türkçe ön üretimli ses için model desteği ve lisans teyidi; istemcide ağır sunucu tipi model çalıştırmaktan kaçın.
- Puppeteer: CI tarayıcı testi için; oyunun çalışma zamanı bağımlılığı değildir.
- Blender (ve olası MCP aracı), Krita: Özgün model/konsept üretimi; 3D oyun motoru değildir.
- OpenGame, Unreal/Godot MCP ve sprite editörleri: Şu an zorunlu değil. Bağlantıları kesilmiş olan depoları doğru repo ve lisans doğrulanmadan kurma.
- TrenchBroom: Quake tabanlı seviye editörü; bizim glTF/Babylon iş akışımız için öncelikli değil.

## Geçiş sırası

1. Tamamlandı: Ayrı `engine/bostanli-babylon` dalında Babylon.js sürümü sabitlenmiş, yerelde paketlenen küçük bir sahne.
2. Tamamlandı: Varolan world geometri/etkileşim verisi için adaptör; aynı kamera, yürüyüş, dokunmatik ve rota testleri.
3. Mobilya/ev ve karakterler için özgün glTF varlıkları. Işık, gölge, kaliteli ama mobil uyumlu materyaller.
4. Fizik ve çarpışma, hareketli kapı, açılabilir dolap, nesne alma/yerleştirme, bisiklet ve topla gerçek etkileşim. NPC animasyonları ve evcil hayvan hareketi.
5. GPU/telefon performansını ölç; uygun kalite ayarı, daha düşük cihazlara fallback. Oyun mantığının regresyon testleri yanında otomatik tarayıcı testi.
6. Web onayı sonrasında main dalına birleşim. APK daha sonra.

Babylon.js 9.40.0 ve esbuild 0.27.2 sabitlendi. Oyun mantığı çizim adaptöründen bağımsızdır. Yerel paket oluşturmak için npm ci && npm run build. NullEngine ile otomatik çizim testi geçiyor; fiziksel Android GPU performansı henüz doğrulanmadı. PlayCanvas, meshoptimizer ve Howler.js entegre edilmedi. Sonraki adım özgün glTF modelleri ve etkileşim fiziği.
