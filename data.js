// Default initial data for Herb Garden website
const DEFAULT_CMS_DATA = {
  hero: {
    title: "자연을 담은 일상의 작은 치유, 허브 가든",
    subtitle: "초록빛 싱그러운 허브와 함께하는 나만의 DIY 키트와 안전한 약초 안내서",
    bannerImage: "assets/banner_bg.png"
  },
  intro: {
    title: "Herb Garden의 약속",
    description: "우리는 자연에서 온 그대로의 건조 허브와 동·서양의 지혜를 담은 약초 관련 도서를 엄선하여 소개합니다. 일상에서 허브를 안전하게 활용하고 나만의 DIY 키트로 몸과 마음에 작은 쉼표를 찍어보세요."
  },
  video: {
    title: "허브 가이드 영상",
    url: "https://www.youtube.com/embed/5aG6Zf6G7_8" // Sample herbal guide youtube video
  }
};

const DEFAULT_PRODUCTS = [
  {
    id: "diy-01",
    name: "릴랙싱 캐모마일 & 라벤더 입욕제 DIY 키트",
    category: "diy-kit",
    price: 24000,
    rating: 4.8,
    image: "assets/diy_lavender.png",
    description: "지친 하루의 끝, 몸과 마음을 차분히 가라앉혀 줄 나만의 허브 입욕제를 직접 만드는 키트입니다. 유기농 캐모마일와 라벤더 꽃잎, 천연 솔트가 포함되어 있습니다."
  },
  {
    id: "diy-02",
    name: "로즈마리 & 페퍼민트 스머지 스틱 DIY 키트",
    category: "diy-kit",
    price: 18000,
    rating: 4.9,
    image: "assets/diy_smudge.png",
    description: "공기 정화와 머리를 맑게 해주는 집중력 향상 스머지 스틱 만들기 세트입니다. 건조 로즈마리, 페퍼민트 줄기, 천연 면사가 동봉되어 손쉽게 엮을 수 있습니다."
  },
  {
    id: "diy-03",
    name: "유기농 허브 티 블렌딩 DIY 스타터 키트",
    category: "diy-kit",
    price: 32000,
    rating: 4.7,
    image: "assets/diy_tea.png",
    description: "나만의 시그니처 허브 티를 블렌딩할 수 있는 종합 키트입니다. 5종의 고급 허브(루이보스, 캐모마일, 히비스커스, 페퍼민트, 레몬그라스)와 유리 티포트, 블렌딩 차트가 함께 제공됩니다."
  },
  {
    id: "herb-01",
    name: "프랑스산 프리미엄 유기농 라벤더 홀 (50g)",
    category: "dry-herb",
    price: 12000,
    rating: 4.9,
    image: "assets/herb_lavender.png",
    description: "청정 남프랑스 프로방스에서 유기농법으로 재배된 최고급 라벤더 꽃봉오리입니다. 풍부한 향으로 차, 아로마 파우치, 베개 속 등 다용도로 활용하기 좋습니다."
  },
  {
    id: "herb-02",
    name: "이집트산 황실 캐모마일 플라워 (40g)",
    category: "dry-herb",
    price: 11000,
    rating: 4.6,
    image: "assets/herb_chamomile.png",
    description: "가장 풍미가 깊은 이집트 나일강 유역의 황실 등급 캐모마일 꽃잎만을 엄선하여 건조했습니다. 카페인이 없어 늦은 밤 편안한 휴식을 돕는 티로 추천합니다."
  },
  {
    id: "herb-03",
    name: "국산 유기농 무농약 건조 로즈마리 잎 (60g)",
    category: "dry-herb",
    price: 9500,
    rating: 4.8,
    image: "assets/herb_rosemary.png",
    description: "제주도의 맑은 해풍을 맞고 자란 유기농 로즈마리 잎을 저온 건조하여 특유의 솔 향과 맑은 풍미를 그대로 살렸습니다. 요리 토핑 또는 방향제로 훌륭합니다."
  },
  {
    id: "book-01",
    name: "동·서양의 지혜, 일상의 약초 도감",
    category: "herbal-book",
    price: 28000,
    rating: 4.7,
    image: "assets/book_dictionary.png",
    description: "150종의 동서양 대표 허브와 약초들의 효능, 안전한 섭취법, 부작용을 생생한 고화질 사진과 함께 담아낸 현대인을 위한 친절한 약초 백과사전입니다."
  },
  {
    id: "book-02",
    name: "허브 테라피와 홈메이드 DIY 레시피 100",
    category: "herbal-book",
    price: 22000,
    rating: 4.9,
    image: "assets/book_recipe.png",
    description: "화장품, 비누, 입욕제, 상비 아로마 오일 등 일상 속에서 허브를 활용해 만들 수 있는 100가지 유용한 친환경 생활용품 레시피 가이드북입니다."
  },
  {
    id: "book-03",
    name: "본초강목에서 찾은 현대인의 면역 약초학",
    category: "herbal-book",
    price: 25000,
    rating: 4.5,
    image: "assets/book_immune.png",
    description: "한의학 전통 고서인 본초강목의 지혜를 현대 과학의 관점으로 풀어내어 만성 피로와 면역력 강화에 좋은 동양 약초들의 구체적인 달임법과 섭취 주의사항을 설명합니다."
  }
];

const DEFAULT_GUIDES = [
  {
    id: "guide-01",
    title: "초보자를 위한 안전한 허브 복용 가이드 & 부작용 예방",
    category: "안전 가이드",
    readTime: "5분",
    date: "2026-07-10",
    summary: "허브는 천연 성분이지만 체질에 따라 독이 될 수 있습니다. 임산부, 영유아 및 기저 질환자가 특히 주의해야 할 약초와 안전 가이드라인을 소개합니다.",
    content: "천연 허브와 약초는 부작용이 전혀 없다고 오해하기 쉽지만, 특정 성분이 약물 상호작용을 일으키거나 개인 체질에 따라 알레르기 반응을 초래할 수 있습니다.<br/><br/><b>1. 대표적인 주의 허브</b><br/>- <b>감초 (Licorice):</b> 과다 섭취 시 혈압을 상승시키고 체내 칼륨 농도를 낮출 수 있어 고혈압 환자는 각별히 주의해야 합니다.<br/>- <b>페퍼민트 (Peppermint):</b> 위식도 역류 질환(GERD)이 있는 분들은 페퍼민트의 근육 이완 작용으로 인해 역류 증상이 악화될 수 있습니다.<br/>- <b>세인트존스워트 (St. John's Wort):</b> 항우울제, 피임약, 혈압약 등 매우 다양한 의약품의 분해를 촉진시켜 약효를 감소시키므로 복용 중인 약물이 있다면 절대 피해 주시기 바랍니다.<br/><br/><b>2. 임산부 및 수유부의 금기 약초</b><br/>자궁 수축을 유발할 수 있는 로즈마리(농축액), 캐모마일(다량 섭취), 율무, 현삼 등은 피하는 것이 좋으며, 한약재나 허브티를 고르기 전 반드시 전문의와 상담하십시오.<br/><br/><b>3. 안전하게 섭취하는 요령</b><br/>처음 접하는 허브는 연하게 우려내어 소량(하루 1잔 미만)으로 시작해 신체 반응을 살펴보는 것이 현명합니다. 건강한 자연 습관, 안전이 늘 최우선입니다."
  },
  {
    id: "guide-02",
    title: "환절기 비염을 달래주는 신이화(목련 꽃봉오리) 차 블렌딩 레시피",
    category: "DIY 레시피",
    readTime: "3분",
    date: "2026-07-12",
    summary: "동의보감에서 코 막힘과 두통에 명약으로 꼽히는 신이화. 박하와 생강을 곁들여 맛있고 효능을 극대화하는 블렌딩 레시피를 공유합니다.",
    content: "환절기마다 흐르는 콧물과 코막힘으로 고생하고 계신가요? 한방에서 코 질환의 명약으로 꼽히는 '신이화(목련 꽃봉오리)'를 일상 속에서 편안하게 즐길 수 있는 홈 블렌딩 티 레시피를 소개합니다.<br/><br/><b>준비물 (1인 기준)</b><br/>- 신이화 건조 꽃봉오리 2~3개<br/>- 건조 박하잎 (페퍼민트) 1g<br/>- 말린 생강 슬라이스 1쪽 (약 2g)<br/>- 끓는 물 300ml<br/><br/><b>우려내는 법</b><br/>1. 건조 신이화는 겉면에 솜털이 많으므로 미지근한 물에 가볍게 한 번 흔들어 씻어 솜털을 일부 제거해 줍니다.<br/>2. 티포트에 씻어낸 신이화와 생강을 넣고 95℃ 이상의 뜨거운 물을 부어 약 3분간 우려냅니다.<br/>3. 이후 박하잎을 추가하여 2분 더 우려낸 뒤 찻잔에 따라 마십니다. (박하의 휘발성 아로마 성분을 살리기 위해 마지막에 넣어 줍니다)<br/><br/><b>효능과 팁</b><br/>신이화의 따뜻한 성질이 코 주위의 기혈 순환을 돕고, 박하의 멘톨 성분이 코를 시원하게 뚫어줍니다. 생강은 면역력을 높여주어 환절기 감기 예방에도 훌륭한 시너지를 냅니다."
  },
  {
    id: "guide-03",
    title: "불면증 극복을 위한 저녁 시간의 아로마 테라피 3가지 루틴",
    category: "생활 테라피",
    readTime: "4분",
    date: "2026-07-15",
    summary: "잠들기 전 1시간이 수면의 질을 결정합니다. 캐모마일 티, 라벤더 안대, 오렌지 아로마 오일을 활용한 숙면 홈 케어 루틴을 알려드립니다.",
    content: "바쁜 현대 사회에서 질 좋은 수면은 보약과 같습니다. 스트레스와 긴장으로 밤잠을 설치는 분들을 위해, 허브의 천연 진정 작용을 활용해 뇌와 신체를 이완시키는 3단계 취침 전 루틴을 제안합니다.<br/><br/><b>Step 1. 취침 1시간 전: 따뜻한 캐모마일 한 잔</b><br/>캐모마일 속 아피제닌(Apigenin) 성분은 뇌의 가바(GABA) 수용체와 결합하여 불안감을 완화하고 수면을 유도하는 효과가 뛰어납니다. 카페인이 없으므로 부담 없이 천천히 음미해 주세요.<br/><br/><b>Step 2. 취침 30분 전: 라벤더 디퓨징 또는 라벤더 안대</b><br/>라벤더의 리날롤(Linalool) 성분은 신경계를 안정시켜 맥박과 혈압을 낮추어 줍니다. 잠자리에 들기 전 베개 모퉁이에 라벤더 에센셜 오일을 1~2방울 떨어뜨려 두거나, 건조 라벤더 꽃잎이 든 안대를 착용해 눈 주위를 따뜻하게 덮어줍니다.<br/><br/><b>Step 3. 침실 스마트폰 멀리하기와 호흡</b><br/>안정 작용이 있는 허브 향을 호흡으로 들이마시며 4초간 숨을 들이쉬고, 7초간 멈춘 뒤, 8초간 길게 내쉬는 '4-7-8 호흡법'을 5회 반복합니다. 마음의 긴장이 풀리며 자연스럽게 수면 모드로 이행할 수 있습니다."
  }
];

// Export to window if in browser environment to make it accessible
if (typeof window !== "undefined") {
  window.DEFAULT_CMS_DATA = DEFAULT_CMS_DATA;
  window.DEFAULT_PRODUCTS = DEFAULT_PRODUCTS;
  window.DEFAULT_GUIDES = DEFAULT_GUIDES;
}
