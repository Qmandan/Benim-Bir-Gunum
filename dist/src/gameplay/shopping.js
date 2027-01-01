export const products=[
{id:'apple',icon:'🍎',name:'Elma',price:3,section:'fruit'},
{id:'banana',icon:'🍌',name:'Muz',price:4,section:'fruit'},
{id:'milk',icon:'🥛',name:'Süt',price:5,section:'fridge'},
{id:'yogurt',icon:'🥣',name:'Yoğurt',price:4,section:'fridge'},
{id:'bread',icon:'🍞',name:'Ekmek',price:3,section:'bread'},
{id:'pasta',icon:'🍝',name:'Makarna',price:5,section:'bread'},
{id:'petfood',icon:'🐾',name:'Hayvan maması',price:6,section:'pet'},
{id:'toy',icon:'🧸',name:'Oyuncak',price:7,section:'pet'}
];
export const total=s=>products.reduce((sum,p)=>sum+p.price*(s.basket[p.id]||0),0);
export const quantity=s=>Object.values(s.basket).reduce((a,b)=>a+b,0);
export function add(s,id){if(!products.some(p=>p.id===id))return false;if(quantity(s)>=12)return false;s.basket[id]=(s.basket[id]||0)+1;return true}
export function remove(s,id){if(s.basket[id]>0)s.basket[id]--;if(!s.basket[id])delete s.basket[id]}
export function pay(s){let cost=total(s);if(!cost||cost>s.wallet)return false;s.wallet-=cost;s.purchasesToday??={};for(const [id,q] of Object.entries(s.basket)){s.pantry[id]=(s.pantry[id]||0)+q;s.purchasesToday[id]=(s.purchasesToday[id]||0)+q}s.basket={};return true}
export function eat(s,id){if(!s.pantry[id])return false;s.pantry[id]--;return true}
