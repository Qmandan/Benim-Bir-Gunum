# Faz 8 — Bölgesel GPU yükleme ve detay LOD

## Mimari

[Unmotor bölgesel yükleme](https://github.com/azakhary/unmotor/tree/main/skills/streaming-places) ve [performans](https://github.com/azakhary/unmotor/tree/main/skills/profiling-performance) yaklaşımını mevcut Babylon GPU ve Canvas CPU çizicilerine uyarlayan bağımsız paket. Yeni çalışma zamanı bağımlılığı yok.

- `src/engine/world-residency.js`: 64 oyun birimi ana bölge, 24 birim mikrodetay bölgesi, materyal bazında 54.000 vertex üst sınırı. Kaynak üçgenler Float32Array katalogda korunur. Gerçek yatay/dikey kamera görüşünün altı düzlemi ve mesh'in tam AABB sınırı kullanılır, geniş ekranda kesilme olmaz.
- Yakın 54 birim ve görüş hacmi içindeki tüm ana geometri, o kare çizilmeden önce yüklenir. Yüklü bölge 76 birime veya görüş sınırına 12 birim mesafeye kadar tutulur. Uygun olmayan mesh `dispose(false,false)` ile bırakılır; ortak materyal ve dinamik NPC havuzu korunur. Kamera sabitse gereksiz bölge seçimi atlanır.
- `dist/src/engine/geometry.js`, `detail-policy.js`: kararlı geometri ve isteğe bağlı mikrodetay ayrı metadata olarak kaydedilir. Fotoğrafik cepheler, ana balkon döşemesi, duvarlar, yollar ve çarpışmalar korunur. Küçük pencere denizlikleri, yan bağlantılar ve cephe aksesuarları için düşük/otomatik/yüksek kalite 32/44/58 birim; tekrar geçiş sıklaşmasın diye 8 birim histerezis. CPU çizici yüzey başına, GPU bölgeli sınırla uygular, bu yüzden geçiş uzaklıkları tam aynı olmayabilir.
- `babylon-adapter.js`: bölgesel kataloğu GPU mesh'lerine dönüştüren adaptör; aktif gölge listesi güncel mesh'lerden üretilir. Kayıtlı başlangıç konumu önceden verilir; oyun ayarlarından yüklenen mesh parça/vertex oranı görülebilir.

## Tekrar edilebilir sayısal doğrulama

`npm run world:budget` (veya `node scripts/world/measure-residency.mjs`). Aynı oyun içi veri, örnek dikey ekran oranı 0,56; kayıtlı varsayılan başlangıç, sonra kamu konumları kuzeye bakış ve başlangıca dönüş. Bu araç GPU kaynakları açmadan gerekli mesh vertex'lerini sayar. Faz 7'de tüm dünya statik mesh'lere yükleniyordu (883.017 vertex). Aşağıdaki sayılar RAM/VRAM ölçümü, FPS ya da cihaz zamanlaması değildir.

| Konum | Faz 8 GPU statik vertex | Toplamın yüzdesi |
|---|---:|---:|
| Başlangıç | 322.485 | 36,5 |
| Kurgusal ev bölgesi | 100.641 | 11,4 |
| Okul | 156.975 | 17,8 |
| Market | 103.872 | 11,8 |
| Park | 145.863 | 16,5 |
| Vapur iskelesi | 58.788 | 6,7 |
| Başlangıca dönüş | 322.485 | 36,5 |

## Doğrulama ve kalan sınırlar

- Kaynak vertex sayısı ve tüm materyaller korunur. Panorama dönüşleri, geniş ekran görüş sınırı, ani bölge aktarımı, geri dönüş, histerezis, mesh bırakılması ve paylaşılan materyalin korunması Node/NullEngine testleriyle kontrol edilir. Kamera görüşünden görünen ana geometriler her örnek konumda hazır bulunur.
- GPU yüklemesi bölgeseldir; tüm dünya CPU geometrisi ve tek statik kaynak dağıtımı hâlâ başlangıçta üretilir/indirilir. Bu sürüm ağdan talebe bağlı bölge indirme, tüm bina/karakterler için ayrı düşük poligon modelleri veya gerçek ayarlı cihaz bellek ölçümü değildir. Materyaller tekrar kullanmak üzere saklanır. Ani dönüş ve aktarımda gereken yeni mesh'ler senkron oluşturulur; gerçek telefonda ilk kullanım ve takılma süresi doğrulanmalıdır.
- Harita, OSM atfı, kayıt, navigasyon, fizik, yaşama ait görevler ve kamu yeri modelleri değişmez. Ana dal ve Pages yayını bu ayrı geliştirme paketi dışında.
