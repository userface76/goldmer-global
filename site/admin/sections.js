
export const adminGroups=[
['콘텐츠 운영',[['products','상품 관리'],['notices','공지사항 관리'],['faqs','FAQ 관리'],['banners','배너 관리']]],
['환경설정',[['settings','기본환경 설정'],['popup','팝업레이어 관리'],['maintenance','시스템 유지관리']]],
['회원관리',[['members','회원 관리'],['mail','회원 메일'],['points','포인트 관리'],['polls','투표 관리']]],
['게시판관리',[['boards','게시판 관리'],['boardgroups','게시판 그룹'],['searches','인기검색어'],['inquiry','1:1 문의 관리'],['pages','내용 관리'],['pinned','상단고정 게시물']]],
['쇼핑몰관리',[['shopsettings','쇼핑몰 환경설정'],['orders','주문 내역'],['categories','상품 분류'],['stock','상품·옵션 재고'],['reviews','상품문의·사용후기'],['coupons','쿠폰·쿠폰존'],['brands','브랜드 관리']]],
['쇼핑몰현황·기타',[['sales','매출·판매순위'],['visits','접속자 통계'],['events','이벤트 관리']]],
['SMS·테마관리',[['sms','SMS 관리'],['theme','테마·로고·메뉴 설정']]]
];
export const extensionNames=Object.fromEntries(adminGroups.flatMap(g=>g[1]));
const labels={
settings:['기본환경','게시판기본','회원가입','메일·SNS·지도'],
shopsettings:['사업자정보','스킨·초기화면','결제설정','배송설정','기타설정','SMS설정'],
theme:['기본정보','로고설정','홈페이지 메뉴','쇼핑몰 메뉴','슬라이더·콘텐츠']};
const schemas={
'기본환경':['홈페이지 제목','관리자 이메일','메일 발송 이름'],
'게시판기본':['페이지당 목록 수','제목 길이','이미지 최대 폭'],
'회원가입':['가입 안내','회원가입 약관','개인정보처리방침'],
'메일·SNS·지도':['고객지원 이메일','SNS 안내','지도 안내'],
'사업자정보':['회사명','대표자명','사업자등록번호','대표전화','사업장 주소','통신판매업 신고번호','고객지원 이메일'],
'스킨·초기화면':['PC 한 줄 상품 수','모바일 한 줄 상품 수','히트상품 제목','추천상품 제목','최신상품 제목','인기상품 제목','할인상품 제목'],
'결제설정':['결제수단 운영 메모','PG 연결 준비사항','포인트 사용 안내'],
'배송설정':['기본 배송비','무료배송 기준금액','배송 안내','교환·반품 안내'],
'기타설정':['장바구니 보관기간','사용후기 운영 안내','신규회원 쿠폰 안내'],
'SMS설정':['SMS 연결 준비사항','주문 접수 안내문','배송 안내문'],
'기본정보':['사이트 소개','고객센터 운영시간'],
'로고설정':['홈페이지 로고 경로','쇼핑몰 로고 경로'],
'홈페이지 메뉴':['상단 메뉴 구성 메모'],
'쇼핑몰 메뉴':['쇼핑몰 메뉴 구성 메모'],
'슬라이더·콘텐츠':['메인 슬라이드 운영 메모']};
const columns={
members:['아이디','이름','권한','상태','가입일'],mail:['제목','발송대상','작성일','상태'],points:['회원아이디','내용','포인트','일시'],polls:['제목','투표수','사용'],
boards:['게시판 ID','제목','그룹','스킨','권한'],boardgroups:['그룹 ID','제목','관리자','출력순서'],searches:['검색어','등록일','검색횟수'],inquiry:['번호','분류','제목','접수일','답변상태'],pages:['ID','제목','공개상태'],pinned:['게시판','글제목','고정기간','상태'],
orders:['주문번호','주문자','상품','금액','결제상태','배송상태'],categories:['분류코드','분류명','순서','사용'],stock:['상품코드','상품명','옵션','재고','품절'],reviews:['상품','문의·후기','작성일','승인상태'],coupons:['쿠폰명','혜택','사용기간','상태'],brands:['브랜드명','순서','사용'],sales:['기간','주문수','매출','취소','합계'],visits:['접속경로','브라우저','OS','기기','접속일'],events:['제목','시작일','종료일','사용'],sms:['수신대상','문구','예약일','전송상태'],popup:['제목','접속기기','시작일','종료일','사용']};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='goldmer-admin-settings-v1';
let tab='',current='';
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
export function extensionPage(key){
current=key;
const tabs=labels[key];
if(tabs&&!tabs.includes(tab))tab=tabs[0];
return '<div class="page-title"><h1>'+extensionNames[key]+'</h1><span class="badge off">서버 미연결</span></div>'+
(tabs?'<div class="admin-tabs">'+tabs.map(t=>'<button data-admin-tab="'+esc(t)+'" aria-pressed="'+(t===tab)+'">'+esc(t)+'</button>').join('')+'</div><section class="panel"><h2>'+esc(tab)+'</h2><div class="info-box">설정 초안을 이 브라우저에 보관합니다. 저장해도 홈페이지·결제·메일·SMS에는 적용되지 않습니다. 비밀번호와 인증키는 입력하지 마세요.</div><form id="settings-form"><div class="form-grid">'+schemas[tab].map(n=>'<label>'+esc(n)+'<textarea name="'+esc(n)+'" rows="2" maxlength="5000">'+esc(read()[key+'|'+tab+'|'+n]||'')+'</textarea></label>').join('')+'</div><div class="form-actions"><button type="button" id="settings-export">설정 백업 내보내기</button><button class="primary">설정 초안 저장</button></div></form></section>':
key==='maintenance'?'<section class="panel"><h2>시스템 유지관리</h2><div class="info-box">서버 연결 후 사용할 관리 항목입니다. 현재 어떤 삭제·업데이트도 실행되지 않습니다.</div><table><thead><tr><th>관리 항목</th><th>상태</th></tr></thead><tbody>'+['세션·캐시·캡차 정리','썸네일 재생성·정리','DB 백업·업그레이드','접속로그 보관·정리','공사 중 안내 설정'].map(n=>'<tr><td>'+n+'</td><td>서버 연결 필요</td></tr>').join('')+'</tbody></table></section>':
'<section class="panel"><div class="info-box">기존 관리자 화면을 기준으로 구성했습니다. 실제 '+extensionNames[key]+' 데이터와 서버 기능은 아직 연결되지 않았습니다.</div><form id="module-search" class="list-tools"><label>검색어 <input name="query" type="search" placeholder="검색어 입력"></label><label>시작일 <input type="date" name="from"></label><label>종료일 <input type="date" name="to"></label><button>검색</button></form><div class="table-wrap"><table><thead><tr>'+(columns[key]||['항목','내용','상태']).map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody><tr><td colspan="8" class="empty" id="module-empty">서버 미연결 · 조회할 데이터를 불러오지 않았습니다.</td></tr></tbody></table></div></section>');
}
export function bindExtension(refresh,notify){
document.querySelectorAll('[data-admin-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.adminTab;refresh()});
const f=document.querySelector('#settings-form');
if(f)f.onsubmit=e=>{e.preventDefault();try{const v=read();for(const [n,value]of new FormData(f))v[current+'|'+tab+'|'+n]=String(value).slice(0,5000);localStorage.setItem(KEY,JSON.stringify(v));notify('설정 초안을 이 브라우저에 저장했습니다. 서버와 홈페이지에는 적용되지 않았습니다.')}catch{notify('브라우저 저장에 실패했습니다.',true)}};
const ex=document.querySelector('#settings-export');if(ex)ex.onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({schemaVersion:1,type:'goldmer-settings-draft',settings:read()},null,2)],{type:'application/json'}));a.href=url;a.download='goldmer-settings-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const sf=document.querySelector('#module-search');if(sf)sf.onsubmit=e=>{e.preventDefault();document.querySelector('#module-empty').textContent='서버 미연결로 검색할 수 없습니다. 운영 데이터 연결이 필요합니다.';};
}
