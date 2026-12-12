# 통합쇼핑몰 백업 복구

공개 보관자료 80건. PC 백업에서 고유 사진 263개를 확보해 site/images/portal-archive에 웹용 JPEG로 복구. PC 원본은 변경하지 않음.

공개 게시글 19건의 첨부 34개(고유 30개)를 모두 PC 백업에서 확인. 1MB 미만 고유 11개는 site/downloads/portal-archive로 제공. 고유 19개는 기존 R2 goldmer-board-files에 업로드 필요.

로컬 준비 폴더: work/portal-r2-upload. 실제 원본 바이트를 복사한 파일이다. work/portal-file-manifest.json에 SHA256, 원본 파일명, 게시글 ID 및 경로가 있다. R2 버킷 루트에 준비 파일명 그대로 업로드한다. 새 API 키나 공개 버킷 설정은 필요 없다. /api/portal-files/<key>는 server/portal-files.json의 공개 자료 허용 목록만 제공한다. 업로드 후 site/portal-local-data.js의 pendingAttachments를 attachments로 이동하고 url을 /api/portal-files/<key>로 지정한다. 미업로드 링크는 다운로드로 표시하지 않는다.

#mall-global-nav 카테고리는 쇼핑몰에서 카테고리·본문·인물 등으로 이동해도 유지한다. 메인 홈으로 이동할 때만 쇼핑몰 문맥을 종료한다.

R2 대기 파일:
- 해남도 면세점 종합_2023_A.pdf → 01be0245deb2e1c2b01bbcdd.pdf (19473831 bytes)
- IR_주모아시스템즈_IR_발표자료_최종_20260223_CN.zip → 28ac5f553d8ac90866ef441a.zip (81776831 bytes)
- IR_주모아시스템즈_IR_발표자료_최종_20260223_CN.z01 → a6570fc64cdebf0ee4755ca9.z01 (104857600 bytes)
- IR_주모아시스템즈_IR_발표자료_최종_20260223_CN.z02 → 33adfdb2e015dd54fcc019ca.z02 (104857600 bytes)
- IR_주모아시스템즈_IR_발표자료_최종_20260223_CN.z03 → 63da2930d69da749b2623dd7.z03 (104857600 bytes)
- 온타니.pdf → 7d399c4f097db2648b747452.pdf (17603666 bytes)
- 빅 사이즈.zip → 3bc228f7033bbd047c8126c9.zip (26829673 bytes)
- 미든회사소개서 정본1.pptx → 061b7ba355116542b074d9b7.pptx (25091949 bytes)
- 미든회사소개서 정본1.pdf → 594aba8be7c6592eb64e7878.pdf (4181353 bytes)
- 크리스찬온타니 회사 파일들_230203.zip → 65189286fa1c73c49de39c37.zip (10428532 bytes)
- KakaoTalk_20240809_164828813.mp4 → fd4d5059536ded564758d065.mp4 (14372426 bytes)
- KakaoTalk_20240809_164851178.mp4 → fd9f3a5eac80a8d8d2733c53.mp4 (2497577 bytes)
- KakaoTalk_20240809_164854278.mp4 → bbcdc44d2fc1b8fb0b33e0e2.mp4 (4298499 bytes)
- KakaoTalk_20240809_164858323.mp4 → dd94a1a1fcd5019c7ef143fd.mp4 (4091546 bytes)
- CRAA_01.pdf → e41e2bd82996c78e658c91de.pdf (5240324 bytes)
- 中韩钓鱼会-A 1005_1.pdf → fb84b0d7b094d1d13987c2d0.pdf (5861499 bytes)
- 2023 해남도 면세점 종합.pdf → 52c06b70997a901750275193.pdf (19483689 bytes)
- [KR] GM 랑팡시 보세구.pdf → 4f5498d577fc5dbee0482f8f.pdf (3801068 bytes)
- [CN] GM 랑팡시 보세구.pdf → a20bcc225d77e8d626361713.pdf (3368477 bytes)
