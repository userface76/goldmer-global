import {pressImage,bindPressImages} from './press-image.js?v=20261212-admin1';
import {pagination,PAGE_SIZE} from './pagination.js?v=20261212-admin1';
import {pressVideos} from './press.js?v=20261212-admin1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>typeof u==='string'&&/^https:\/\//.test(u);
export const supportBoards={
 notice:{name:'공지사항',route:'support-1',title:'골드메르 공지사항',intro:'골드메르의 주요 안내와 새로운 소식을 확인하세요.',tag:'NOTICE',order:'desc'},
 news:{name:'언론보도',route:'support-3',title:'언론에 비친 골드메르',intro:'골드메르의 도전과 협력, 그 여정을 언론보도로 만나보세요.',tag:'PRESS ROOM',order:'asc'},
 updates:{name:'사업 진행소식',route:'support-4',title:'골드메르 사업 진행소식',intro:'사업의 진행 과정과 협력 소식을 전합니다.',tag:'BUSINESS UPDATE',order:'desc'},
 events:{name:'행사 및 갤러리',route:'support-5',title:'함께한 순간, 골드메르',intro:'골드메르의 행사와 교류 현장을 사진과 이야기로 만나보세요.',tag:'EVENT & GALLERY',order:'desc'},
 files:{name:'자료실',route:'support-6',title:'골드메르 자료실',intro:'사업 소개자료와 입점·통관 관련 양식을 확인하고 내려받으세요.',tag:'RESOURCE LIBRARY',order:'desc'}
};
const assetSafe=u=>typeof u==='string'&&(/^https:\/\//.test(u)||/^\/(?!\/)/.test(u));
const nav=(id='news')=>'<nav class="newsroom-tabs" aria-label="뉴스·고객지원"><div class="newsroom-wrap">'+Object.entries(supportBoards).map(([key,b])=>'<a href="#/'+b.route+'"'+(key===id?' aria-current="page"':'')+'>'+b.name+'</a>').join('')+'</div></nav>';
const hero=(id='news')=>{const b=supportBoards[id];return '<header class="newsroom-hero"><div class="newsroom-wrap"><p class="newsroom-eyebrow">NEWSROOM / '+b.name+'</p><h1>'+b.title+'</h1><p>'+b.intro+'</p></div></header>';};
export function filterPressPosts(posts,{q='',year='',order='asc'}={}){
 const term=q.trim().toLocaleLowerCase();
 return posts.filter(p=>(!year||p.published_date?.slice(0,4)===year)&&(!term||[p.title,p.outlet,p.body,p.category].some(s=>String(s||'').toLocaleLowerCase().includes(term)))).sort((a,b)=>{const cmp=String(a.published_date).localeCompare(String(b.published_date))||String(a.id).localeCompare(String(b.id));return order==='asc'?cmp:-cmp;});
}
function card(p,boardId='news'){
 const b=supportBoards[boardId];const file=(p.attachments||[])[0];const fileType=file?((file.name||'').split('.').pop().toUpperCase()):b.tag;
 const visual=pressImage(p,true)||(boardId!=='news'&&assetSafe(p.cover)?'<a class="newsroom-cover" href="#/board-post-'+encodeURIComponent(p.id)+'"><img src="'+E(p.cover)+'" alt="'+E(p.title)+'" loading="lazy"></a>':'');
 const detail='#/board-post-'+encodeURIComponent(p.id);
 return '<article class="newsroom-card">'+(visual||'<a class="newsroom-noimage" href="'+detail+'" aria-label="'+E(p.title)+'"><span>GOLDMER</span><span>'+E(fileType)+'</span></a>')+'<div class="newsroom-card-content"><div class="newsroom-meta"><span>'+E(boardId==='news'?(p.outlet||b.name):(p.category||b.name))+'</span><time datetime="'+E(p.published_date)+'">'+E(p.published_date?.replaceAll('-','.'))+'</time></div><h2><a href="'+detail+'">'+E(p.title)+'</a></h2><p class="newsroom-summary">'+E(p.body)+'</p><div class="newsroom-card-actions">'+(boardId==='news'&&safe(p.source_url)?'<a class="newsroom-source" href="'+E(p.source_url)+'" target="_blank" rel="noopener noreferrer">기사 원문 보기 <span aria-hidden="true">↗</span><span class="newsroom-sr"> (새 창)</span></a>':'<a class="newsroom-source" href="'+detail+'">'+(boardId==='files'?'자료 보기 · 다운로드 →':'내용 보기 →')+'</a>')+'</div></div></article>';
}
export async function mountPressBoard(root,{api,boardId='news'}){
 const marker=location.hash;const b=supportBoards[boardId];if(!b)throw Error('게시판을 찾을 수 없습니다.');
 root.innerHTML='<section class="newsroom">'+hero(boardId)+nav(boardId)+'<div class="newsroom-wrap newsroom-content"><form class="newsroom-controls" role="search" aria-label="'+b.name+' 검색"><label class="newsroom-search"><span class="newsroom-sr">제목·분류·내용 검색</span><input id="press-query" type="search" placeholder="'+(boardId==='news'?'제목, 매체명으로 검색해 보세요':'제목, 분류명으로 검색해 보세요')+'" maxlength="200"><button type="submit">검색</button></label><label><span class="newsroom-sr">연도</span><select id="press-year"><option value="">전체 연도</option></select></label><label><span class="newsroom-sr">정렬</span><select id="press-order"><option value="asc"'+(b.order==='asc'?' selected':'')+'>오래된순</option><option value="desc"'+(b.order==='desc'?' selected':'')+'>최신순</option></select></label></form><div class="newsroom-count"><p id="press-count" role="status" aria-live="polite">게시글을 불러오는 중입니다.</p><p id="press-page-count"></p></div><div id="press-results" aria-busy="true"></div><nav id="press-pages" aria-label="'+b.name+' 페이지"></nav>'+(boardId==='news'?'<details class="newsroom-videos"><summary>관련 영상 보기</summary><div>'+pressVideos.map(v=>'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+E(v.id)+'">'+E(v.title)+' ↗</a>').join('')+'</div></details>':'')+'</div></section>';
 let posts=[],page=1;
 const count=root.querySelector('#press-count'),results=root.querySelector('#press-results');
 try{
  const first=await api('posts?board_id='+encodeURIComponent(boardId)+'&limit=100&offset=0&order=asc');posts=first.posts;
  while(posts.length<first.total){const batch=await api('posts?board_id='+encodeURIComponent(boardId)+'&limit=100&offset='+posts.length+'&order=asc');if(!batch.posts.length)break;posts.push(...batch.posts);}
  if(location.hash!==marker)return;
  const year=root.querySelector('#press-year');
  year.innerHTML+=[...new Set(posts.map(p=>p.published_date?.slice(0,4)).filter(Boolean))].sort().reverse().map(y=>'<option value="'+E(y)+'">'+E(y)+'년</option>').join('');
  const render=()=>{
   if(location.hash!==marker)return;
   const filtered=filterPressPosts(posts,{q:root.querySelector('#press-query').value,year:year.value,order:root.querySelector('#press-order').value});
   page=Math.min(page,Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)));
   results.innerHTML=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(p=>card(p,boardId)).join('')||'<div class="newsroom-empty"><h2>'+(posts.length?'검색 결과가 없습니다.':'등록된 게시글이 없습니다.')+'</h2><p>'+(posts.length?'검색어나 연도를 변경해 보세요.':'새 소식이 등록되면 이곳에서 확인하실 수 있습니다.')+'</p><button type="button" id="press-reset">전체 게시글 보기</button></div>';
   results.setAttribute('aria-busy','false');count.textContent='전체 '+filtered.length+'건';
   root.querySelector('#press-page-count').textContent='10개씩 보기 · '+page+' / '+Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))+' 페이지';
   root.querySelector('#press-pages').innerHTML=pagination(filtered.length,page);
   bindPressImages(root);
   const reset=root.querySelector('#press-reset');if(reset)reset.onclick=()=>{root.querySelector('#press-query').value='';year.value='';page=1;render();};
  };
  root.querySelector('form').onsubmit=e=>{e.preventDefault();page=1;render();};
  year.onchange=()=>{page=1;render();};root.querySelector('#press-order').onchange=()=>{page=1;render();};
  root.querySelector('#press-pages').onclick=e=>{const b=e.target.closest('[data-page]');if(!b)return;page=Number(b.dataset.page);render();root.querySelector('.newsroom-controls').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});};
  render();
 }catch(error){if(location.hash!==marker)return;count.textContent='게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';results.setAttribute('aria-busy','false');results.innerHTML='<p class="newsroom-empty">'+E(error.message)+'</p>';}
}
export function renderPressDetail(root,a,files=[]){
 const b=supportBoards[a.board_id];if(!b)throw Error('게시판을 찾을 수 없습니다.');const news=a.board_id==='news';
 const attachments=[...files.map(f=>({...f,url:'/api/files/'+encodeURIComponent(f.id)})),...(a.attachments||[])].filter(f=>assetSafe(f.url));
 const media=pressImage(a)||(!news&&assetSafe(a.cover)?'<figure class="newsroom-detail-cover"><img src="'+E(a.cover)+'" alt="'+E(a.title)+'"></figure>':'');
 root.innerHTML='<section class="newsroom">'+nav(a.board_id)+'<div class="newsroom-wrap newsroom-detail"><a class="newsroom-back" href="#/'+b.route+'">← '+b.name+' 목록</a><article><div class="newsroom-meta"><span>'+E(news?(a.outlet||b.name):(a.category||b.name))+'</span><time datetime="'+E(a.published_date)+'">'+E(a.published_date?.replaceAll('-','.'))+'</time></div><h1>'+E(a.title)+'</h1>'+media+'<div class="newsroom-detail-summary"><h2>'+(news?'기사 요약':'내용')+'</h2><p>'+E(a.body)+'</p></div>'+
 (attachments.length?'<section class="newsroom-downloads"><h2>첨부파일 다운로드</h2>'+attachments.map(f=>'<a href="'+E(f.url)+'" download="'+E(f.name)+'"><span>'+E(f.name)+'</span><strong>다운로드 ↓</strong></a>').join('')+'</section>':'')+
 (a.links||[]).filter(l=>safe(l.url)).map(l=>'<p><a href="'+E(l.url)+'" target="_blank" rel="noopener noreferrer">'+E(l.label||'관련 링크')+' ↗</a></p>').join('')+
 (a.replies||[]).map(r=>'<section class="newsroom-detail-summary"><h2>보충자료</h2><p>'+E(r.body)+'</p></section>').join('')+
 (safe(a.source_url)?'<a class="newsroom-primary" href="'+E(a.source_url)+'" target="_blank" rel="noopener noreferrer">'+(news?'기사 원문 보기':'기존 원문 보기')+' ↗</a>':'')+
 (news?'<p class="newsroom-detail-note">기사 전문과 사진은 원문에서 확인하실 수 있습니다.</p>':'')+
 (a.dateBasis?'<details class="newsroom-record"><summary>기록 안내</summary><p>날짜 기준: '+E(a.dateBasis)+'</p>'+(a.note?'<p>'+E(a.note)+'</p>':'')+'</details>':'')+'</article><a class="newsroom-back" href="#/'+b.route+'">목록으로 돌아가기 →</a></div></section>';
 bindPressImages(root);
}
