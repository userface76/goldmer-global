# Cloudflare 시범 배포

기존 도메인은 변경하지 않는다. Cloudflare Workers & Pages → Create → Workers → GitHub 연결 → userface76/goldmer-global / main 선택. 프로젝트 루트는 저장소 루트, 빌드 명령은 비워두고 배포 명령 `npx wrangler deploy` 사용. wrangler.jsonc의 assets.directory는 ./site. workers.dev 임시 URL에서 검수한다. 또는 로컬에서 `npx wrangler login` 후 `npx wrangler deploy` 실행. 실제 Cloudflare 인증 및 프로젝트 연결은 아직 미완료. 기존 DNS, SSL, MX 변경 금지. noindex는 승인 이후 제거.

정적 미리보기이며 CMS, 주문, 결제, 라이브 방송, 국가별 쇼핑몰은 아직 연동되지 않았다. 제공받은 외부 참고 이미지 대신 자체 SVG 그래픽을 사용한다.
