# Faz 9 — Sokak ve park 3D varlıkları (v0.25.0-dev)

## Kaynak ve modüller

- `scripts/assets/create-street-assets.py`: Blender 4.3 destekli, sıfırdan yazılmış özgün model üreticisi. Üç farklı otomobil silüeti (sedan/hatchback/crossover) ve çocuk parkı kaydırak-kule modeli. Gerçek otomobil markası, plaka, fotoğraf veya üçüncü taraf oyun varlığı kullanılmadı; bunlar temsilî oyun modelleridir.
- `assets-src/models/car-*.glb` ve `playground.glb`: düzenlenebilir Blender dışa aktarımı; mevcut `compile-static-models.mjs` ile üretilen `dist/src/world/assets/generated/` dosyaları aynı geometrinin kanonik, kaynak hash'li derlemesi. Mevcut paylaşılan malzeme atlasları/üretimli yüzeyler kullanılır; GLB özel doku veya çevresel HDRI taşımaz.
- `static-models.js`: isteğe bağlı yüzey bazlı renk eşleme; aynı kaynak otomobil farklı gövde renginde kullanılabilir, cam/jant/lastik rengi sabit.
- `world/life/models/vehicle.js`: yüksek detay GLB adaptörü, eski düşük maliyetli model korunur. Yakına 14 birim, uzaklaşırken 18 birim eşiği (histerezis). Kimlik başına model önbelleği; yol grafiği, durma ve yaya önceliği değişmez. Tekerlekler şu anda fiziksel olarak döndürülmüyor, bütün araç hareket ediyor.
- `world/osm/models/public/park-cafe.js`: mevcut güvenli açık park konumuna özgün, sürekli kaydırak yüzeyi, korkuluk, merdiven ve çatılı oyun kulesi. Yerleşim ve etkileşim portalları değişmedi. İnteraktif park içindeki eski model bu pakette değiştirilmedi.

## Bütçe ve kontroller

| Model | Üçgen | Kaynak zarfı |
|---|---:|---|
| Sedan | 2.436 | 1,08 × 2,246 birim |
| Hatchback | 2.436 | 1,08 × 2,246 birim |
| Crossover | 2.436 | 1,08 × 2,246 birim |
| Uzak otomobil | 932 | Önceki zarf korunuyor |
| Park kulesi | 666 | 2,44 × 2,40 birim |

Şehir statik vertex sayısı 546.639 → 548.211, eski 548.715 limitinin altında. Dinamik araçlar statik şehir sayımına dahil değildir; uzak araç modelinde yaklaşık %62 daha az üçgen vardır. Bu değerler FPS ya da gerçek GPU bellek ölçümü değildir. `npm test` kaynak SHA, silüet, indeksler, gerçek rotada araç önbelleği, renkler, LOD sınırı, park güvenli yerleşimi ve eski bütçeyi denetler.

## Ön izleme ve yeniden üretim

- [Stüdyo model ön izlemesi](street-assets-preview.jpg): Blender ile aynı kaynak GLB'lerin örnek renk ve ışık altında üretilen çevrimdışı görüntüsü. Oyun içi ekran görüntüsü değildir.
- [Sokak ön izlemesi](street-traffic-preview.jpg): mevcut Bostanlı sokak geometrisi, kaynak fotoğrafik doku atlasları ve yeni araç modeliyle oyun CPU çizicisinden alınmış çevrimdışı bir kare. Tarayıcı, etkileşim HUD'u ve gerçek cihaz kaydı değildir. Gölge maskesi simüle edilmedi, kamera manüel seçilmiştir; birebir gerçek sokak fotoğrafı değildir.

```
blender -b --python scripts/assets/create-street-assets.py -- assets-src/models
npm run assets:compile
blender -b --python scripts/assets/render-street-preview.py
npm run build
npm test
```

Sonraki işler: daha güçlü gökyüzü/çevresel yansıma, kamu binalarının kamuya açık referanslarla ayrıntılandırılması, iç park ve iç mekân etkileşim animasyonları, gerçek Android tarayıcı karşılaştırması. Ana dal ve Pages yayını bu ayrı dalda değişmez.
