export function resolvePortalLink(url,label=''){
 if(String(url).startsWith('#/'))return url;
 try{const u=new URL(url,'https://goldmer.net/');if(!['goldmer.net','www.goldmer.net'].includes(u.hostname))return u.protocol==='https:'?u.href:'#/mall-catalog';
 const bits=decodeURIComponent(u.pathname).split('/').filter(Boolean),board=bits[0],post=bits[1];
 if((/^(?:PD|DT|GD|CMT|Partners)_[0-9]+$/i.test(board)||['gallery','setup'].includes(board))&&bits.length<=2)return post&&/^[0-9]+$/.test(post)?'#/mall-post-'+board+'-'+post:'#/mall-category-'+board;
 if(bits.join('/')==='page/greeting')return '#/about-2';if(board==='shop')return '#/shopping-5';
 if(label.includes('쇼핑몰'))return '#/shopping-5';if(label.includes('자료실'))return '#/support-6';return '#/mall-catalog';
 }catch{return '#/mall-catalog';}
}
