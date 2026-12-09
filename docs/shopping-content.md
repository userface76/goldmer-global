# 쇼핑몰 상품 자료 관리

글로벌 통합 쇼핑몰: #/shopping-1

- 상품 데이터: site/shop-products.js
- 화면 및 검색: site/shopping.js
- 디자인: site/shopping.css
- 상품 이미지: site/images/shop/

기존 보관 사진과 상품명으로 만든 상품 소개 화면입니다. SQL과 외부 쇼핑몰 이동 없이 동작합니다.
가격·재고·옵션·배송·교환·반품·판매 여부는 확인되지 않아 표시하지 않았습니다. 주문·결제는 제공하지 않습니다.
블렌더 모델명 등 상세 사양은 판매 전 확인이 필요합니다. 카테고리는 화면 구성을 위한 편집 분류입니다.

상품을 추가할 때 id, category, brand, name[한국어,영어,중국어], description[한국어,영어,중국어], image를 입력합니다.
category: kitchen / digital / living / wellness
상품 id는 영문·숫자·하이픈으로 입력하고 중복되지 않게 유지합니다. 실제 상품 값은 텍스트이므로 HTML 특수문자를 엔티티로 이스케이프합니다.
상품 문의나 결제용 인증키, 회원정보, 주문 자료, DB 파일은 공개 저장소에 넣지 않습니다.
