// Verified public landmark coordinates (WGS84), not personal locations.
// A compressed game projection; road centerlines are schematic until OSM import.
export const places = Object.freeze({
 theatre: {name:'Suat Taşer Tiyatrosu',lat:38.454380,lon:27.099588,source:'https://www.haritamap.com/yer/suat-taser-acik-hava-tiyatrosu-karsiyaka'},
 school: {name:'Mustafa Reşitpaşa İlkokulu',lat:38.456585,lon:27.100258,source:'https://mrpilkokulu.meb.k12.tr/tema/iletisim.php'},
 market: {name:'3M Migros',lat:38.458283,lon:27.099657,source:'https://www.otosistem.com/sarj-istasyonu/21129-bostanli-migros?culture=tr-TR&ui-culture=tr-TR'},
 park: {name:'Güzel Sanatlar Parkı',lat:38.455219,lon:27.098385,source:'https://www.haritamap.com/yer/guzel-sanatlar-parki2-karsiyaka'},
 bakery:{name:'Uluoğlu Pastanesi',lat:38.455538,lon:27.103206,source:'https://tesekkurvar.com/firma/gaziantepli-uluoglu-baklavalari'},
 ferry: {name:'Bostanlı Vapur İskelesi',lat:38.453813,lon:27.097406,source:'https://www.haritamap.com/yer/bostanli-vapur-iskelesi2-karsiyaka'},
});
export function project(lat,lon){return {x:52+(lon-27.099588)*87200*.09,z:27-(lat-38.45438)*111195*.09}}
export const offsets={market:[16,-22.5],school:[36,12],park:[27,1]};
export const bounds={minX:-19,maxX:90,minZ:-20,maxZ:42.6};
export const streets=[
 {name:'Cemal Gürsel Caddesi',points:[[46,-4],[46,2],[49,12],[49,22],[42,32]]},
 {name:'Şehitler Bulvarı',points:[[31,-19],[45,-19],[63,-19],[75,-19]]},
 {name:'İsmail Sivri Sokak',points:[[32,4],[32,12],[32,23],[41,23]]},
 {name:'1798 Sokak',points:[[49,10],[60,10],[75,10]]},
 {name:'Prof. Dr. Yusuf Vardar Sokak',points:[[75,10],[80,11],[80,21],[89,25]]},
 {name:'Hasan Ali Yücel Bulvarı',points:[[34,31],[49,31],[64,31],[75,31]]},
];
