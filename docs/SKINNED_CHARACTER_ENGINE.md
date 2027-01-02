# Faz 6 — İnsan karakteri ve iskelet motoru (v0.22.0-dev)

Faz 5 üzerine deneysel dal. MPFB2 eklentisinin kendisi çalışma zamanına eklenmedi. CC0 lisanslı MPFB2 temel baş geometrisinin yalnız baş/üst boyun alt kümesi kullanıldı; Blender ile özgün giysiler, saç, göz, ayakkabı ve parmak geometrileri üretildi. Kaynak ve lisans `assets-src/characters/NOTICE.md` içinde.

## Gerçek entegrasyon
- `scripts/assets/create-character.py`: gerçek Blender armature; 51 named joint, 47 ağırlıklandırılmış joint; glTF JOINTS_0/WEIGHTS_0. Giysi/baş/ayak/parmaklar aynı rig'e bağlanır.
- `scripts/assets/compile-character.mjs`: glTF Transform NodeIO ile GLB skin okur, kaynak hash, 16-bit milimetre geometri ve normalize 8-bit ağırlıklar üretir. Model 3866 üçgen, 4200 sınırı altında; model/çizici ayrı.
- `engine/animation/skinned-character.js`: Ajian'ın 51 dünya eklem dönüşümünü referans rest konumlarıyla ağırlıklı linear blend skinning'e bağlar. Dört klip ve selamlaşma karışımı baş, el, ayak, gövde ve parmaklara aktarılır. Yatay kök ötelemesi atılır; zemin en aşağı model vertex'ine göre hizalanır. GPU ve CPU aynı deforme geometriyi kullanır. GPU native iskelet değil, CPU tarafında hesaplanıp cache edilen weighted skin.
- Yakın sokak NPC'leri (10 m) ve park arkadaşları yeni modele geçer; uzakta önceki hafif model, sabit iç mekân insanlarında önceki model kalır. 72 girişli yürüyüş cache'i, 48 girişli selam cache'i ve mevcut GPU havuzu korunur.
- Altı renk paleti; çocuk varyantı boy ölçeği ve biraz daha büyük baş oranı uygular. Bu varyant gerçekçi çocuk anatomisi veya gerçek kişiye benzeyen model değildir. Fotogerçekçi deri/saç, yüz ifadesi, giyilebilir farklı saç modelleri ve ayak/nesne IK henüz yapılmadı.

## Kontrol
```
blender -b --python scripts/assets/create-character.py
npm run characters:compile
npm run build
npm test
```

`docs/character-preview.jpg` gerçek runtime mesh'lerinin Blender'da iki farklı pozda aydınlatılmış ön izlemesidir; oyun ekran görüntüsü değildir. Yerel Chromium binary'si mevcut olmadığından gerçek tarayıcı/telefon FPS test edilmedi.
