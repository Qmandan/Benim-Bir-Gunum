# Animasyon motoru — Faz 1 (deneysel geliştirme dalı)

Kaynak: [Ajian Motion 6.5](https://github.com/Ajian-Motion/ajian-motion/tree/f2fcfedcf6abe4a17a82ee0635134a606dac328e). MIT kapsamındaki taşınabilir 51 eklemli şema ve proje tarafından oluşturulan dört hareket kullanılır. AC02 karakteri, mesh, kaplama, ağırlıklar, model dosyaları veya Start.html dahil edilmemiştir. Orijinal lisans, bildirim ve ayrı karakter lisansı `dist/src/engine/animation/ajian/` altında yalnızca dokümantasyon olarak korunur.

## Veri akışı

`ajian/{rig,walk,run,sit,wave}.js` → `ajian-motion.js` (doğrulama, zaman örnekleme, quaternion SLERP, ileri kinematik, retarget) → `world/life/models/person.js` (özgün karakterin geometrisi) → `world/life/motion.js` (NPC yürüyüşü) → Babylon veya CPU çizici.

Animasyon klibi konumu belirlemez. Dünya koordinatları ve çarpışmalar mevcut navigasyon motoruna aittir. Kaynak +Y yukarı, +Z ileri, hedef model ileri yönünü mevcut P dönüşümüyle kullanır. Kemik yönleri özgün karakter boyutlarına aktarılır. Ayak zemine yaklaşık hizalanır; eğim, ayak sabitleme, oturma yüzeyi ve nesne teması henüz çözülmez. Parmak, baş, omurga ve ayak rotasyonları 51 eklemli veride mevcut olsa da bu ilk adımda yalnız kol/bacak yönleri ve beden yüksekliği geometriye aktarılır.

## Kaynak ve mobil işleme

- `examples/walk.json`: 60 FPS, 87–157. kare arası 1,167 s yakın döngü.
- `examples/run.json`: 60 FPS, 78–120. kare arası 0,7 s yakın döngü.
- `examples/sit.json`: tam 2,9 s, tek oynatma.
- `examples/06-wave.json`: tam 5,233 s, tek oynatma.

Yaklaşık 15 FPS örnekleme, ilk X/Z referansını çıkarma, kök konumu milimetre, dönüşleri imzalı 16 bit olarak saklama. Oynatma sırasında normalize edip interpolasyon yapılır. Ağ veya Python gerekmez. Sıkıştırılmış dört klip toplam ~85 KB JS içeriğidir. Sokak için 12 sabit faz, altı kıyafet, iki boyutla sınırlı (en çok 144 yürüyüş ağı önbelleği); render motorları aynı referansları paylaşır. Döngü uçları yaklaşık eşleşir, tam ayak kilidi yoktur.

Bu fazda sokak ve park NPC yürüyüşü yeni motoru kullanır; koşu, oturma, selamlaşma klipleri modül üzerinden örneklenebilir ve test edilmiştir, ancak oyun eylemlerine henüz bağlanmaz. Karakterin görünümü ve görevler değişmez. Önce ayrı dalda test, sonra cihaz testi ve ana dal kararı.
