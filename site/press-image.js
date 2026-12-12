const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>typeof u==='string'&&(/^https:\/\//.test(u)||u.startsWith('/images/press/')||/^\/api\/images\/[a-f0-9-]{36}$/.test(u));
export function pressImage(a,compact=false){
 if(!safe(a.image))return '';
 const url=a.imageSource||a.source_url||a.url||a.image;
 if(!safe(url))return '';
 return '<figure data-press-image style="margin:20px 0;max-width:'+(compact?'480':'800')+'px"><a href="'+E(url)+'" target="_blank" rel="noopener noreferrer"><img src="'+E(a.image)+'" alt="'+E(a.imageAlt||a.title)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="display:block;width:100%;height:auto;max-height:'+(compact?'260':'520')+'px;object-fit:contain;background:#132237;border:1px solid #31445c;border-radius:8px"></a><figcaption style="font-size:12px;line-height:1.6;color:#bdcbdc;margin-top:8px">이미지 출처: <a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(a.imageCredit||a.outlet||'GOLDMER GLOBAL')+' ↗</a></figcaption></figure>';
}
export function bindPressImages(root){
 root.querySelectorAll('[data-press-image] img').forEach(img=>{
  if(img.dataset.bound)return;img.dataset.bound='true';
  const fallback=()=>{const note=document.createElement('span');note.textContent='이미지는 출처 링크에서 확인해 주세요. ↗';img.replaceWith(note);};
  img.addEventListener('error',fallback,{once:true});
  if(img.complete&&!img.naturalWidth)fallback();
 });
}
