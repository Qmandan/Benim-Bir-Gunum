# v0.12 — Atmosfer ve günlük yaşam
- engine/atmosphere.js: özgün equirectangular gökyüzü, güneş ışığı, saate göre renkler ve basit günlük hava değişimi. Gerçek hava tahmini değildir.
- engine/ground-shadows.js: CPU çizicide OSM bina tabanlarından güneş yönüne göre yaklaşık yer gölgeleri; otomatik/yüksek kalite. Akıcı modda kapalı.
- src/engine/babylon-adapter.js: gökyüzü küresi ve yüksek kalite seçildiğinde 1024 çözünürlüklü yakın çevre gölge haritası. NullEngine testinde açılıp kapatılması doğrulandı, fiziksel GPU cihazında performans ölçülmedi.
- gameplay/routines.js: isteğe bağlı okul çantası hazırlama, beslenme çantası ve yedi okul etkinliği; ödeme ile ilerleyen alışveriş listesi. Hayvan varsa mama eklenir. Gün değişiminde rutinler sıfırlanır.
- Mevcut kayıtlarla geriye uyumlu: yeni alanların varsayılanları eski kayıtlar yüklenirken eklenir. Ev ve okul arasında fiziksel yürüyüş, iç mekân geçişleri ve diğer aktiviteler korunur.
- Gerçek yol/bina konumları mevcut OSM verisine dayanır; fotoğrafa dayalı birebir cephe modelleri, gerçek iç mekânlar ve gerçek hava/ışık ölçümleri bu sürümde yoktur. Legacy WebGL çizici düz arka planı korur.
