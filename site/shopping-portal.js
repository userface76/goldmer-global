import {portalMenus} from './portal-menu.js?v=20261213-local1';
import {pressRecords} from './press.js?v=20261212-images1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
import {resolvePortalLink} from './portal-routing.js?v=20261213-local1';
export const mainVideos=[{id:'H0BsA_Sbi2w',title:'기존 골드메르 메인 영상'},{id:'Rl7Lc3zYBpg',title:'중국 서화원'},{id:'pXeJIz-2bIY',title:'XTURN · 한중 교류'},{id:'nSis1HwGwgY',title:'기업 업무협약'}];
const link=(url,label,cls='')=>{const target=resolvePortalLink(url,label);return '<a class="'+cls+'" href="'+E(target)+'"'+(target.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'')+'>'+E(label)+(target.startsWith('https:')?' <span aria-hidden="true">↗</span>':'')+'</a>';};
const newsHTML=items=>items.map(p=>'<a href="#/board-post-'+E(p.id.startsWith('press-')?p.id:'press-'+p.id)+'"><time>'+E(p.published_date||p.date)+'</time><span>'+E(p.title)+'</span></a>').join('');
export function portalPage(lang='ko'){
 const first=mainVideos[0];
 return '<div class="gm-portal" lang="ko"><div class="gp-shell"><h1 class="gp-sr-only">글로벌 통합 쇼핑몰</h1><div class="gp-top"><span class="gp-name">GOLDMER <b>통합쇼핑몰</b></span><div><a href="#/shopping-2">상품 보기</a><a href="#/shopping-5">CMT SHOP ↗</a></div></div><nav class="gp-nav" aria-label="기존 골드메르 카테고리"><a class="gp-home" href="#/shopping-1" aria-label="통합쇼핑몰 홈">⌂</a>'+portalMenus.map((g,i)=>'<details data-gp-menu><summary>'+E(g.label)+'</summary><div class="gp-mega"><div class="gp-mega-title">'+E(g.label)+' '+link(g.url,'전체 보기')+'</div><div class="gp-mega-links">'+g.items.map(item=>link(item.url,item.label)).join('')+'</div></div></details>').join('')+'</nav><div class="gp-content"><aside class="gp-sidebar"><nav class="gp-shortcuts" aria-label="주요 바로가기"><a href="#/shopping-5"><span>CMT SHOP</span><strong>글로벌 명품관 →</strong></a><a href="#/shopping-3"><span>CHINA</span><strong>중국 랑팡 쇼핑몰 →</strong></a><a href="#/shopping-4"><span>KOREA</span><strong>한국관 →</strong></a><a href="#/shopping-6"><span>B2B</span><strong>도매몰 →</strong></a></nav><section class="gp-quick"><h2>정보·자료</h2><a href="#/support-1">공지사항 <span>→</span></a><a href="#/support-3">언론보도 <span>→</span></a><a href="#/support-5">행사·갤러리 <span>→</span></a><a href="#/support-6">자료실 <span>→</span></a><a href="#/mall-catalog">기존 자료 보기 <span>→</span></a></section></aside><section class="gp-stage" aria-label="골드메르 영상"><div class="gp-video-frame" data-gp-player><img src="https://i.ytimg.com/vi/'+first.id+'/hqdefault.jpg" alt="" width="1280" height="720"><button type="button" class="gp-play" data-gp-play aria-label="'+E(first.title)+' 재생">▶</button></div><div class="gp-video-bar"><span data-gp-title>'+E(first.title)+'</span><a data-gp-youtube href="https://www.youtube.com/watch?v='+first.id+'" target="_blank" rel="noopener noreferrer">YouTube에서 보기 ↗</a></div><div class="gp-video-options" role="group" aria-label="영상 선택">'+mainVideos.map((v,i)=>'<button type="button" data-gp-video="'+i+'" aria-pressed="'+(i===0)+'"><span class="gp-thumb"><img src="https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg" alt="" width="320" height="180" loading="lazy"><span aria-hidden="true">▶</span></span><span class="gp-video-label">'+E(v.title)+'</span></button>').join('')+'</div><section class="gp-news"><div class="gp-section-title"><h2>언론보도</h2><a href="#/support-3">전체 보기 →</a></div><div data-gp-news>'+newsHTML(pressRecords.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4))+'</div></section></section></div></div></div>';
}
export function bindPortal(root){
 const page=root.querySelector('.gm-portal');if(!page)return;
 const header=document.querySelector('#header');if(header)document.documentElement.style.setProperty('--gm-header-height',header.getBoundingClientRect().height+'px');
 let selected=0;
 const play=(index,autoplay=true)=>{
  selected=index;const v=mainVideos[index],frame=root.querySelector('[data-gp-player]');frame.replaceChildren();
  const iframe=document.createElement('iframe');iframe.title=v.title;iframe.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay='+(autoplay?'1':'0')+'&mute=1&controls=1&playsinline=1&rel=0&loop=1&playlist='+v.id;iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';frame.append(iframe);
  root.querySelector('[data-gp-title]').textContent=v.title;root.querySelector('[data-gp-youtube]').href='https://www.youtube.com/watch?v='+v.id;root.querySelectorAll('[data-gp-video]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.gpVideo)===index)));
 };
 root.querySelector('[data-gp-play]').onclick=()=>play(selected);
 root.querySelectorAll('[data-gp-video]').forEach(button=>button.onclick=()=>play(Number(button.dataset.gpVideo)));
 const menus=[...root.querySelectorAll('[data-gp-menu]')];
 menus.forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)menus.forEach(other=>{if(other!==menu)other.open=false;});}));
 root.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>m.open=false);});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play(0);
 fetch('/api/posts?board_id=news&order=desc&limit=4').then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(page.isConnected&&data.posts?.length)root.querySelector('[data-gp-news]').innerHTML=newsHTML(data.posts);}).catch(()=>{});
}
