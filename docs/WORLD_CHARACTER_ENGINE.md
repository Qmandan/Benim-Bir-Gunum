# Dünya ve karakter motoru 2.0 — Faz 4 (v0.20.0-dev)
 
Faz 3'ü temel alır. Canlı main ve Pages dokunulmadan bırakılır.
 
## Çalışan entegrasyonlar
- Mistreevous 4.3.1 (MIT): her park NPC'sine bağımsız bir davranış ağacı. Selamlaşma > dinlenme > yürüyüş önceliği. Oyun içi iletişim yalnız önceden belirlenmiş yerel davranışlardır.
- Recast Navigation JS 0.44.0: **offline** çalışan yol üretimi. Oyun çarpışma verisinden örneklenen park zemini üzerinde 12.5 cm hücre boyutuyla navmesh üretir, engelleri dolaşan kapalı rotaları hesaplar. Her 8 cm'de mevcut çarpışma fonksiyonuyla doğrular. Küçük yürüyüş/dinlenme rotaları oyunla birlikte gönderilir; tarayıcıya Recast WASM yüklenmez. `npm run world:routes` ile yeniden üret. CI çıktının değişmediğini kontrol eder.
- Parkta iki arkadaşın hareketi artık eliptik döngü değil, bağımsız güzergâhları ve durakları izler. Selamlaşma mevcut Ajian geçişiyle çalışır ve yalnız ilgili NPC'nin rotasını dondurur. Dinlenirken nötr duruş modeli kullanılır.
- glTF Transform 4.5.1: bağımsız GLB hazırlama komutu. `npm run assets:optimize -- kaynak.glb cikti.glb`. Mevcut dosyayı ezmez. Rig isimleri ve hiyerarşiyi koruyan, agresif sadeleştirme ve sıkıştırmayı kapatan temel profil; özgün test GLB'si ile doğrulandı. Runtime GLB yükleyicisi henüz bağlanmadı.
 
## Modüller
- `dist/src/engine/behavior/npc-decision.js`: bağımsız karar ağacı.
- `dist/src/world/life/park-routine.js`: rotada zaman/konum örnekleme.
- `dist/src/world/life/generated/park-routes.js`: üretilen veri.
- `scripts/world/generate-park-routes.mjs`: Recast üretici.
- `scripts/assets/optimize-model.mjs`: GLB hazırlama.
- `tests/world-character-engine.test.js`: gerçek kütüphane, engel, süreklilik ve GLB testleri.
 
## Sonraki aşama
OSM2World / BlenderGIS ile izinli OSM verisinden kamusal alan model üretimi; MPFB2 ile özgün rig'li insan üretimi; Babylon GLB yükleyicisi, Ajian kemik eşlemesi, GLB modelinin fizik/geometri ile senkronizasyonu ve CPU yedeği. Bunlar bu pakette tamamlanmadı. Mevcut bina ve insan görünümleri değişmedi; gerçek fotoğraf/doku ve lisans kontrolü gerekiyor. Ev konumu kişiselleştirilmiş gerçek adres olarak yayımlanmayacak. 
Parkta navmesh statik; hareketli NPC'ler arası dinamik çarpışma ve kalabalık simülasyonu, gerçek ayak IK ve dinlenme animasyonu geçişleri henüz yok. Tam mahalleye yaymadan mobil cihaz testi gerekli.
