import {pressImage,bindPressImages} from './press-image.js?v=20261212-admin1';
import {pagination,PAGE_SIZE} from './pagination.js?v=20261212-admin1';
import {pressVideos} from './press.js?v=20261212-admin1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>typeof u==='string'&&/^https:\/\//.test(u);
const nav=()=>'<nav class="newsroom-tabs" aria-label="뉴스·고객지원"><div class="newsroom-wrap"><a href="#/support-1">공지사항</a><a href="#/support-3" aria-current="page">언론보도</a><a href="#/support-4">사업 진행소식</a><a href="#/support-5">행사 및 갤러리</a><a href="#/support-6">자료실</a></div></nav>';
const hero=()=>'<header class="newsroom-hero"><div class="newsroom-wrap"><p class="newsroom-eyebrow">NEWSROOM / 언론보도</p><h1>언론에 비친 골드메르</h1><p>골드메르의 도전과 협력, 그 여정을 언론보도로 만나보세요.</p></div></header>';
export function filterPressPosts(posts,{q='',year='',order='asc'}={}){
 const term=q.trim().toLocaleLowerCase();
 return posts.filter(p=>(!year||p.published_date?.slice(0,4)===year)&&(!term||[p.title,p.outlet,p.body].some(s=>String(s||'').toLocaleLowerCase().includes(term)))).sort((a,b)=>{const cmp=String(a.published_date).localeCompare(String(b.published_date))||String(a.id).localeCompare(String(b.id));return order==='asc'?cmp:-cmp;});
}
function card(p){
 const detail='#/board-post-'+encodeURIComponent(p.id);
 return '<article class="newsroom-card">'+(pressImage(p,true)||'<a class="newsroom-noimage" href="'+detail+'" aria-label="'+E(p.title)+'"><span>GOLDMER</span><span>PRESS ROOM</span></a>')+'<div class="newsroom-card-content"><div class="newsroom-meta"><span>'+E(p.outlet||'언론보도')+'</span><time datetime="'+E(p.published_date)+'">'+E(p.published_date?.replaceAll('-','.'))+'</time></div><h2><a href="'+detail+'">'+E(p.title)+'</a></h2><p class="newsroom-summary">'+E(p.body)+'</p><div class="newsroom-card-actions">'+(safe(p.source_url)?'<a class="newsroom-source" href="'+E(p.source_url)+'" target="_blank" rel="noopener noreferrer">기사 원문 보기 <span aria-hidden="true">↗</span><span class="newsroom-sr"> (새 창)</span></a>':'<a class="newsroom-source" href="'+detail+'">보도자료 보기 →</a>')+'</div></div></article>';
}
export async function mountPressBoard(root,{api}){
 const marker=location.hash;
 root.innerHTML='<section class="newsroom">'+hero()+nav()+'<div class="newsroom-wrap newsroom-content"><form class="newsroom-controls" role="search" aria-label="언론보도 검색"><label class="newsroom-search"><span class="newsroom-sr">제목·매체·내용 검색</span><input id="press-query" type="search" placeholder="제목, 매체명으로 검색해 보세요" maxlength="200"><button type="submit">검색</button></label><label><span class="newsroom-sr">연도</span><select id="press-year"><option value="">전체 연도</option></select></label><label><span class="newsroom-sr">정렬</span><select id="press-order"><option value="asc">오래된순</option><option value="desc">최신순</option></select></label></form><div class="newsroom-count"><p id="press-count" role="status" aria-live="polite">기사를 불러오는 중입니다.</p><p id="press-page-count"></p></div><div id="press-results" aria-busy="true"></div><nav id="press-pages" aria-label="언론보도 페이지"></nav><details class="newsroom-videos"><summary>관련 영상 보기</summary><div>'+pressVideos.map(v=>'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+E(v.id)+'">'+E(v.title)+' ↗</a>').join('')+'</div></details></div></section>';
 let posts=[],page=1;
 const count=root.querySelector('#press-count'),results=root.querySelector('#press-results');
 try{
  const first=await api('posts?board_id=news&limit=100&offset=0&order=asc');posts=first.posts;
  while(posts.length<first.total){const batch=await api('posts?board_id=news&limit=100&offset='+posts.length+'&order=asc');if(!batch.posts.length)break;posts.push(...batch.posts);}
  if(location.hash!==marker)return;
  const year=root.querySelector('#press-year');
  year.innerHTML+=[...new Set(posts.map(p=>p.published_date?.slice(0,4)).filter(Boolean))].sort().reverse().map(y=>'<option value="'+E(y)+'">'+E(y)+'년</option>').join('');
  const render=()=>{
   if(location.hash!==marker)return;
   const filtered=filterPressPosts(posts,{q:root.querySelector('#press-query').value,year:year.value,order:root.querySelector('#press-order').value});
   page=Math.min(page,Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)));
   results.innerHTML=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(card).join('')||'<div class="newsroom-empty"><h2>검색 결과가 없습니다.</h2><p>검색어나 연도를 변경해 보세요.</p><button type="button" id="press-reset">전체 기사 보기</button></div>';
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
 }catch(error){if(location.hash!==marker)return;count.textContent='기사를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';results.setAttribute('aria-busy','false');results.innerHTML='<p class="newsroom-empty">'+E(error.message)+'</p>';}
}
export function renderPressDetail(root,a){
 root.innerHTML='<section class="newsroom">'+nav()+'<div class="newsroom-wrap newsroom-detail"><a class="newsroom-back" href="#/support-3">← 언론보도 목록</a><article><div class="newsroom-meta"><span>'+E(a.outlet||'언론보도')+'</span><time datetime="'+E(a.published_date)+'">'+E(a.published_date?.replaceAll('-','.'))+'</time></div><h1>'+E(a.title)+'</h1>'+pressImage(a)+'<div class="newsroom-detail-summary"><h2>기사 요약</h2><p>'+E(a.body)+'</p></div>'+(safe(a.source_url)?'<a class="newsroom-primary" href="'+E(a.source_url)+'" target="_blank" rel="noopener noreferrer">기사 원문 보기 ↗</a>':'')+'<p class="newsroom-detail-note">기사 전문과 사진은 원문에서 확인하실 수 있습니다.</p>'+(a.dateBasis?'<details class="newsroom-record"><summary>보도 기록 안내</summary><p>날짜 기준: '+E(a.dateBasis)+'</p>'+(a.note?'<p>'+E(a.note)+'</p>':'')+'</details>':'')+'</article><a class="newsroom-back" href="#/support-3">목록으로 돌아가기 →</a></div></section>';
 bindPressImages(root);
}
