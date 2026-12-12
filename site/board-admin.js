import {pagination} from './pagination.js?v=20261212-admin1';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={draft:'임시저장',published:'공개',archived:'보관'};
const managed=['news','notice','updates','events','files','people'];
export async function mountAdmin(root,{api,setToken,fetchFile}){
 let boards=[],selected='news',status='',query='',page=1,current=null,dirty=false,busy=false,generation=0,previews=[];
 const live=()=>location.hash==='#/board-admin'&&!!root.querySelector('#gm-admin');
 const revoke=()=>{previews.forEach(URL.revokeObjectURL);previews=[];};
 const before=e=>{if(dirty){e.preventDefault();e.returnValue='';}};
 const leave=()=>{if(location.hash!=='#/board-admin'){revoke();window.removeEventListener('beforeunload',before);window.removeEventListener('hashchange',leave);}};
 window.addEventListener('beforeunload',before);window.addEventListener('hashchange',leave);
 root.innerHTML='<section class="section gm-admin" id="gm-admin"><div class="wrap"><div class="eyebrow">GOLDMER ADMIN</div><h1>게시판 관리</h1><form id="admin-login"><p>기존 관리자 키로 접속하세요. 새로고침하면 다시 로그인합니다.</p><label>관리자 키 <input type="password" id="admin-key" autocomplete="off" minlength="32" required></label><button>관리자 접속</button></form><p id="admin-message" role="status" aria-live="polite"></p><div id="admin-work" hidden><div class="admin-toolbar"><button id="admin-new">새 글 작성</button><button id="admin-list">목록 보기</button><button id="admin-logout">로그아웃</button></div><div id="admin-tabs" class="admin-tabs"></div><div id="admin-browser"><form id="admin-search" class="admin-toolbar"><label>검색 <input id="admin-query" type="search" placeholder="제목·본문 검색"></label><label>공개 상태 <select id="admin-status"><option value="">전체</option><option value="draft">임시저장</option><option value="published">공개</option><option value="archived">보관</option></select></label><label>게시판 <select id="admin-board"></select></label><button>검색</button></form><p id="admin-count"></p><div id="admin-rows"></div><nav id="admin-pages" aria-label="게시글 페이지"></nav></div><div id="admin-editor"></div></div></div></section>';
 const msg=s=>{if(live())root.querySelector('#admin-message').textContent=s;};
 const proceed=()=>!dirty||confirm('저장하지 않은 내용이 있습니다. 변경 내용을 버리고 이동할까요?');
 function setBusy(value){busy=value;root.querySelectorAll('#admin-editor button,#admin-new,#admin-list,#admin-tabs button,#admin-rows button,#admin-pages button').forEach(b=>b.disabled=value);}
 async function action(fn){if(busy)return;setBusy(true);try{await fn();}catch(e){msg(e.message);}finally{if(live())setBusy(false);}}
 function clearEditor(){current=null;dirty=false;revoke();root.querySelector('#admin-editor').innerHTML='';root.querySelector('#admin-browser').hidden=false;}
 async function counts(){
  const result=await api('admin/overview');if(!live())return;
  root.querySelector('#admin-tabs').innerHTML=managed.map(id=>{const b=boards.find(b=>b.id===id),n=result.counts.filter(c=>c.board_id===id).reduce((sum,c)=>sum+c.total,0);return '<button data-board="'+id+'" class="'+(id===selected?'selected':'')+'">'+E(b?.name||id)+'<strong>'+n+'건</strong></button>';}).join('');
 }
 async function list(){
  const ticket=++generation,params=new URLSearchParams({limit:'10',offset:String((page-1)*10),order:'desc',q:query});if(selected)params.set('board_id',selected);if(status)params.set('status',status);
  const data=await api('admin/posts?'+params);if(!live()||ticket!==generation)return;
  if(page>1&&!data.posts.length){page--;return list();}
  root.querySelector('#admin-count').textContent='전체 '+data.total+'건 · '+page+' / '+Math.max(1,Math.ceil(data.total/10))+'페이지';
  root.querySelector('#admin-rows').innerHTML=data.posts.length?'<div class="admin-table-scroll"><table><thead><tr><th>게시판·분류</th><th>제목</th><th>날짜</th><th>상태</th><th>관리</th></tr></thead><tbody>'+data.posts.map(p=>'<tr><td>'+E(boards.find(b=>b.id===p.board_id)?.name)+'<small>'+E(p.category)+'</small></td><td>'+E(p.title)+'</td><td>'+E(p.published_date)+'</td><td>'+labels[p.status]+'</td><td><button data-edit="'+p.id+'">수정</button></td></tr>').join('')+'</tbody></table></div>':'<p class="admin-empty">등록된 글이 없습니다. 새 글 작성으로 첫 게시물을 등록하세요.</p>';
  root.querySelector('#admin-pages').innerHTML=pagination(data.total,page);
  root.querySelector('#admin-board').value=selected;await counts();
 }
 function formValue(){const data=Object.fromEntries(new FormData(root.querySelector('#post-editor')));if(current?.id)data.version=current.version;return data;}
 async function preview(){
  const p=formValue(),box=root.querySelector('#admin-preview');box.hidden=false;
  box.innerHTML='<h2>화면 미리보기</h2><p>'+E(labels[p.status])+' · '+E(p.published_date)+'</p><h3>'+E(p.title)+'</h3><div id="admin-preview-image"></div><p style="white-space:pre-wrap;line-height:1.9">'+E(p.body)+'</p>'+(p.source_url&&/^https:\/\//.test(p.source_url)?'<p><a href="'+E(p.source_url)+'" target="_blank" rel="noopener noreferrer">기사·자료 원문 보기 ↗</a></p>':'');
  if(p.image&&(/^https:\/\//.test(p.image)||/^\/images\/press\//.test(p.image)||/^\/api\/images\//.test(p.image))){
   let src=p.image;
   if(src.startsWith('/api/images/')){src=URL.createObjectURL(await fetchFile(src));previews.push(src);}
   if(!live())return;
   const img=document.createElement('img');img.src=src;img.alt=p.imageAlt||p.title;img.referrerPolicy='no-referrer';img.style='display:block;max-width:100%;max-height:360px;object-fit:contain';root.querySelector('#admin-preview-image')?.append(img);
  }
 }
 async function editor(id=''){
  const ticket=++generation;revoke();
  const data=id?await api('admin/posts/'+id):null;if(!live()||ticket!==generation)return;
  current=data?data.post:{board_id:selected||'notice',category:boards.find(b=>b.id===selected)?.name||'',title:'',body:'',published_date:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}),status:'draft',source_url:''};dirty=false;
  const p=current;root.querySelector('#admin-browser').hidden=true;
  root.querySelector('#admin-editor').innerHTML='<h2>'+(id?'게시글 수정':'새 글 작성')+'</h2><p>제목·본문·날짜를 작성하고 공개 상태를 선택하세요. 대표이미지와 첨부파일은 글 저장 후 업로드할 수 있습니다.</p><form id="post-editor"><div class="admin-form-grid"><label>게시판 <select name="board_id">'+boards.map(b=>'<option value="'+b.id+'" '+(p.board_id===b.id?'selected':'')+'>'+E(b.name)+'</option>').join('')+'</select></label><label>세부 분류 <input name="category" value="'+E(p.category)+'" maxlength="80"></label><label>작성·보도일 <input name="published_date" type="date" required value="'+E(p.published_date)+'"></label><label>공개 상태 <select name="status">'+Object.entries(labels).map(([key,label])=>'<option value="'+key+'" '+(p.status===key?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div><label>제목 <input name="title" value="'+E(p.title)+'" required maxlength="300"></label><label>본문·요약 <textarea name="body" rows="12" maxlength="100000">'+E(p.body)+'</textarea></label><label>기사·자료 원문 주소 (HTTPS) <input name="source_url" type="url" value="'+E(p.source_url)+'"></label><label>매체·자료 제공자 <input name="outlet" maxlength="300" value="'+E(p.outlet)+'"></label><fieldset><legend>대표이미지</legend><label>이미지 주소 <input name="image" value="'+E(p.image)+'" placeholder="HTTPS 이미지 주소 또는 업로드 후 자동 입력"></label><div class="admin-form-grid"><label>이미지 설명 <input name="imageAlt" maxlength="300" value="'+E(p.imageAlt)+'"></label><label>출처·권리자 <input name="imageCredit" maxlength="300" value="'+E(p.imageCredit)+'"></label></div><label>출처 링크 (HTTPS) <input name="imageSource" type="url" value="'+E(p.imageSource)+'"></label><button id="admin-image-clear" type="button">대표이미지 지정 해제</button></fieldset><div class="admin-toolbar"><button type="submit">게시글 저장</button><button id="admin-preview-button" type="button">화면 미리보기</button>'+(p.status==='published'&&id?'<a target="_blank" rel="noopener" href="#/board-post-'+id+'">공개 페이지 보기 ↗</a>':'')+'</div><p id="admin-dirty">저장된 상태입니다.</p></form><section id="admin-preview" class="admin-preview" hidden></section>'+(id?'<section class="admin-assets"><h2>파일 업로드</h2><p>사진·PDF·엑셀·DOCX, 파일당 최대 10MB. 대표이미지는 JPG·PNG·WEBP를 지원합니다.</p><form id="admin-image-upload"><label>대표이미지 파일 <input type="file" id="admin-image-file" accept=".jpg,.jpeg,.png,.webp" required></label><button>대표이미지 업로드·저장</button></form><form id="admin-file-upload"><label>첨부파일 <input type="file" id="admin-files" accept=".jpg,.jpeg,.png,.webp,.pdf,.xls,.xlsx,.docx" multiple required></label><button>첨부파일 업로드</button></form><div id="admin-files-list">'+(data.files.length?data.files.map(f=>'<p>'+E(f.name)+' · '+Math.ceil(f.size/1024)+'KB '+(f.type.startsWith('image/')?'<button data-set-image="'+f.id+'">대표이미지로 지정</button> ':'')+'<button data-download="'+f.id+'" data-name="'+E(f.name)+'">다운로드</button></p>').join(''):'<p>첨부된 파일이 없습니다.</p>')+'</div></section>':'');
  const form=root.querySelector('#post-editor');form.oninput=()=>{dirty=true;root.querySelector('#admin-dirty').textContent='저장하지 않은 변경 사항이 있습니다.';};
  form.onsubmit=e=>{e.preventDefault();action(async()=>{const next=formValue();const result=await api('admin/posts'+(id?'/'+id:''),{method:id?'PATCH':'POST',body:JSON.stringify(next)});dirty=false;await counts();await editor(result.id);msg(next.status==='published'?'저장·공개했습니다.':'저장했습니다.');});};
  root.querySelector('#admin-image-clear').onclick=()=>{for(const key of ['image','imageAlt','imageCredit','imageSource'])form.elements[key].value='';form.oninput();msg('저장하면 대표이미지 지정이 해제됩니다.');};
  root.querySelector('#admin-preview-button').onclick=()=>action(preview);
  if(id){
   root.querySelector('#admin-image-upload').onsubmit=e=>{e.preventDefault();if(!form.reportValidity())return;const chosen=root.querySelector('#admin-image-file').files[0];if(!chosen||!/[.](jpe?g|png|webp)$/i.test(chosen.name)||chosen.size>10*1024*1024){msg('10MB 이하 JPG·PNG·WEBP 이미지를 선택하세요.');return;}action(async()=>{
    const next=formValue();const saved=await api('admin/posts/'+id,{method:'PATCH',body:JSON.stringify(next)});current.version=saved.version;dirty=false;
    const upload=new FormData();upload.set('post_id',id);upload.set('file',root.querySelector('#admin-image-file').files[0]);const image=await api('admin/upload',{method:'POST',body:upload});if(!image.image_url)throw Error('대표이미지로 사용할 수 없는 파일입니다.');
    next.version=current.version;next.image=image.image_url;next.imageAlt=next.imageAlt||next.title;next.imageCredit=next.imageCredit||'GOLDMER GLOBAL';next.imageSource='';
    const final=await api('admin/posts/'+id,{method:'PATCH',body:JSON.stringify(next)});current.version=final.version;await editor(id);msg('대표이미지와 게시글을 저장했습니다.');
   });};
   root.querySelector('#admin-file-upload').onsubmit=e=>{e.preventDefault();if(dirty){msg('변경 중인 게시글을 먼저 저장한 뒤 첨부파일을 업로드하세요.');return;}action(async()=>{let n=0;try{for(const file of root.querySelector('#admin-files').files){const upload=new FormData();upload.set('post_id',id);upload.set('file',file);await api('admin/upload',{method:'POST',body:upload});n++;}}finally{await editor(id);msg(n+'개 첨부파일을 업로드했습니다.');}});};
   root.querySelector('#admin-files-list').onclick=e=>{const chosen=e.target.closest('[data-set-image]');if(chosen){form.elements.image.value='/api/images/'+chosen.dataset.setImage;form.elements.imageSource.value='';form.elements.imageCredit.value=form.elements.imageCredit.value||'GOLDMER GLOBAL';form.oninput();msg('게시글 저장을 누르면 대표이미지로 반영됩니다.');return;}const b=e.target.closest('[data-download]');if(!b)return;action(async()=>{const blob=await fetchFile('/api/files/'+b.dataset.download),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=b.dataset.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});};
  }
 }
 root.querySelector('#admin-login').onsubmit=async e=>{e.preventDefault();const input=root.querySelector('#admin-key');setToken(input.value);input.value='';try{await api('admin/session');const result=await api('boards');if(!live())return;boards=result.boards;root.querySelector('#admin-board').innerHTML='<option value="">전체 게시판·기존 자료</option>'+boards.map(b=>'<option value="'+b.id+'">'+E(b.name)+'</option>').join('');root.querySelector('#admin-login').hidden=true;root.querySelector('#admin-work').hidden=false;await list();msg('관리자 접속 완료');}catch(e){setToken('');msg(e.message);}};
 root.querySelector('#admin-tabs').onclick=e=>{const b=e.target.closest('[data-board]');if(!b||busy||!proceed())return;clearEditor();selected=b.dataset.board;page=1;action(list);};
 root.querySelector('#admin-search').onsubmit=e=>{e.preventDefault();query=root.querySelector('#admin-query').value;status=root.querySelector('#admin-status').value;selected=root.querySelector('#admin-board').value;page=1;action(list);};
 root.querySelector('#admin-pages').onclick=e=>{const b=e.target.closest('[data-page]');if(!b)return;page=Number(b.dataset.page);action(list);};
 root.querySelector('#admin-rows').onclick=e=>{const b=e.target.closest('[data-edit]');if(b&&proceed())action(()=>editor(b.dataset.edit));};
 root.querySelector('#admin-new').onclick=()=>{if(proceed())action(()=>editor());};
 root.querySelector('#admin-list').onclick=()=>{if(proceed()){clearEditor();action(list);}};
 root.querySelector('#admin-logout').onclick=()=>{if(!proceed())return;dirty=false;setToken('');generation++;revoke();window.removeEventListener('beforeunload',before);window.removeEventListener('hashchange',leave);mountAdmin(root,{api,setToken,fetchFile});};
}
