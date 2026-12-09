# GOLDMER 서버 업데이트 안내

## 현재 구성

- site/: 공개 홈페이지와 쇼핑몰 정적 파일
- site/admin/: 상품 → 공지·FAQ → 배너 순서의 콘텐츠 초안 관리자
- site/shop-products.js: 현재 공개 상품 자료
- site/shopping-support.js: 현재 공개 공지·FAQ 자료
- scripts/build-release.ps1: 서버 이전용 ZIP 생성

관리자 주소는 /admin/입니다. 이 화면은 로그인·서버 저장 기능이 없는 초안 편집기입니다. 초안은 같은 브라우저의 localStorage에만 저장되고 공개 사이트·GitHub·다른 기기로 자동 반영되지 않습니다. 서버 운영용 관리자에 필요한 인증·권한·DB·파일 업로드 API는 별도 연결해야 합니다. 화면에 비밀번호나 비공개 회원·주문 자료를 입력하지 마세요.

## 서버 이전용 ZIP 만들기

Windows PowerShell에서 저장소 루트 기준으로 실행합니다.

    powershell -File scripts/build-release.ps1

관리자에서 내보낸 콘텐츠 JSON을 함께 보관하려면 다음 인자를 추가합니다.

    powershell -File scripts/build-release.ps1 -ContentDraft 'C:\\path\\goldmer-content-draft.json'

ZIP 구성:

- public/: 웹서버의 전용 웹 루트에 올릴 사이트 파일. admin/ 포함.
- content/: 선택적으로 포함한 콘텐츠 초안 JSON. 공개 웹 루트에 올리지 않습니다.
- docs/: 설치·업데이트 안내
- manifest.json: 배포 파일별 SHA-256과 크기

원본 저장소나 기존 서버 파일은 삭제하지 않습니다. 결과는 releases/ 아래 날짜별 새 폴더와 ZIP으로 생성합니다.

## 일반 웹서버에 올릴 때

1. 현재 서버와 DB를 먼저 백업합니다.
2. 기존 goldmer.net PHP 서비스의 adm/, bbs/, data/, shop/ 경로와 겹치지 않도록 새 전용 웹 루트 또는 테스트 서브도메인을 준비합니다.
3. public/ 안의 내용을 새 웹 루트에 업로드합니다. 기존 PHP 관리자 파일 위에 덮어쓰지 않습니다.
4. 메인, 한국관, CMT 명품관, 상품 상세, 공지·FAQ와 /admin/ 초안 편집기를 확인합니다.
5. HTTPS와 캐시 정책을 적용합니다. 해시 경로 #/shopping-1 등은 서버 리라이트가 필요하지 않습니다.
6. 최종 확인 후에만 도메인과 웹 루트를 전환합니다. 기존 메일/DNS 설정은 별도 계획 없이 변경하지 않습니다.

Cloudflare의 _headers 파일은 Apache/Nginx에서는 자동 적용되지 않습니다. 서버 설정에서 HTML·JS·콘텐츠 파일의 캐시 재검증과 /admin/의 noindex, no-store, 보안 헤더를 별도로 적용하세요.

## 콘텐츠를 다시 업데이트할 때

1. /admin/에서 상품, 공지·FAQ, 배너 초안을 편집하고 브라우저에 저장합니다.
2. 백업 내보내기로 JSON을 내려받습니다. 브라우저 데이터 삭제·기기 변경 전 반드시 백업합니다.
3. JSON의 상품가격·노출 여부·이미지 경로·텍스트를 검토합니다.
4. 현재 단계에서는 이 JSON이 공개 사이트에 자동 적용되지 않습니다. 제품·공지·FAQ 파일 반영과 배너 템플릿 반영, 또는 서버 DB 가져오기 작업이 필요합니다.
5. 변경 파일과 이미지로 새 ZIP을 만들고 테스트 서버에서 확인 후 업데이트합니다.

## 실제 운영 관리자 연결 시 필요한 항목

- 서버 측 로그인, 관리자 권한, 세션과 CSRF 방어
- 상품·공지·FAQ·배너 DB와 입력 검증
- 안전한 이미지 업로드와 저장소
- 변경 이력, 백업과 복구
- 관리자 초안 미리보기 → 검토 → 공개 반영 절차

API 키·계정 비밀번호·DB 접속정보·회원정보·주문자료는 GitHub나 이 배포 ZIP에 넣지 않습니다.
