export const divisions=[
  [
    "malls",
    "GM MALLS",
    "GLOBAL COMMERCE",
    [
      "세계를 연결하는 새로운 쇼핑 생태계",
      "Connecting markets through commerce",
      "连接全球市场的购物生态"
    ],
    "hero-2.svg",
    "shopping",
    [
      [
        "글로벌 쇼핑몰",
        "Global marketplaces",
        "全球商城"
      ],
      [
        "라이브 홈쇼핑",
        "Live commerce",
        "直播购物"
      ],
      [
        "B2B·B2C·O2O",
        "B2B, B2C & O2O",
        "B2B、B2C与O2O"
      ],
      [
        "브랜드 입점",
        "Brand enrollment",
        "品牌入驻"
      ],
      [
        "국가별 서비스",
        "Country services",
        "国家服务"
      ],
      [
        "상품 연동",
        "Product integration",
        "商品对接"
      ]
    ]
  ],
  [
    "customs",
    "GM CUSTOMS",
    "TRADE & LOGISTICS",
    [
      "국경을 넘어 연결하는 무역과 물류",
      "Connecting trade across borders",
      "连接跨境贸易与物流"
    ],
    "hero-4.svg",
    "trade",
    [
      [
        "수출입 무역",
        "Import & export",
        "进出口贸易"
      ],
      [
        "국제물류",
        "International logistics",
        "国际物流"
      ],
      [
        "통관 연계",
        "Customs coordination",
        "通关协调"
      ],
      [
        "보세구 사업",
        "Bonded zone projects",
        "保税区项目"
      ],
      [
        "제품 인증 지원",
        "Certification support",
        "产品认证支持"
      ],
      [
        "랑팡 프로젝트",
        "Langfang project",
        "廊坊项目"
      ]
    ]
  ],
  [
    "cmt",
    "GM CMT",
    "GLOBAL COMMUNICATION",
    [
      "기업과 사람을 연결하는 글로벌 네트워크",
      "Connecting businesses and people",
      "连接企业与人才的全球网络"
    ],
    "hero-1.svg",
    "about-7",
    [
      [
        "기업 네트워크",
        "Business networks",
        "企业网络"
      ],
      [
        "글로벌 커뮤니티",
        "Global community",
        "全球社区"
      ],
      [
        "회원관리",
        "Membership",
        "会员管理"
      ],
      [
        "협력사 소통",
        "Partner communication",
        "伙伴沟通"
      ],
      [
        "다국어 소통",
        "Multilingual communication",
        "多语言沟通"
      ],
      [
        "비즈니스 매칭",
        "Business matching",
        "商务对接"
      ]
    ]
  ],
  [
    "culture",
    "GM CULTURE",
    "CULTURE & ENTERTAINMENT",
    [
      "문화와 콘텐츠로 세계를 잇다",
      "Connecting the world through culture",
      "以文化与内容连接世界"
    ],
    "hero-3.svg",
    "culture",
    [
      [
        "공연·행사",
        "Performances & events",
        "演出与活动"
      ],
      [
        "방송 제작",
        "Broadcast production",
        "广播制作"
      ],
      [
        "광고·홍보",
        "Advertising & PR",
        "广告宣传"
      ],
      [
        "쇼호스트",
        "Shopping hosts",
        "购物主播"
      ],
      [
        "인플루언서",
        "Influencers",
        "内容创作者"
      ],
      [
        "디지털 콘텐츠",
        "Digital content",
        "数字内容"
      ]
    ]
  ],
  [
    "systems",
    "GM SYSTEMS",
    "IT & AI TECHNOLOGY",
    [
      "기술로 연결하는 글로벌 비즈니스",
      "Technology connecting global business",
      "以技术连接全球商业"
    ],
    "hero-5.svg",
    "technology",
    [
      [
        "통합 플랫폼",
        "Unified platform",
        "综合平台"
      ],
      [
        "AI 상품관리",
        "AI product management",
        "AI商品管理"
      ],
      [
        "다국어 번역",
        "Multilingual translation",
        "多语言翻译"
      ],
      [
        "데이터 인프라",
        "Data infrastructure",
        "数据基础设施"
      ],
      [
        "API 연동",
        "API integration",
        "API对接"
      ],
      [
        "정보보안",
        "Information security",
        "信息安全"
      ]
    ]
  ]
];
export function divisionPage(id,lang){const tr=a=>a[lang==='ko'?0:lang==='en'?1:2];const card=(d)=>'<a class="tile" href="#/brand-'+d[0]+'"><div class="eyebrow">'+d[2]+'</div><h3>'+d[1]+'</h3><p>'+tr(d[3])+'</p></a>';const d=divisions.find(d=>d[0]===id);if(!d)return '<section class="section"><div class="wrap"><div class="eyebrow">GOLDMER GROUP</div><h1>'+tr(['5대 계열 브랜드','Five group brands','五大集团品牌'])+'</h1><div class="grid">'+divisions.map(card).join('')+'</div></div></section>';return '<div class="division"><section class="hero division-hero"><img class="hero-art" src="./images/'+d[4]+'" alt=""><div class="wrap hero-content"><a href="#/brands">← GOLDMER GROUP</a><div class="eyebrow">'+d[2]+'</div><h1>'+d[1]+'</h1><h2>'+tr(d[3])+'</h2><a class="cta" href="#/partners-8">'+tr(['사업 제휴 안내','Partnership information','商务合作信息'])+' →</a></div></section><div class="division-nav"><div class="wrap">'+divisions.map(x=>'<a href="#/brand-'+x[0]+'" '+(x===d?'aria-current="page"':'')+'>'+x[1]+'</a>').join('')+'</div></div><section class="section"><div class="wrap split"><div><div class="eyebrow">ABOUT '+d[1]+'</div><h2>'+tr(d[3])+'</h2><p>'+tr(['골드메르 글로벌 통합 사업의 전문 브랜드로 다음과 같은 사업 영역을 추진하는 구상입니다.','A specialist brand within the GOLDMER global business vision, with the following proposed service areas.','作为GOLDMER全球业务愿景中的专业品牌，拟推进以下服务领域。'])+'</p><a href="#/'+d[5]+'">'+tr(['관련 사업 메뉴','Related business menu','相关业务菜单'])+' →</a></div><img src="./images/'+d[4]+'" alt=""></div></section><section class="section"><div class="wrap"><div class="eyebrow">OUR CORE SERVICES</div><h2>'+tr(['핵심 사업 영역','Core service areas','核心业务领域'])+'</h2><div class="grid">'+d[6].map((s,i)=>'<div class="tile"><div class="eyebrow">0'+(i+1)+'</div><h3>'+tr(s)+'</h3><p>'+tr(['사업 추진 영역','Proposed business area','拟推进业务'])+'</p></div>').join('')+'</div></div></section><section class="section"><div class="wrap"><div class="eyebrow">GLOBAL SYNERGY</div><h2>'+tr(['골드메르 통합 사업 네트워크','Integrated GOLDMER business network','GOLDMER综合业务网络'])+'</h2><div class="grid">'+divisions.filter(x=>x!==d).map(card).join('')+'</div></div></section><section class="section"><div class="wrap"><h2>'+tr(['함께 새로운 가치를 만들어갑니다.','Create new value together.','携手创造新价值。'])+'</h2><a class="cta" href="#/partners-8">'+tr(['제휴 안내','Partnership information','商务合作信息'])+'</a><p class="notice">'+tr(['개발 시안 · 공식 사업 자료 및 서비스는 승인 후 공개됩니다.','Development preview. Official services and materials are pending approval.','开发预览，正式服务与资料待审核。'])+'</p></div></section></div>'}
