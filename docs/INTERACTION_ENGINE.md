# Motor Faz 3 — Fizik, animasyon ve etkileşim

v0.19.0-dev, Faz 2 üzerine kurulu deneysel dal. Canlı v0.17.0 değişmez.

## Sosyal hareket

- `engine/animation/transitions.js`: Ajian yürüyüş ve selamlaşma örneklerini 51 eklem quaternion SLERP ile 0,36 s giriş/çıkış geçişlerine bağlar. Klip kök hareketi dünya konumunu değiştirmez.
- `world/life/park-social.js`: yaklaşma mesafesi 1,75 m, aradaki yolun katı nesnelerden geçmediği kontrolü, yalnız ilgili NPC'nin yol saatini dondurma, oyuncuya dönme, el sallama, aynı noktadan yürüyüşe dönme. Uzak veya engelli etkileşim ödül vermez.
- `gameplay/experiences.js` ve `main.js`: selamlaşma artık yalnız metin değil, gerçek model hareketini tamamladıktan sonra günlük etkinlik sayılır. Oyun kontrolü kısa hareket süresince kilitli, menü etkileşimleri engellenir. İskelet verisinin tamamı örneklenir ancak modelde hâlâ kol/bacak yönleri ve gövde yüksekliği kullanılır; parmak, yüz, omurga, ayak ve gerçek IK sonraki aşamadır.
- CPU selamlaşma pose cache en çok 48 giriş. Babylon hareketli geometri havuzu en çok 96 farklı mesh referansı hedefler (aynı anda görünür nesneler korunur). Eski pasif mesh'ler dispose edilir; materyaller paylaşılmaya devam eder.

## Fiziksel top

- `engine/physics/ball-play.js`: sabit 60 Hz adım, dünya konumundan fiziksel pas, top arkadaşın yaklaşık temas bölgesine ulaşırsa geri pas. 3,2 saniyelik oyun. Topun son konumu parkta oturum içinde korunur; yeni tur başlatılırken oyuncu önüne alınır.
- `engine/physics/rapier-world.js`: bağımsız küçük dinamik dünya, yer çekimi −9,81 m/s², küre collider, zemin, yerel katı footprint engelleri, sürtünme, sekme, sönümleme ve CCD. Render modelinin merkezi collider ile hizalanır. FPS'den bağımsızdır.
- Rapier yüklenmemişse aynı pas oturumu basit deterministik yer çekimi/sekme/sürtünme ve engel yedeğini kullanır. Dinamik dünya tur bittiğinde serbest bırakılır.
- Deniz'in ayağı ile tam temas veya kaydırmaz IK yok; geri pas yakınlık tabanlı otomatik kural. Topun açısal dönüşü renderer'a henüz aktarılmıyor. Oyuncuya yer çekimi, bisiklet sürüş fiziği ve şehir geometrisinin gerçek 3B çarpışması henüz ayrı işler.

## Testler

`tests/interaction-engine.test.js`: 51 eklem geçişi, oyuncuya dönme ve konum koruma, uzak/engelli ret, gerçek Rapier topu, duvar, sekme, sabit adım, yedek backend. `tests/neighborhood-life.test.js`: gerçek park bağlantısı. `tests/gpu-pool.test.js`: NullEngine ile dinamik geometri kaynağı sınırı.
