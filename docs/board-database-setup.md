# 게시판 DB 운영

D1 goldmer-board-db / DB / a528964e-2359-493a-a24c-9583a75851b5
R2 goldmer-board-files / FILES

기존 정적 자산과 같은 Worker에 server/worker.mjs를 추가했다. /api/*만 Worker가 먼저 처리하며 나머지는 기존 정적 자산을 제공한다.

## 초기화
최초 /api/health 또는 공개 게시판 조회 시 초기 버전 마이그레이션을 적용한다. boards, posts, attachments 및 마이그레이션 표를 생성하고 기존 복원글10건·언론보도24건을 INSERT OR IGNORE로 등록한다. D1 batch 트랜잭션 안에서 버전 마커와 함께 처리한다. 후속 요청과 배포에서 편집 내용을 덮어쓰지 않는다. server/schema.sql은 구조 참고용이며 수동 실행은 필요하지 않다. 기존 JSON 자료는 롤백과 비교를 위해 유지한다.

## 관리자 활성화 (필수)
Cloudflare > Workers & Pages > goldmer-global > Settings > Variables and Secrets > Add > Secret.
이름 ADMIN_TOKEN, 값은 비밀번호 관리자로 생성한 고유한 32자 이상 무작위 문자열. GitHub나 채팅으로 보내지 않는다. 저장·배포한 뒤 /#/board-admin에서 같은 값을 입력한다. 서버 키가 없거나 짧으면 모든 /api/admin/* 요청은 401로 차단된다. 키는 관리자 화면 메모리에만 보관된다. 이 단계는 개인별 계정·SSO가 아닌 단일 관리자 키 방식이다. 여러 운영자별 권한·Access SSO·로그인 이력은 별도 후속 작업이다.

## 공개 화면
/#/shopping-archive: DB 게시판 목록
/#/support-3: DB 언론보도 (오름차순)
/#/board-post-{id}: DB 글 상세
/#/legacy-source-catalog: 기존 80건 원문 색인 유지
/#/board-admin: 관리자 DB 편집·첨부
/admin/: 기존 초안 편집기는 별도 유지하며 DB 관리 링크 추가

## 기능과 제한
6개 게시판, 분류는 텍스트, 제목·본문·보도일·공개 상태·원문 링크 수정. 본문은 일반 텍스트로 출력한다. 버전 번호로 동시 수정 충돌을 거부한다. 삭제는 보관 처리다. 글 저장 후 JPG/PNG/WebP/PDF/XLS/XLSX/DOCX, 최대10MB 파일을 R2로 업로드한다. 다운로드는 attachment로 제공하며 비공개 글 첨부는 공개 경로에서 접근할 수 없다. R2 공개 접근은 켜지 않는다. 기존 복원 썸네일7장과 XLS는 기존 정적 자산 연결을 유지한다. 기존 자료의 R2 일괄 이전, 게시판 추가 UI, 페이지별 관리자 계정, 첨부 삭제 UI는 포함하지 않는다. 홈페이지 뉴스 요약과 기존 정적 상세 URL은 보존하며 DB 목록에서 새 상세 경로로 연결한다.

## 검증
node --test tests/board.test.mjs 또는 node tests/board.test.mjs. Node 내장 SQLite 기반으로 구조·34건 초기화·재초기화 보존·인증·초안 및 첨부 접근·공개·보관·교차출처 요청·수정 충돌을 검증한다. 업로드와 D1 실환경 쓰기는 관리자 시크릿 설정 후 확인해야 한다.
