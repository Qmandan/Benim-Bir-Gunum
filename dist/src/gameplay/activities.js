// Each scene owns its own interactive stations. No mandatory task order.
const A=(id,icon,name,opts={})=>({id,icon,name,...opts});
const station=(id,region,x,z,label,icon,actions)=>({id,region,x,z,label,icon,actions});
const choice=(id,icon,name,choices,opts={})=>A(id,icon,name,{choices,...opts});
export const stations=[
station('bed','Odam',-9,-10.4,'Yatağım','🛏️',[A('make','🛏️','Yatağı topla',{steps:['Yastığı düzelt','Battaniyeyi ört'],message:'Yatağın tertemiz ve düzenli!'}),A('rest','😌','Biraz dinlen',{delta:[23,0,6,0],minutes:15}),A('sleep','🌙','Uyu ve yeni güne başla',{special:'sleep'})]),
station('wardrobe','Odam',-5.1,-5.25,'Dolabım','👕',[choice('dress','👗','Kıyafet seç',['🌈 Renkli tişört','🌷 Elbise','💜 Tulum','🌙 Pijama'],{special:'dress'})]),
station('desk','Odam',-6,-10.8,'Çalışma masam','✏️',[A('draw','🎨','Resim çiz',{special:'draw'}),A('read','📖','Kitap oku',{special:'read'}),A('homework','📝','Ödev yap',{special:'quiz',quiz:'math'})]),
station('toy','Odam',-9.6,-7,'Oyuncak kutum','🧸',[choice('toy','🧩','Oyuncaklarla oyna',['Yapboz yap','Kule yap','Oyuncak bebeğimle oyna'],{delta:[-2,0,14,0],minutes:12}),A('tidy','🧺','Oyuncakları topla',{steps:['Oyuncakları seç','Kutularına yerleştir'],delta:[-2,0,6,3]})]),
station('sink','Banyo',-2.5,-10.55,'Lavabo','🪥',[A('brush','🪥','Dişlerimi fırçala',{steps:['Diş macununu sür','Nazikçe fırçala','Ağzını çalkala'],delta:[0,0,3,20]}),A('wash','💧','Yüzümü yıka',{delta:[3,0,3,12]}),A('hands','🫧','Ellerimi yıka',{steps:['Sabunla','Durula','Kurula'],delta:[0,0,3,18]})]),
station('bath','Banyo',1.1,-10.3,'Küvet','🛁',[A('bath','🛁','Banyo yap',{steps:['Suyu ayarla','Yıkan','Havluyla kurulan'],delta:[4,0,5,40],minutes:15})]),
station('toilet','Banyo',2.75,-5.1,'Tuvalet','🚽',[A('toilet','🚽','Tuvaleti kullan',{steps:['Tuvaleti kullan','Sifonu çek','Ellerini yıka'],delta:[0,0,3,15]})]),
station('food','Mutfak',6.5,-7.45,'Yemek masası','🍽️',[choice('eat','🍽️','Yemek ye',['🍳 Kahvaltı','🍲 Çorba','🍝 Makarna','🥪 Sandviç'],{delta:[10,30,8,0],minutes:12}),A('water','🥛','Su iç',{delta:[5,5,4,0]}),A('groceries','🛍️','Marketten aldıklarımı ye',{special:'pantry'})]),
station('fridge','Mutfak',6,-10.85,'Buzdolabı','🧀',[A('fridge','🧀','Atıştırmalık seç',{choices:['🍎 Elma','🥣 Yoğurt','🧀 Peynir'],delta:[3,14,4,0]}),A('unpack','🛍️','Alışverişe bak',{special:'pantry'})]),
station('mom','Mutfak',10.5,-6.65,'Annem','👩',[choice('mom','👩','Annemle sohbet et',['Günaydın anne!','Okulda neler yaptığımı anlat','Birlikte vakit geçirelim'],{message:'Annen: Seni dinlemek çok güzel!',delta:[0,0,12,0]}),A('help','🧹','Evde yardım et',{steps:['Masanın üstünü topla','Temiz bezle sil'],delta:[-3,0,8,3]})]),
station('sofa','Oturma odası',-9.4,2.4,'Koltuk','🛋️',[A('tv','📺','Çizgi film izle',{delta:[7,0,10,0],minutes:15}),A('family','📖','Ailemle kitap oku',{special:'read'})]),
station('dad','Oturma odası',-6.2,5.35,'Babam','👨',[choice('dad','👨','Babamla konuş',['Birlikte parka gidelim','Hayvan sahiplenmek istiyorum','Günümü anlatayım'],{message:'Baban: Birlikte plan yapabiliriz!',delta:[0,0,10,0]})]),
station('petbed','Ev · Koridor',2.5,-2.2,'Hayvanımın köşesi','🐾',[A('petfood','🍲','Mama ver',{special:'pet',care:'feed'}),A('petwater','💧','Su ver',{special:'pet',care:'water'}),A('petrest','🛏️','Yatağını hazırla',{special:'pet',care:'rest'}),A('petcaress','🤍','Sev ve oyun oyna',{special:'pet',care:'play'})]),
station('teacher','Okul',24.3,-9.45,'Öğretmenim','👩‍🏫',[choice('teacher','👩‍🏫','Öğretmenimle konuş',['Günaydın öğretmenim!','Bir şey sorabilir miyim?','Ders için hazırım!'],{message:'Öğretmenin: Hoş geldin!'}),A('math','🔢','Matematik dersi',{special:'quiz',quiz:'math'}),A('letters','🔠','Harfleri öğren',{special:'quiz',quiz:'letters'})]),
station('classdesk','Okul',17.45,-7.8,'Okuldaki sıram','📚',[A('classread','📖','Okuma yap',{special:'read'}),A('math2','🔢','Sayıları say',{special:'quiz',quiz:'math'}),A('classdraw','🎨','Resim yap',{special:'draw'})]),
station('schoolfriend','Okul',26.65,-4.5,'Arkadaşım Ece','👧',[choice('friend','🤝','Arkadaşımla konuş',['Merhaba Ece!','Birlikte resim yapalım','Oyuncağımı paylaşayım'],{delta:[0,0,14,0]}),A('schoolplay','🧩','Birlikte oyun oyna',{special:'quiz',quiz:'colors'})]),
station('schoolart','Okul',23.7,-4.55,'Sanat köşesi','🎨',[A('art','🎨','Boyama yap',{special:'draw'}),A('snack','🍎','Beslenme molası',{delta:[5,18,5,0]})]),
station('schoolbooks','Okul',26.3,-10.8,'Kitaplık','📚',[A('library','📖','Bir kitap seç ve oku',{special:'read'})]),
station('fruit','Market',32.25,8,'Meyve reyonu','🍎',[A('shopfruit','🛒','Meyve seç',{special:'shop',section:'fruit'})]),
station('fridgeshop','Market',39.8,8,'Süt ürünleri','🥛',[A('shopfridge','🛒','Süt ürünleri seç',{special:'shop',section:'fridge'})]),
station('bread','Market',32.25,12,'Ekmek ve makarna','🍞',[A('shopbread','🛒','Ekmek ve makarna seç',{special:'shop',section:'bread'})]),
station('petshop','Market',39.8,12,'Mama ve oyuncak','🐾',[A('shoppet','🛒','Mama veya oyuncak seç',{special:'shop',section:'pet'})]),
station('cashier','Market',38.2,14,'Kasa','🧾',[A('checkout','🧾','Hesabı öde',{special:'checkout'}),A('basket','🛒','Sepetimi kontrol et',{special:'shop',section:null})]),
station('sand','Park',11,10,'Kum havuzu','🏖️',[choice('sand','🏰','Kumdan kale yap',['Kule yap','Duvar yap','Süsle'],{delta:[-3,0,13,-4]}),A('sanddraw','⭐','Kumda şekil çiz',{special:'draw'})]),
station('swing','Park',18.5,13,'Salıncak','🛝',[A('swing','🛝','Salıncağa bin',{special:'swing',delta:[-3,0,14,0]})]),
station('slide','Park',17.2,18.1,'Kaydırak','🛝',[A('slide','🛝','Kaydıraktan kay',{special:'slide',delta:[-2,0,12,0]})]),
station('ballfriend','Park',13.5,16.2,'Arkadaşım Deniz','⚽',[A('ball','⚽','Birlikte top oyna',{special:'ball'}),choice('talkpark','👋','Arkadaşımla konuş',['Oyun oynayalım mı?','Sırayla oynayalım','Bugün çok eğleniyorum!'],{delta:[0,0,12,0]})]),
station('secondfriend','Park',10,17.9,'Arkadaşım Ada','👧',[A('colorplay','🌈','Renk bulmaca oyna',{special:'quiz',quiz:'colors'}),choice('friend2','🤝','Arkadaşımla sohbet et',['Merhaba!','Beni oyununa alır mısın?','Beraber gezelim'],{delta:[0,0,10,0]})]),
station('bench','Park',21.7,15.35,'Park bankı','🪑',[A('parkrest','😌','Otur ve dinlen',{delta:[15,0,6,0],minutes:10}),A('picnic','🥪','Piknik yap',{delta:[6,20,8,0]})]),
station('adopt','Hayvan dostları merkezi',3.5,11.25,'Hayvan dostları görevlisi','🐾',[A('adopt','🐶','Bir hayvan sahiplen',{special:'adopt'}),A('learnpet','📖','Hayvan bakımı öğren',{special:'petinfo'})])
];
export const landmarks=[
{id:'home',icon:'🏠',label:'Evim',x:0,z:.2},{id:'school',icon:'🏫',label:'Okul',x:22,z:-.7},{id:'market',icon:'🛒',label:'Market',x:36,z:17.25},{id:'park',icon:'🌳',label:'Park',x:7.8,z:13},{id:'pets',icon:'🐾',label:'Hayvan dostları',x:1,z:17.1}
];
export const quizzes={math:[{q:'🍎🍎 + 🍎 = kaç elma?',options:['2','3','4'],correct:1},{q:'⭐ ⭐ ⭐ ⭐ kaç yıldız?',options:['3','4','5'],correct:1},{q:'5 sayısından sonra hangisi gelir?',options:['4','6','7'],correct:1}],letters:[{q:'Elma hangi harfle başlar?',options:['A','E','K'],correct:1},{q:'Balık hangi harfle başlar?',options:['M','B','S'],correct:1},{q:'Okul hangi harfle başlar?',options:['O','U','E'],correct:0}],colors:[{q:'Çimen hangi renktir?',options:['🔴 Kırmızı','🟢 Yeşil','🔵 Mavi'],correct:1},{q:'Güneş hangi renge benzer?',options:['🟡 Sarı','🟣 Mor','🔵 Mavi'],correct:0},{q:'Gökyüzü genellikle hangi renktir?',options:['🔴 Kırmızı','🔵 Mavi','🟤 Kahverengi'],correct:1}]};
export const books=[{title:'Minik kuş',pages:['Bir küçük kuş pencerede oturuyordu.','Güneş çıktı. Kuş neşeyle kanat çırptı.','Bahçedeki arkadaşına uçtu. Birlikte oyun oynadılar.']},{title:'Pamuk’un günü',pages:['Pamuk sabah uyandı ve suyunu içti.','Yumuşak topuyla oynadı.','Akşam, sıcak yatağında uyudu.']}];
