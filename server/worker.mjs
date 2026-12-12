import portalFiles from './portal-files.json';
import seed from './seed.json';
import publicResources from './public-resources.json';
import peoplePacked from './people-seed.js';
import pressImages from './press-images.json';
import pressSummaries from './press-summaries.json';
const schema=[
`CREATE TABLE IF NOT EXISTS board_migrations(id TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS boards(id TEXT PRIMARY KEY,name TEXT NOT NULL)`,
`CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,board_id TEXT NOT NULL REFERENCES boards(id),category TEXT NOT NULL DEFAULT '',title TEXT NOT NULL,body TEXT NOT NULL DEFAULT '',published_date TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('draft','published','archived')),source_url TEXT NOT NULL DEFAULT '',extra TEXT NOT NULL DEFAULT '{}',version INTEGER NOT NULL DEFAULT 1,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
`CREATE INDEX IF NOT EXISTS posts_listing ON posts(status,board_id,published_date)`,
`CREATE TABLE IF NOT EXISTS attachments(id TEXT PRIMARY KEY,post_id TEXT NOT NULL REFERENCES posts(id),object_key TEXT NOT NULL UNIQUE,name TEXT NOT NULL,type TEXT NOT NULL,size INTEGER NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`];
let ready;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function initialize(db){
 await db.prepare(schema[0]).run();
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('initial-v1').first()){
 const statements=schema.slice(1).map(s=>db.prepare(s));
 for(const b of seed.boards)statements.push(db.prepare('INSERT OR IGNORE INTO boards(id,name) VALUES(?,?)').bind(b.id,b.name));
 for(const p of seed.posts)statements.push(db.prepare('INSERT OR IGNORE INTO posts(id,board_id,category,title,body,published_date,status,source_url,extra) VALUES(?,?,?,?,?,?,?,?,?)').bind(p.id,p.board_id,p.category,p.title,p.body,p.published_date,p.status,p.source_url,JSON.stringify({links:p.links,attachments:p.attachments,cover:p.cover,replies:p.replies,outlet:p.outlet,dateBasis:p.dateBasis,note:p.note})));
 statements.push(db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('initial-v1'));
 await db.batch(statements);
 }
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('press-summaries-v1').first()){
  const statements=pressSummaries.map(p=>db.prepare('UPDATE posts SET body=?,extra=json_patch(extra,?),version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND body=?').bind(p.body,JSON.stringify(p.metadata),p.id,p.oldBody));
  statements.push(db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('press-summaries-v1'));
  await db.batch(statements);
 }
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('press-images-v1').first()){
  const statements=pressImages.map(({id,...metadata})=>db.prepare("UPDATE posts SET extra=json_patch(extra,?),version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND COALESCE(json_extract(extra,'$.image'),'')=''").bind(JSON.stringify(metadata),id));
  statements.push(db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('press-images-v1'));
  await db.batch(statements);
 }
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('managed-boards-v1').first()){
  await db.batch([db.prepare('INSERT INTO boards(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('news','언론보도'),db.prepare('INSERT INTO boards(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('notice','공지사항'),db.prepare('INSERT INTO boards(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('updates','사업소식'),db.prepare('INSERT INTO boards(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('events','행사·갤러리'),db.prepare('INSERT INTO boards(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').bind('files','자료실'),db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('managed-boards-v1')]);
 }
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('people-archive-v1').first()){
  const binary=atob(peoplePacked),compressed=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)compressed[i]=binary.charCodeAt(i);
  const people=JSON.parse(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  const statements=[db.prepare('INSERT OR IGNORE INTO boards(id,name) VALUES(?,?)').bind('people','인물 데이터베이스')];
  for(let i=0;i<people.length;i+=50)statements.push(db.prepare("INSERT OR IGNORE INTO posts(id,board_id,category,title,body,published_date,status,source_url,extra) SELECT json_extract(value,'$.id'),'people',json_extract(value,'$.category'),json_extract(value,'$.title'),json_extract(value,'$.body'),json_extract(value,'$.date'),'published',json_extract(value,'$.source'),json_extract(value,'$.extra') FROM json_each(?)").bind(JSON.stringify(people.slice(i,i+50))));
  statements.push(db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('people-archive-v1'));
  await db.batch(statements);
 }
 if(!await db.prepare('SELECT id FROM board_migrations WHERE id=?').bind('public-resources-20261213-v1').first()){
  const statements=publicResources.map(r=>db.prepare("INSERT OR IGNORE INTO posts(id,board_id,category,title,body,published_date,status,source_url,extra) VALUES(?,'files',?,?,?,'2026-12-13','published','',?)").bind(r.id,r.category,r.title,r.body,JSON.stringify({attachments:[r.file],links:[],outlet:'GOLDMER GLOBAL'})));
  statements.push(db.prepare('INSERT OR IGNORE INTO board_migrations(id) VALUES(?)').bind('public-resources-20261213-v1'));
  await db.batch(statements);
 }
}
async function authorized(request,env){
 if(typeof env.ADMIN_TOKEN!=='string'||env.ADMIN_TOKEN.length<32)return false;
 const token=request.headers.get('Authorization')?.replace(/^Bearer /,'')||'';
 const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
 const [a,b]=await Promise.all([hash(token),hash(env.ADMIN_TOKEN)]);let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
function validUrl(v){try{return !v||(!/\s/.test(v)&&new URL(v).protocol==='https:');}catch{return false;}}
export function validatePost(p){
 if(!p||typeof p!=='object'||!seed.boards.some(b=>b.id===p.board_id)||typeof p.title!=='string'||!p.title.trim()||p.title.length>300||typeof p.body!=='string'||p.body.length>100000||typeof p.category!=='string'||p.category.length>80||!/^\d{4}-\d{2}-\d{2}$/.test(p.published_date)||(Number.isNaN(Date.parse(p.published_date))||new Date(p.published_date).toISOString().slice(0,10)!==p.published_date)||!['draft','published','archived'].includes(p.status)||typeof p.source_url!=='string'||p.source_url.length>2000||!validUrl(p.source_url))throw Error('invalid');
 for(const key of ['image','imageAlt','imageCredit','imageSource','outlet']){
  if(p[key]!==undefined&&(typeof p[key]!=='string'||p[key].length>(['image','imageSource'].includes(key)?2000:300)))throw Error('invalid');
 }
 if(p.image&&!validUrl(p.image)&&!/^\/api\/images\/[a-f0-9-]{36}$/.test(p.image)&&!/^\/images\/press\/[A-Za-z0-9_.-]+$/.test(p.image))throw Error('invalid');
 if(p.imageSource&&!validUrl(p.imageSource))throw Error('invalid');
 return p;
}
function imageMetadata(p){return Object.fromEntries(['image','imageAlt','imageCredit','imageSource','outlet'].filter(k=>p[k]!==undefined).map(k=>[k,p[k]]));}
async function checkImage(db,p,id){
 if(p.image?.startsWith('/api/images/')){
  const f=await db.prepare('SELECT post_id,type FROM attachments WHERE id=?').bind(p.image.slice(12)).first();
  if(!f||f.post_id!==id||!f.type.startsWith('image/'))throw Error('invalid');
 }
}
function post(row){if(!row)return null;const {extra,...rest}=row;return {...rest,...JSON.parse(extra)};}
const types={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(request);
 if(path.startsWith('/api/portal-files/')&&['GET','HEAD'].includes(request.method)){
  const key=path.slice('/api/portal-files/'.length),f=portalFiles.find(f=>f.key===key);if(!f)return json({error:'파일을 찾을 수 없습니다.'},404);
  const object=await env.FILES?.get(f.key);if(!object)return json({error:'파일을 준비 중입니다.'},404);
  const ext=f.key.split('.').pop(),mime={pdf:'application/pdf',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',mp4:'video/mp4',zip:'application/zip'};
  return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':mime[ext]||'application/octet-stream','Content-Length':String(object.size),'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(f.name),'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=3600'}});
 }
 const admin=await authorized(request,env);
 if(path.startsWith('/api/admin/')&&!admin)return json({error:'관리자 인증이 필요합니다.'},401);
 if(!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')!==url.origin)return json({error:'요청 출처가 일치하지 않습니다.'},403);
 if(path==='/api/health'){
  let database=false;try{if(env.DB){ready??=initialize(env.DB).catch(e=>{ready=undefined;throw e});await ready;database=true;}}catch{}
  return json({database,files:!!env.FILES,adminConfigured:typeof env.ADMIN_TOKEN==='string'&&env.ADMIN_TOKEN.length>=32},database?200:503);
 }
 if(!env.DB)return json({error:'D1 연결이 필요합니다.'},503);
 try{
  ready??=initialize(env.DB).catch(e=>{ready=undefined;throw e});await ready;
  if(path==='/api/people/categories'&&request.method==='GET')return json({categories:(await env.DB.prepare("SELECT category,COUNT(*) AS total FROM posts WHERE board_id='people' AND status='published' GROUP BY category ORDER BY category").all()).results});
  if(path==='/api/boards'&&request.method==='GET')return json({boards:(await env.DB.prepare('SELECT * FROM boards').all()).results});
  if(path==='/api/admin/session'&&request.method==='GET')return json({authenticated:true});
  if(path==='/api/admin/overview'&&request.method==='GET')return json({counts:(await env.DB.prepare('SELECT board_id,status,COUNT(*) AS total FROM posts GROUP BY board_id,status').all()).results});
  const adminList=path==='/api/admin/posts';
  if((path==='/api/posts'||adminList)&&request.method==='GET'){
   const where=adminList?['1=1']:["status='published'"],args=[];
   for(const key of ['board_id','category'])if(url.searchParams.get(key)){where.push(key+'=?');args.push(url.searchParams.get(key));}
   if(adminList&&url.searchParams.get('status')){where.push('status=?');args.push(url.searchParams.get('status'));}
   const q=(url.searchParams.get('q')||'').slice(0,200);if(q){where.push('(title LIKE ? OR body LIKE ?)');args.push('%'+q+'%','%'+q+'%');}
   const limit=Math.min(100,Math.max(1,Number(url.searchParams.get('limit'))||50)),offset=Math.max(0,Number(url.searchParams.get('offset'))||0);
   const order=url.searchParams.get('order')==='asc'?'ASC':'DESC';
   const results=await env.DB.prepare('SELECT * FROM posts WHERE '+where.join(' AND ')+' ORDER BY published_date '+order+',id '+order+' LIMIT ? OFFSET ?').bind(...args,limit,offset).all();
   const total=(await env.DB.prepare('SELECT COUNT(*) AS total FROM posts WHERE '+where.join(' AND ')).bind(...args).first()).total;
   return json({posts:results.results.map(post),total});
  }
  if(adminList&&request.method==='POST'){
   if(Number(request.headers.get('Content-Length'))>150000)return json({error:'본문이 너무 큽니다.'},413);
   const p=validatePost(await request.json()),id=crypto.randomUUID();await checkImage(env.DB,p,id);
   await env.DB.prepare('INSERT INTO posts(id,board_id,category,title,body,published_date,status,source_url,extra) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,p.board_id,p.category,p.title.trim(),p.body,p.published_date,p.status,p.source_url,JSON.stringify(imageMetadata(p))).run();return json({id,version:1},201);
  }
  let match=path.match(/^\/api\/(admin\/)?posts\/([A-Za-z0-9_-]+)$/);
  if(match){
   const id=match[2],row=await env.DB.prepare('SELECT * FROM posts WHERE id=?').bind(id).first();
   if(!row||(!match[1]&&row.status!=='published'))return json({error:'글을 찾을 수 없습니다.'},404);
   if(request.method==='GET')return json({post:post(row),files:(await env.DB.prepare('SELECT id,name,type,size FROM attachments WHERE post_id=?').bind(id).all()).results});
   if(!match[1])return json({error:'허용되지 않은 요청입니다.'},405);
   if(request.method==='PATCH'){
    const p=validatePost(await request.json());await checkImage(env.DB,p,id);if(!Number.isInteger(p.version))return json({error:'버전이 필요합니다.'},400);
    const result=await env.DB.prepare('UPDATE posts SET board_id=?,category=?,title=?,body=?,published_date=?,status=?,source_url=?,extra=json_patch(extra,?),version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?').bind(p.board_id,p.category,p.title.trim(),p.body,p.published_date,p.status,p.source_url,JSON.stringify(imageMetadata(p)),id,p.version).run();
    return result.meta.changes?json({id,version:p.version+1}):json({error:'다른 곳에서 수정됐습니다. 다시 불러오세요.'},409);
   }
   if(request.method==='DELETE'){await env.DB.prepare("UPDATE posts SET status='archived',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();return json({archived:true});}
  }
  if(path==='/api/admin/upload'&&request.method==='POST'){
   if(!env.FILES)return json({error:'R2 연결이 필요합니다.'},503);
   if(Number(request.headers.get('Content-Length'))>11*1024*1024)return json({error:'첨부파일은 최대 10MB입니다.'},413);
   const form=await request.formData(),file=form.get('file'),postId=form.get('post_id');
   if(!(file instanceof File)||!file.size||file.size>10*1024*1024||typeof postId!=='string')return json({error:'파일과 게시글을 확인하세요.'},400);
   if(!await env.DB.prepare('SELECT id FROM posts WHERE id=?').bind(postId).first())return json({error:'게시글을 먼저 저장하세요.'},404);
   const ext=file.name.split('.').pop().toLowerCase(),type=types[ext];if(!type)return json({error:'사진·PDF·엑셀·DOCX 파일만 지원합니다.'},400);
   const id=crypto.randomUUID(),key='board/'+postId+'/'+id+'.'+ext,name=file.name.replace(/[\r\n"\\/]/g,'_').slice(0,200);
   await env.FILES.put(key,file.stream(),{httpMetadata:{contentType:type}});
   try{await env.DB.prepare('INSERT INTO attachments(id,post_id,object_key,name,type,size) VALUES(?,?,?,?,?,?)').bind(id,postId,key,name,type,file.size).run();}catch(e){await env.FILES.delete(key);throw e;}
   return json({id,name,url:'/api/files/'+id,image_url:type.startsWith('image/')?'/api/images/'+id:undefined},201);
  }
  match=path.match(/^\/api\/(files|images)\/([A-Za-z0-9-]+)$/);
  if(match&&['GET','HEAD'].includes(request.method)){
   const f=await env.DB.prepare('SELECT a.*,p.status FROM attachments a JOIN posts p ON p.id=a.post_id WHERE a.id=?').bind(match[2]).first();
   if(!f||(f.status!=='published'&&!admin))return json({error:'파일을 찾을 수 없습니다.'},404);
   if(match[1]==='images'&&!f.type.startsWith('image/'))return json({error:'이미지 파일이 아닙니다.'},415);
   const object=await env.FILES?.get(f.object_key);if(!object)return json({error:'파일을 찾을 수 없습니다.'},404);
   return new Response(request.method==='HEAD'?null:object.body,{headers:{'Content-Type':f.type,'Content-Disposition':(match[1]==='images'?'inline':'attachment')+"; filename*=UTF-8''"+encodeURIComponent(f.name),'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}});
  }
  return json({error:'경로를 찾을 수 없습니다.'},404);
 }catch(e){return json({error:e.message==='invalid'?'제목·날짜·분류·내용을 확인하세요.':'요청을 처리하지 못했습니다.'},e.message==='invalid'?400:500);}
}};
