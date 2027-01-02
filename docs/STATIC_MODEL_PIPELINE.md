# Faz 5 — Özgün statik GLB modelleri (v0.21.0-dev)

Faz 4 üzerine kurulan deneysel dal. Canlı Pages değişmedi.

## Gerçek entegrasyon
- `scripts/assets/create-furniture.py`: Blender 4.x kaynak üreticisi. Çocuk yatağı, oturma odası koltuğu, park bankı, şemsiyeli masa ve Park Kafe için özgün, yaklaşık model. Başka bir oyundan veya özel konuttan alınmış veri yok.
- `assets-src/models/*.glb`: Blender GLB kaynakları. Bunlar düzenlenebilir/yeniden üretilebilir; oyunun içine ham GLB olarak taşınmıyor.
- `scripts/assets/compile-static-models.mjs`: glTF Transform NodeIO ile GLB okur, dünya dönüşümlerini uygular, malzeme isimlerini mevcut ortak yüzeylere eşler, milimetre çözünürlükte indeksli geometriye dönüştürür. Hareket, doku/skin ve uzantı içeren modelleri bu sınırlı statik derleyicide reddeder. Model başı 4500 üçgen sınırı.
- `dist/src/world/assets/generated/`: küçük, deterministik, kaynak SHA-256 bilgili çalışma zamanı modülleri. `npm run assets:compile` veya normal build ile üretilebilir. CI kaynak ile çıktıyı karşılaştırır.
- `dist/src/world/assets/static-models.js`: model çizimi ortak geometriye aktarır. Hem Babylon GPU hem CPU yedek çizici aynı üçgenleri kullanır; çalışma anında ikinci 3D motor/ek GLB yükleyici gerekmez.
- `home.js` yatak ve koltuk; `park-cafe.js` park bankı, masa ve kafe dış kabuğu yeni modellerle değiştirildi. Eski yürüyüş, park yerleşimleri, OSM bina ayak izleri, mevcut solid sınırları ve HUD korunur. Kafe gerçek yapının birebir kopyası değil. Yeni GLB modelleri mevcut doku atlası ve prosedürel yüzeylerden yararlanır; orijinal GLB özel UV, PBR normal map veya gerçek fotoğraf içermez.

## Yeniden üretme
```
blender -b --python scripts/assets/create-furniture.py -- assets-src/models
npm run assets:compile
npm run build
npm test
```

## Model bütçesi
| Model | Üçgen |
|---|---:|
| Yatak | 1848 |
| Koltuk | 2164 |
| Bank | 1060 |
| Şemsiyeli masa | 1544 |
| Kafe | 2440 |

Şehir geometrisi 515.535 -> 542.601 vertex; mevcut 548.715 regresyon sınırının altında. Üçgenlerin her iki çizicide çevre verisine dahil edilmesi test edildi. Mobil cihaz FPS ölçümü henüz yapılmadı. Dinamik rig'li MPFB2 karakter ithalatı, OSM2World dönüşümü ve gerçek bina fotoğrafik modelleme sonraki paketlere ait.
