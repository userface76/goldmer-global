import {portalArticles} from './portal-local-data.js?v=20261213-recover1';
import {portalMenus} from './portal-menu.js?v=20261213-recover1';
import {resolvePortalLink} from './portal-routing.js?v=20261213-recover1';
import {pagination,PAGE_SIZE} from './pagination.js?v=20261212-admin1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset=u=>typeof u==='string'&&(/^https:\/\//.test(u)||/^\/(?!\/)/.test(u));
export function localPortalSelection(route){
 if(route==='mall-catalog')return {title:'통합쇼핑몰 전체 자료',items:portalArticles};
 if(route.startsWith('mall-group-')){const g=portalMenus[Number(route.slice(11))];return g?{title:g.label,items:portalArticles.filter(p=>g.boards.includes(p.board)),group:g}:{title:'자료를 찾을 수 없습니다.',items:[]};}
 const board=route.slice('mall-category-'.length);const item=portalMenus.flatMap(g=>g.items).find(t=>t.url==='#/'+route);return {title:item?.label||portalArticles.find(p=>p.board===board)?.boardTitle||'통합쇼핑몰 자료',items:portalArticles.filter(p=>p.board===board),board};
}
export function portalCategoryBar(){return '<div class="gm-portal gp-persistent"><div class="gp-shell"><nav class="gp-nav" aria-label="통합쇼핑몰 카테고리"><a class="gp-home" href="#/shopping-1" aria-label="통합쇼핑몰 홈">⌂</a>'+portalMenus.map(g=>'<details data-mall-menu><summary>'+E(g.label)+'</summary><div class="gp-mega"><div class="gp-mega-title">'+E(g.label)+'<a href="'+E(g.url)+'">전체 보기 →</a></div><div class="gp-mega-links">'+g.items.map(t=>'<a href="'+E(t.url)+'">'+E(t.label)+'</a>').join('')+'</div></div></details>').join('')+'</nav></div></div>';}
function navigation(){return '';}
export function bindPortalCategoryMenus(root){bindPersistentMenus(root);}
function image(a){const u=a.cover||a.images[0];return asset(u)?'<img src="'+E(u)+'" alt="'+E(a.title)+'" loading="lazy" decoding="async">':'<span>GOLDMER<br>ARCHIVE</span>';}
export function mountLocalPortal(root,route){
 if(route.startsWith('mall-post-'))return detail(root,route.slice(10));
 const selected=localPortalSelection(route);
 root.innerHTML='<section class="newsroom mall-local">'+navigation()+'<header class="newsroom-hero"><div class="newsroom-wrap"><p class="newsroom-eyebrow">GLOBAL SHOPPING / 골드메르</p><h1>'+E(selected.title)+'</h1><p>골드메르의 기존 공개 자료를 이 사이트 안에서 확인하실 수 있습니다.</p></div></header>'+'<div class="newsroom-wrap newsroom-content">'+(selected.group?'<nav class="mall-subcategories" aria-label="하위 카테고리">'+selected.group.items.map(t=>'<a href="'+E(t.url)+'">'+E(t.label)+'</a>').join('')+'</nav>':'')+'<form class="newsroom-controls" role="search" aria-label="통합쇼핑몰 자료 검색"><label class="newsroom-search"><span class="newsroom-sr">자료 검색</span><input type="search" placeholder="제목, 분류, 내용 검색" id="mall-query"><button type="submit">검색</button></label></form><div class="newsroom-count"><p id="mall-count" role="status"></p><p>10개씩 보기</p></div><div id="mall-results"></div><nav id="mall-pages" aria-label="자료 페이지"></nav></div></section>';
 let page=1;
 const render=()=>{const q=root.querySelector('#mall-query').value.trim().toLowerCase(),items=selected.items.filter(a=>[a.title,a.boardTitle,a.body].join(' ').toLowerCase().includes(q));root.querySelector('#mall-count').textContent='전체 '+items.length+'건';
 root.querySelector('#mall-results').innerHTML=items.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(a=>'<article class="newsroom-card"><a class="mall-thumbnail" href="#/mall-post-'+E(a.id)+'">'+image(a)+'</a><div class="newsroom-card-content"><div class="newsroom-meta"><span>'+E(a.boardTitle)+'</span><time>'+E(a.date)+'</time></div><h2><a href="#/mall-post-'+E(a.id)+'">'+E(a.title)+'</a></h2><p class="newsroom-summary">'+E(a.body||(a.images.length||a.videos.length?'이미지·영상 자료를 확인해 주세요.':'첨부 원본 확인이 필요한 보관자료입니다.'))+'</p><a class="newsroom-source" href="#/mall-post-'+E(a.id)+'">자료 자세히 보기 →</a></div></article>').join('')||'<div class="newsroom-empty"><h2>'+(q?'검색 결과가 없습니다.':'등록된 자료가 없습니다.')+'</h2><p>'+(q?'검색어를 바꿔 다시 찾아보세요.':'이 카테고리에는 확인된 공개 자료가 없습니다. 새 자료가 등록되면 이곳에 표시됩니다.')+'</p><a href="#/mall-catalog">전체 자료 보기 →</a></div>';
 root.querySelector('#mall-pages').innerHTML=pagination(items.length,page);bindImages(root);};
 root.querySelector('form').onsubmit=e=>{e.preventDefault();page=1;render();};
 root.querySelector('#mall-pages').onclick=e=>{const b=e.target.closest('[data-page]');if(!b)return;page=Number(b.dataset.page);render();root.querySelector('.newsroom-controls').scrollIntoView({block:'start',behavior:'smooth'});};render();bindPersistentMenus(root);
}
function detail(root,id){
 const a=portalArticles.find(p=>p.id===id);if(!a){root.innerHTML='<section class="newsroom"><div class="newsroom-wrap newsroom-content"><h1>자료를 찾을 수 없습니다.</h1><a href="#/mall-catalog">전체 자료 보기 →</a></div></section>';return;}
 root.innerHTML='<section class="newsroom mall-local">'+navigation()+'<div class="newsroom-wrap newsroom-detail"><a class="newsroom-back" href="#/mall-category-'+E(a.board)+'">← '+E(a.boardTitle)+' 목록</a><article><div class="newsroom-meta"><span>'+E(a.boardTitle)+'</span><time>'+E(a.date)+'</time></div><h1>'+E(a.title)+'</h1><p class="newsroom-detail-note">기존 공개 보관자료입니다. 사업계획·일정·가격·제도는 작성 당시 내용이므로 현재 진행 조건을 별도로 확인해 주세요.</p><div class="newsroom-detail-summary"><p>'+E(a.body||(a.images.length||a.videos.length?'아래 이미지·영상 자료를 확인해 주세요.':'첨부파일 중심으로 등록된 보관자료입니다. 원본 첨부파일은 확보 후 제공할 예정입니다.'))+'</p></div><div class="mall-media">'+a.videos.map(v=>'<div class="mall-video"><iframe src="https://www.youtube-nocookie.com/embed/'+E(v)+'" title="'+E(a.title)+' 관련 영상" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>').join('')+a.images.map((u,i)=>'<button class="mall-image-button" type="button" data-mall-image="'+i+'" aria-label="'+E(a.title)+' 이미지 '+(i+1)+' 확대"><img src="'+E(u)+'" alt="'+E(a.title)+' 자료 '+(i+1)+'" loading="lazy" decoding="async"></button>').join('')+'</div>'+
 (a.attachments.length?'<section class="newsroom-downloads"><h2>첨부파일 다운로드</h2>'+a.attachments.filter(f=>asset(f.url)).map(f=>'<a href="'+E(f.url)+'" download="'+E(f.name)+'"><span>'+E(f.name)+'</span><strong>다운로드 ↓</strong></a>').join('')+'</section>':'')+
 (a.pendingAttachments?.length?'<section class="newsroom-downloads mall-pending"><h2>백업에서 확인한 첨부파일</h2><p>원본 파일을 확인했습니다. 저장소 업로드가 완료되면 다운로드할 수 있습니다.</p>'+a.pendingAttachments.map(f=>'<p><strong>'+E(f.name)+'</strong><br><span>'+Math.ceil(f.size/1024/1024)+' MB · 업로드 준비 중</span></p>').join('')+'</section>':'')+
 (a.links.length?'<details class="newsroom-record"><summary>관련 자료 링크</summary>'+a.links.map(u=>{const target=resolvePortalLink(u);return '<p><a href="'+E(target)+'"'+(target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+'>'+E(target.startsWith('#/')?'관련 자료 보기':u)+' →</a></p>';}).join('')+'</details>':'')+
 '</article><a class="newsroom-back" href="#/shopping-1">통합쇼핑몰 홈으로 →</a></div><dialog class="mall-zoom"><div><button type="button" data-mall-close>닫기 ×</button></div><img alt=""><p>이미지 밖을 누르거나 Esc 키를 누르면 닫힙니다.</p></dialog></section>';
 const dialog=root.querySelector('dialog');let trigger;
 root.querySelectorAll('[data-mall-image]').forEach(b=>b.onclick=()=>{trigger=b;const im=dialog.querySelector('img');im.src=a.images[Number(b.dataset.mallImage)];im.alt=b.getAttribute('aria-label');dialog.showModal();});
 dialog.querySelector('[data-mall-close]').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close();};dialog.onclose=()=>trigger?.focus();bindImages(root);bindPersistentMenus(root);
}
function bindImages(root){root.querySelectorAll('.mall-thumbnail img,.mall-image-button img').forEach(img=>{const fallback=()=>{const n=document.createElement('span');n.textContent='이미지를 불러올 수 없습니다.';img.replaceWith(n);};img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();});}

let headerObserver;
function bindPersistentMenus(root){
 const menus=[...root.querySelectorAll('[data-mall-menu]')];menus.forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)menus.forEach(other=>{if(other!==menu)other.open=false;});}));
 root.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>m.open=false);});
 if(!headerObserver&&typeof ResizeObserver!=='undefined'){const header=document.querySelector('#header');if(header){headerObserver=new ResizeObserver(()=>document.documentElement.style.setProperty('--gm-header-height',header.getBoundingClientRect().height+'px'));headerObserver.observe(header);}}
}
