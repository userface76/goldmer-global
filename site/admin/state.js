
export const STORAGE_KEY='goldmer-content-admin-v1';
const ids=items=>new Set(items.map(x=>x.id)).size===items.length;
export function safeImage(value){if(typeof value!=='string'||value.length>1200)return false;return /^(?:\.?\.?\/|\/|https:\/\/)[^\s<>"']+$/.test(value)&&!value.startsWith('//')&&!value.includes('..\\');}
export function safeLink(value){return typeof value==='string'&&value.length<=1000&&(/^(?:#\/|\/)[^\s<>"']*$/.test(value)||/^https:\/\/[^\s<>"']+$/.test(value))&&!value.startsWith('//');}
function str(value,max=5000){return typeof value==='string'&&value.length<=max;}
export function validateDraft(d){if(!d||d.schemaVersion!==1)throw Error('지원하지 않는 백업 형식입니다.');for(const key of ['products','notices','faqs','banners']){if(!Array.isArray(d[key])||d[key].length>500||!ids(d[key]))throw Error(key+' 목록 또는 ID가 올바르지 않습니다.');for(const x of d[key])if(!x||!str(x.id,100)||!/^[A-Za-z0-9_-]+$/.test(x.id)||typeof x.enabled!=='boolean')throw Error('항목 ID 또는 사용 상태를 확인하세요.');}
for(const p of d.products){if(!str(p.name,200)||!p.name.trim()||!str(p.brand,100)||!str(p.description)||!['kitchen','digital','living','wellness','luxury','other'].includes(p.category)||!Number.isSafeInteger(p.price)||p.price<0||!Number.isSafeInteger(p.originalPrice)||p.originalPrice<0||!safeImage(p.image)||!Array.isArray(p.collections)||p.collections.some(x=>!['hit','recommend','new','popular','sale'].includes(x)))throw Error('상품 정보·가격·이미지 경로를 확인하세요.');}
for(const n of d.notices)if(!str(n.title,200)||!n.title.trim()||!str(n.category,60)||!/^\d{4}-\d{2}-\d{2}$/.test(n.date)||!str(n.body,20000))throw Error('공지 제목·날짜·본문을 확인하세요.');
for(const f of d.faqs)if(!str(f.question,300)||!f.question.trim()||!str(f.category,60)||!str(f.answer,10000))throw Error('FAQ 질문·답변을 확인하세요.');
for(const b of d.banners)if(!str(b.title,200)||!b.title.trim()||!str(b.subtitle,500)||!safeImage(b.image)||!safeLink(b.href)||!['main','shop'].includes(b.placement)||!Number.isSafeInteger(b.order)||b.order<0)throw Error('배너 제목·이미지·이동 주소·순서를 확인하세요.');
return d;}
export function makeSeed(products,notices,faqs){return {schemaVersion:1,updatedAt:null,products:products.map(p=>({id:p.id,name:p.name[0],brand:p.brand,category:p.category,description:p.description[0],price:p.price||0,originalPrice:p.originalPrice||0,image:p.image.replace(/^\.\//,'/'),enabled:true,collections:['hit','recommend','new','popular','sale']})),notices:notices.map(n=>({...n,enabled:true})),faqs:faqs.map((f,i)=>({id:'faq-'+(i+1),category:f.category,question:f.q,answer:f.a,enabled:true})),banners:[
{id:'hero-1',title:'세계를 연결하고 새로운 가치를 창조합니다.',subtitle:'GOLDMER GLOBAL',image:'/images/hero-1.webp',href:'#/about-1',placement:'main',order:1,enabled:true},
{id:'hero-2',title:'하나의 플랫폼, 109개국을 향한 도전',subtitle:'글로벌 확장 비전',image:'/images/hero-2.webp',href:'#/shopping-1',placement:'main',order:2,enabled:true},
{id:'hero-3',title:'세계와 실시간으로 만나는 홈쇼핑',subtitle:'GLOBAL LIVE SHOPPING',image:'/images/hero-3.webp',href:'#/live-1',placement:'main',order:3,enabled:true},
{id:'hero-4',title:'글로벌 유통과 무역의 새로운 연결',subtitle:'GLOBAL TRADE',image:'/images/hero-4.webp',href:'#/trade-1',placement:'main',order:4,enabled:true},
{id:'hero-5',title:'인공지능으로 연결되는 글로벌 비즈니스',subtitle:'AI & TECHNOLOGY',image:'/images/hero-5.webp',href:'#/technology-1',placement:'main',order:5,enabled:true},
{id:'shop-watch',title:'Patek Philippe 6300/401G-001',subtitle:'기존 CMT SHOP 배너 자료',image:'/images/shop/legacy/watch-hero.jpg',href:'#/shopping-5',placement:'shop',order:1,enabled:true}
]};}
export function upsert(d,key,item){const next=structuredClone(d),index=next[key].findIndex(x=>x.id===item.id);if(index<0)next[key].push(item);else next[key][index]=item;next.updatedAt=new Date().toISOString();return validateDraft(next);}
