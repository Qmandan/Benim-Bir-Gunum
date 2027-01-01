# v0.6 — Malzeme sistemi

* `dist/src/engine/materials/surfaces.js`: bağımsız yüzey kataloğu; 128×128 deterministik renk ve normal dokuları; dünya ölçeğinde düzlemsel UV; cam için panel koordinatları.
* `geometry.js`: `withSurface(name, fn)` ile geometriye malzeme eklenir; üçgen başına bir etiket, yazılım çizicisinin yüzlerinde aynı etiket. Dinamik mesh oluşturulduğunda statik etiketler geri yüklenir.
* `src/engine/babylon-adapter.js`: renk ve normal dokuları, UV koordinatları, PBRMaterial'lar, yüzeye özel pürüzlülük. Eski iç mekânlar düz vertex renkli malzemeyi korur. WebGL parti boyutu limiti korunur.
* `canvas-surfaces.js`: WebGL bulunmadığında yakın yüzeylerde yaklaşık afin projeksiyon, dokular ve cam gradyanı; uzak yüzeylerde düz renk. Bu gerçek PBR veya sahne yansıması değildir.
* Asfalt, parke kaldırım, taş kaplama, sıva, çatı, cam, bitki, çim, toprak ve su görselleri kodla özgün üretildi. Harici fotoğraf/veri ağına ihtiyaç yok. Harita, çarpışmalar ve aktiviteler değişmedi.
* Sınırlamalar: gerçek yapı fotoğrafları, ışın izlemeli yansımalar, yüksek çözünürlüklü GLB modelleri ve gerçek cihaz GPU performans ölçümü bu sürümde yok. Eski WebGL yedek motor düz renkleri korur.
