# v0.8 — İç mekân materyalleri ve Park Kafe

Bostanlı'nın gerçek sokak grafiği ve önceki konumları korunmuştur; ev, okul ve market iç mekânlarının planları kurgusaldır. Özel konut adresi veya gerçek okulun iç planı kullanılmaz.

- `world/interiors/shared.js`: malzemeli eşya, kitap, perde, çerçeve, lamba, bitki, şişe ve tabak.
- `world/interiors/home-details.js`: mevcut yatak odası, banyo, mutfak, salon ve koridora ilave dekorasyon.
- `world/interiors/school-details.js`: mevcut sınıfta çalışma masası, defter, kitap, kalem, pano ve perde.
- `world/market.js`: eski çarpışma sınırlarında açık raflar, paketler, meyveler, unlu mamuller, süt ürünleri ve kasa.
- `world/interiors/cafe.js`: sokaktan portal ile girilebilen ayrı, kurgusal Park Kafe salonu ve iki etkileşim noktası; `world.js` ile sabit, diğer eski sahnelerle çakışmayan ofset uygulanır.
- `engine/materials/surfaces.js`: özgün ahşap, seramik, kumaş, boyalı yüzey, metal, laminat malzemeleri.
- Yeni portal mevcut kayıt biçimini değiştirmez; kafe dışarıdaki eski etkinliği de korur. İçeride serbest yürünebilir.

Modeller prosedürel düşük poligonlu özgün geometri olup fotoğraf veya gerçek iç mekân planı değildir. PBR pürüzlülük ve dokular Babylon.js tarafında, yaklaşık dokular Canvas tarafında uygulanır. Lambalar görsel modellerdir; fiziksel iç mekân gölgelendirmesi henüz yoktur. Gerçek mobil GPU performansı ölçülmemiştir.
