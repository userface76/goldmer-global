import {pagination,PAGE_SIZE} from './pagination.js?v=20261213-people1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const categories={"PD_168":"CF 모델·연예인","PD_169":"MC·사회자","PD_170":"음악·K-POP","PD_171":"음악·대중가수","PD_172":"음악·70–80 가수","PD_173":"음악·트로트","PD_174":"음악·DJ·힙합·비트박스","PD_175":"음악·기타","PD_176":"댄스팀·K-POP","PD_177":"댄스팀·치어리더","PD_178":"댄스팀·기타","PD_179":"CF 모델·전문 기타","PD_180":"공연팀·마술·퍼레이드","PD_181":"전통음악·국악","PD_182":"의전팀·경호","PD_183":"인물 갤러리"};
const safe=u=>typeof u==='string'&&(/^https:\/\//.test(u)||/^\/api\/images\/[a-f0-9-]+$/.test(u));
const images=p=>[...new Set([p.image,...(p.images||[])].filter(safe))];
async function api(path){const response=await fetch('/api/'+path);const data=await response.json();if(!response.ok)throw Error(data.error||'자료를 불러오지 못했습니다.');return data;}
export async function peoplePage(root,{id='',categoryBoard=''}={}){
 const marker=location.hash;let page=1,category=categories[categoryBoard]||'',query='',request=0;
 root.innerHTML='<section class="section gm-people"><div class="wrap"><div class="pp-heading"><div><a href="#/shopping-1">← 글로벌 통합 쇼핑몰</a><div class="eyebrow">GOLDMER · GM ENTERTAINMENT</div><h1>인물 데이터베이스</h1></div><a href="#/board-admin">자료 관리</a></div><p class="pp-note">기존 골드메르의 공개 프로필 보관자료입니다. 경력·소속·활동 상태는 게시 당시 기준이며 현재 정보와 다를 수 있습니다.</p><div id="pp-content"><p role="status">자료를 불러오는 중입니다.</p></div><dialog class="pp-lightbox" aria-label="프로필 사진 확대"><div class="pp-lightbox-bar"><span data-pp-caption></span><button type="button" data-pp-close aria-label="확대 사진 닫기">닫기 ✕</button></div><div class="pp-lightbox-image"><button type="button" data-pp-prev aria-label="이전 사진">‹</button><img alt=""><button type="button" data-pp-next aria-label="다음 사진">›</button></div><a data-pp-original target="_blank" rel="noopener noreferrer">원본 이미지 보기 ↗</a></dialog></div></section>';
 const current=()=>root.isConnected&&location.hash===marker;
 const box=root.querySelector('#pp-content'),dialog=root.querySelector('dialog');let gallery=[],active=0,originalOverflow='';
 const show=()=>{const p=gallery[active];dialog.querySelector('img').src=p.src;dialog.querySelector('img').alt=p.alt;dialog.querySelector('[data-pp-caption]').textContent=p.alt+' · '+(active+1)+' / '+gallery.length;dialog.querySelector('[data-pp-original]').href=p.src;dialog.querySelector('[data-pp-prev]').hidden=gallery.length<2;dialog.querySelector('[data-pp-next]').hidden=gallery.length<2;};
 const open=(list,index=0)=>{gallery=list;active=index;show();originalOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();};
 const close=()=>{if(dialog.open)dialog.close();};
 dialog.querySelector('[data-pp-close]').onclick=close;dialog.querySelector('[data-pp-prev]').onclick=()=>{active=(active-1+gallery.length)%gallery.length;show();};dialog.querySelector('[data-pp-next]').onclick=()=>{active=(active+1)%gallery.length;show();};
 dialog.onclose=()=>{document.body.style.overflow=originalOverflow;};dialog.onclick=e=>{if(e.target===dialog)close();};dialog.onkeydown=e=>{if(e.key==='ArrowLeft'){e.preventDefault();dialog.querySelector('[data-pp-prev]').click();}if(e.key==='ArrowRight'){e.preventDefault();dialog.querySelector('[data-pp-next]').click();}};
 const clean=()=>{if(location.hash!==marker){close();window.removeEventListener('hashchange',clean);}};window.addEventListener('hashchange',clean);
 try{
  if(id){
   const data=await api('posts/'+encodeURIComponent(id));if(!current())return;const p=data.post;if(p.board_id!=='people')throw Error('인물 자료를 찾을 수 없습니다.');const photos=images(p);
   root.querySelector('h1').textContent=p.title;
   box.innerHTML='<a class="pp-back" href="#/people">← 인물 목록</a><div class="pp-detail"><div class="pp-photos">'+photos.map((src,i)=>'<button type="button" class="pp-photo-button" data-pp-photo="'+i+'" aria-label="'+E(p.title)+' 사진 확대"><img src="'+E(src)+'" alt="'+E(p.title)+' 프로필" referrerpolicy="no-referrer" '+(i?'loading="lazy"':'')+'><span>사진 확대 ⤢</span></button>').join('')+'</div><div class="pp-bio"><span class="pp-category">'+E(p.category)+'</span><p class="pp-date">기존 등록일 '+E(p.published_date)+'</p><h2>프로필·주요 경력</h2><div class="pp-body">'+E(p.body||'사진에 포함된 프로필 자료를 확대해서 확인해 주세요.')+'</div>'+(p.source_url?'<a class="pp-source" href="'+E(p.source_url)+'" target="_blank" rel="noopener noreferrer">기존 자료 원문 보기 ↗</a>':'')+(data.files||[]).map(f=>'<p><a href="/api/files/'+f.id+'">'+E(f.name)+' 다운로드</a></p>').join('')+'</div></div>';
   box.querySelectorAll('[data-pp-photo]').forEach(b=>b.onclick=()=>open(photos.map(src=>({src,alt:p.title})),Number(b.dataset.ppPhoto)));
   return;
  }
  const info=await api('people/categories');if(!current())return;
  box.innerHTML='<form class="pp-tools"><label>분야 <select id="pp-category"><option value="">전체 분야</option>'+Object.entries(categories).map(([board,name])=>'<option value="'+E(name)+'" '+(category===name?'selected':'')+'>'+E(name)+' ('+(info.categories.find(c=>c.category===name)?.total||0)+')</option>').join('')+'</select></label><label>인물 검색 <input type="search" id="pp-query" placeholder="이름·활동 분야·경력 검색"></label><button>검색</button></form><p id="pp-count" role="status"></p><div class="pp-grid"></div><nav id="pp-pages" aria-label="인물 목록 페이지"></nav>';
  const load=async()=>{
   const ticket=++request,params=new URLSearchParams({board_id:'people',limit:String(PAGE_SIZE),offset:String((page-1)*PAGE_SIZE),order:'asc',q:query});if(category)params.set('category',category);
   const data=await api('posts?'+params);if(!current()||ticket!==request)return;
   if(page>1&&!data.posts.length){page=1;return load();}
   root.querySelector('#pp-count').textContent='전체 '+data.total+'건 · '+page+' / '+Math.max(1,Math.ceil(data.total/PAGE_SIZE))+'페이지';
   root.querySelector('.pp-grid').innerHTML=data.posts.map(p=>{const photo=images(p)[0];return '<article class="pp-card">'+(photo?'<button class="pp-card-image" type="button" data-pp-image="'+E(p.id)+'" aria-label="'+E(p.title)+' 사진 확대"><img src="'+E(photo)+'" alt="'+E(p.title)+'" loading="lazy" referrerpolicy="no-referrer"><span>확대 ⤢</span></button>':'<div class="pp-noimage">사진 준비 중</div>')+'<div class="pp-card-text"><small>'+E(p.category)+'</small><h2><a href="#/people/'+p.id+'">'+E(p.title)+'</a></h2><a class="pp-view" href="#/people/'+p.id+'">프로필 보기 →</a></div></article>';}).join('')||'<p>조건에 맞는 인물 자료가 없습니다.</p>';
   const all=data.posts.flatMap(p=>images(p).map(src=>({src,alt:p.title,id:p.id})));
   box.querySelectorAll('[data-pp-image]').forEach(b=>b.onclick=()=>open(all,all.findIndex(p=>p.id===b.dataset.ppImage)));
   root.querySelector('#pp-pages').innerHTML=pagination(data.total,page);
  };
  box.querySelector('form').onsubmit=e=>{e.preventDefault();query=box.querySelector('#pp-query').value.trim();category=box.querySelector('#pp-category').value;page=1;load().catch(e=>root.querySelector('#pp-count').textContent=e.message);};
  box.querySelector('#pp-category').onchange=()=>{category=box.querySelector('#pp-category').value;query=box.querySelector('#pp-query').value.trim();page=1;load().catch(e=>root.querySelector('#pp-count').textContent=e.message);};
  box.querySelector('#pp-pages').onclick=e=>{const b=e.target.closest('[data-page]');if(!b)return;page=Number(b.dataset.page);load().then(()=>root.querySelector('h1').scrollIntoView({block:'start',behavior:'smooth'})).catch(e=>root.querySelector('#pp-count').textContent=e.message);};
  await load();
 }catch(error){if(current())box.textContent=error.message;}
}
