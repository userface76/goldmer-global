# 기술 아키텍처 및 전환

대표 goldmer.net. 향후 mall, live, trade, cmt, culture, systems, api, admin.goldmer.net 분리 (미개설 제안). 초기 단일 저장소, React 기반 UI 및 Cloudflare Workers 검토. R2 미디어, D1 CMS, 확장 PostgreSQL/독립 API.

5대 브랜드: GM MALLS(전자상거래), GM CUSTOMS(무역·통관), GM CMT(커뮤니케이션), GM CULTURE(문화·엔터테인먼트), GM SYSTEMS(IT·AI).

국가별 언어·통화·상품·결제·배송 설정을 공통 플랫폼으로 관리. 109개국 및 랑팡 40만 쇼핑몰은 목표/구상. API·거래량·현지 규제 검증 후 규모 확정.

## 전환
기존 PHP 소스·DB·이미지·메일 백업 → 독립 미리보기 → 검수 승인 → DNS 전환 → 롤백 가능 상태 유지. 기존 호스팅 해지 금지. Zoho Mail MX/SPF/DKIM 및 기타 인증 레코드 유지. 실제 DNS·SSL 설정은 별도 확인.

## CMS
1차 배너·페이지·이미지·뉴스·공지·사업소식·협력사·문의관리. 관리자 인증, 역할별 권한, 변경 로그, 승인, 백업. 상품·주문·결제·정산·방송 관리는 후속.
