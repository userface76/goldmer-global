export const PAGE_SIZE=10;
export function pagination(total,page=1){
 const pages=Math.ceil(total/PAGE_SIZE);if(pages<2)return '';
 const button=(n,label,current=false)=>'<button type="button" data-page="'+n+'"'+(current?' aria-current="page"':'')+' aria-label="'+n+'페이지" style="min-width:42px;min-height:42px;border:1px solid '+(current?'#d9ba75':'#52647c')+';border-radius:6px;background:'+(current?'#d9ba75':'#132237')+';color:'+(current?'#102136':'#edf2fa')+';font-weight:700;cursor:pointer">'+label+'</button>';
 const start=Math.max(1,Math.min(page-2,pages-4)),end=Math.min(pages,start+4);
 return '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:28px 0">'+(page>1?button(page-1,'이전'):'')+(start>1?button(1,'1')+'<span>…</span>':'')+Array.from({length:end-start+1},(_,i)=>button(start+i,String(start+i),start+i===page)).join('')+(end<pages?'<span>…</span>'+button(pages,String(pages)):'')+(page<pages?button(page+1,'다음'):'')+'</div>';
}
