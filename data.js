// FITNESS HUB — Structured Domain Data (Grounded in 38-Turn Specification)
// Note: Sample quotes, partner cards, and simulator outputs are clearly labeled as illustrative examples (예시/시뮬레이션).

// 1단계 관리자 실시간 알림 및 상담 채널 설정
// 아래 값만 채우면 고객 견적·파트너 입점 신청이 대표님 구글시트·이메일·카톡·전화로 바로 연결됩니다.
export const LEAD_DISPATCH_CONFIG = {
  webhookUrl: "",          // Google Apps Script 웹앱 URL (lead-receiver-apps-script.gs 배포 후 붙여넣기)
  kakaoOpenChatUrl: "",    // 카카오톡 오픈채팅 또는 카카오 채널 1:1 채팅 URL (예: https://open.kakao.com/o/xxxx)
  supportPhone: "",        // 상담 대표전화 (예: 010-1234-5678 또는 1588-0000)
  supportHours: "평일 09:00 ~ 18:00 · 점심 12:00 ~ 13:00"
};

export const REGIONS = [
  "서울 · 경기",
  "부산 · 경남",
  "인천",
  "대구 · 경북",
  "대전 · 충청 · 세종",
  "광주 · 전라",
  "강원",
  "제주"
];

export const ADDRESS_DIRECTORY = [
  { road: "서울 강남구 테헤란로 152", jibun: "역삼동 737", building: "강남파이낸스센터 인근", region: "서울 · 경기" },
  { road: "서울 송파구 올림픽로 300", jibun: "신천동 29", building: "잠실역 상권", region: "서울 · 경기" },
  { road: "경기 성남시 분당구 판교역로 166", jibun: "백현동 532", building: "판교 테크노밸리", region: "서울 · 경기" },
  { road: "부산 강서구 가락대로 1397번길 197", jibun: "대저2동", building: "동화스포츠 직영 전시장", region: "부산 · 경남" },
  { road: "부산 해운대구 센텀중앙로 78", jibun: "우동 1475", building: "센텀시티 스튜디오", region: "부산 · 경남" },
  { road: "경남 창원시 성산구 중앙대로 100", jibun: "상남동 74", building: "상남 상업지구", region: "부산 · 경남" },
  { road: "인천 연수구 컨벤시아대로 165", jibun: "송도동 23-4", building: "송도 국제업무지구", region: "인천" },
  { road: "대구 수성구 달구벌대로 2436", jibun: "범어동 177", building: "범어 네거리", region: "대구 · 경북" },
  { road: "대전 유성구 대학로 99", jibun: "궁동 220", building: "유성 온천·봉명 상권", region: "대전 · 충청 · 세종" },
  { road: "세종특별자치시 한누리대로 2130", jibun: "보람동", building: "세종 시청 인근", region: "대전 · 충청 · 세종" },
  { road: "광주 서구 상무중앙로 78", jibun: "치평동 1218", building: "상무지구 중심상가", region: "광주 · 전라" },
  { road: "강원 춘천시 중앙로 1", jibun: "옥천동", building: "춘천 중심 상권", region: "강원" },
  { road: "제주 제주시 노형로 407", jibun: "노형동", building: "노형 오거리", region: "제주" }
];

export const BUDGET_TIERS = [
  "1,000만원 미만",
  "1,000만원 ~ 3,000만원",
  "3,000만원 ~ 5,000만원",
  "5,000만원 ~ 1억원",
  "1억원 이상",
  "잘 모르겠어요 (추천 희망)"
];

// 9 Categories with authored uniform 1.5px-stroke monochrome architectural SVG icons
export const CATEGORIES = [
  {
    id: "new",
    name: "새 기구",
    sub: "상업용 · 홈짐 신품",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v15"/><path d="M4 9h16"/><path d="M8 9v11"/><path d="M16 9v11"/><path d="M2 20h20"/></svg>`
  },
  {
    id: "used",
    name: "중고 · 리퍼",
    sub: "연식 · 부품 검수",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/></svg>`
  },
  {
    id: "freeweight",
    name: "덤벨 · 원판 · 바벨",
    sub: "프리웨이트 · 케틀벨",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3.5 9v6"/><path d="M20.5 9v6"/><path d="M6.5 12h11"/><path d="M2 12h1.5"/><path d="M20.5 12H22"/></svg>`
  },
  {
    id: "small",
    name: "소도구",
    sub: "매트 · 밴드 · MOQ",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="6"/><path d="M9 9.2V7a3 3 0 0 1 6 0v2.2"/><circle cx="12" cy="14" r="2"/></svg>`
  },
  {
    id: "interior",
    name: "인테리어 시공",
    sub: "헬스장 · PT · 필라테스",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 20V7l7-4 7 4v13"/><path d="M9 20v-6h6v6"/><path d="M9 10h6"/></svg>`
  },
  {
    id: "flooring",
    name: "바닥재 · 매트 판매",
    sub: "방진 고무 · 자재 납품",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 12h18"/><path d="M12 3v18"/><path d="M7.5 7.5h0"/><path d="M16.5 16.5h0"/></svg>`
  },
  {
    id: "acc",
    name: "ACC · 부대장비",
    sub: "락카 · 헬스복 · 키오스크",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18"/><path d="M8 8v2"/><path d="M16 8v2"/><path d="M7 16h2"/><path d="M15 16h2"/></svg>`
  },
  {
    id: "lease",
    name: "리스 · 렌탈",
    sub: "48개월 분납 설계",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/><path d="M15.5 15h2"/></svg>`
  },
  {
    id: "relocate",
    name: "이전 · A/S · 매입",
    sub: "폐업 일괄 · 이전 설치",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.6 5.6a1.5 1.5 0 0 0 2.1 2.1l5.6-5.6a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.1-2.1 2.2-2.2Z"/></svg>`
  }
];

// 상단 프리미엄 브랜드 롤링 배너 데이터 (추후 프리미엄 가입 브랜드가 늘어나면 배열에 항목만 추가)
export const HERO_BANNERS = [
  {
    id: "bn-dh",
    tabLabel: "동화스포츠 직영관",
    badge: "프리미엄 공식 브랜드",
    title: "헬스장 창업부터 홈짐 1대까지,\n동화스포츠 직영 정품으로 한 번에",
    desc: "범퍼플레이트·우레탄 덤벨·25T 방진 바닥재까지 중간 유통 없이 직공급합니다.",
    highlights: ["부산 직영 전시장 체험", "관공서·학교 S2B 가능", "바닥재 단독 직배송"],
    img: "assets/hero-studio.jpg",
    imgAlt: "자연광이 드는 현대적인 서울 상업용 트레이닝 스튜디오",
    theme: "dh",
    partnerId: "p-dh",
    brandKey: "dh",
    partnerName: "동화스포츠 직영 공식관",
    primaryLabel: "무료 견적 받아보기",
    primaryAction: "quote",
    secondaryLabel: "전시장 구경 예약",
    secondaryAction: "showroom"
  },
  {
    id: "bn-if",
    tabLabel: "아이언포지 코리아",
    badge: "프리미엄 파트너 광고",
    title: "흔들림 없는 3.0T 헤비듀티 랙,\n내 매장 색상에 맞춰 맞춤 제작",
    desc: "상업용 파워랙과 플레이트 로드 머신을 무료 3D 배치도와 48개월 리스로 준비하세요.",
    highlights: ["무료 3D 도면 설계", "프레임 색상 맞춤 선택", "수도권 쇼룸 시연"],
    img: "assets/equipment-detail.jpg",
    imgAlt: "정밀 가공된 상업용 우레탄 덤벨과 범퍼플레이트",
    theme: "if",
    partnerId: "p-if",
    brandKey: "if",
    partnerName: "아이언포지 코리아",
    primaryLabel: "아이언포지 견적 문의",
    primaryAction: "quote",
    secondaryLabel: "평수 도면 미리보기",
    secondaryAction: "simulator"
  },
  {
    id: "bn-vx",
    tabLabel: "볼텍스 피트니스",
    badge: "프리미엄 파트너 광고",
    title: "필라테스 리포머부터 무인 키오스크까지,\n채광 좋은 스튜디오 풀세팅",
    desc: "상업용 트레드밀·필라테스 기구·출입 시스템을 한 팀이 납품하고 A/S까지 책임집니다.",
    highlights: ["필라테스·유산소 일괄", "강남 전시장 방문 체험", "아파트·기업 납품 전문"],
    img: "assets/interior-showroom.jpg",
    imgAlt: "자연 채광이 들어오는 필라테스 및 프라이빗 PT 쇼룸",
    theme: "vx",
    partnerId: "p-vx",
    brandKey: "vx",
    partnerName: "볼텍스 피트니스",
    primaryLabel: "스튜디오 맞춤 견적",
    primaryAction: "quote",
    secondaryLabel: "강남 전시장 예약",
    secondaryAction: "showroom"
  },
  {
    id: "bn-slot",
    tabLabel: "프리미엄 브랜드 입점",
    badge: "프리미엄 광고 자리 안내",
    title: "우리 브랜드도 피트니스허브 맨 위\n롤링 배너에서 바로 만나보세요",
    desc: "창업 준비생과 관공서 담당자가 가장 먼저 보는 자리! 카테고리별 소수 정예로 모십니다.",
    highlights: ["상단 롤링 배너 노출", "대형 프로젝트 우선 매칭", "계약 수수료 0%"],
    img: "assets/hero-studio.jpg",
    imgAlt: "피트니스허브 프리미엄 파트너 브랜드관 입점 안내",
    theme: "slot",
    partnerId: null,
    brandKey: "slot",
    partnerName: "프리미엄 공식 파트너",
    primaryLabel: "프리미엄 입점 신청",
    primaryAction: "partner-join",
    secondaryLabel: "멤버십 혜택 자세히",
    secondaryAction: "membership"
  }
];

export const PARTNERS = [
  {
    id: "p-dh",
    name: "동화스포츠 직영 공식관",
    tier: "official",
    tierLabel: "공식 파트너",
    monogram: "DH",
    logoMode: "logo",
    logoSvg: `<svg viewBox="0 0 184 32" fill="none" aria-hidden="true"><rect x="1" y="3" width="26" height="26" rx="6" fill="#132A52"/><path d="M8 10h6a5 5 0 0 1 0 10H8V10Z" stroke="#fff" stroke-width="2.1"/><circle cx="22" cy="8" r="2.6" fill="#C84017"/><text x="35" y="16" fill="currentColor" font-size="13.5" font-weight="900" font-family="Paperlogy, sans-serif">DONGHWA</text><text x="35" y="27" fill="#C84017" font-size="8.5" font-weight="700" letter-spacing="1.2" font-family="IBM Plex Mono, monospace">SPORTS OFFICIAL</text></svg>`,
    region: "부산 · 경남",
    nationwide: true,
    address: "부산 강서구 가락대로 1397번길 197",
    categories: ["new", "freeweight", "small", "flooring", "acc", "lease"],
    s2b: true,
    showroom: true,
    showroomInfo: "평일 09:00~18:00 · 토요일 사전 예약제 (부산 강서 직영 전시장)",
    desc: "상업용 웨이트·바디포스 범퍼플레이트·우레탄 덤벨·고밀도 바닥재 자재 직공급. 헬스장·PT샵·크로스핏 풀세팅 및 관공서 S2B 납품 지원.",
    ratings: { price: "4.9", install: "4.9", as: "4.8" },
    bizVerified: true,
    bizYears: "직영 운영 · 사업자 검수 완료",
    asSla: "A/S 24시간 내 접수",
    installMode: "전국 직영 배송·설치",
    docs: ["세금계산서", "S2B 학교장터", "후불 행정결제", "3D 배치 시안"],
    tags: ["공식 정품", "S2B·후불 가능", "전시장 체험", "바닥재 자재 판매"]
  },
  {
    id: "p-if",
    name: "아이언포지 코리아",
    tier: "official",
    tierLabel: "공식 파트너",
    monogram: "IF",
    logoMode: "logo",
    logoSvg: `<svg viewBox="0 0 176 32" fill="none" aria-hidden="true"><rect x="1" y="3" width="26" height="26" rx="6" fill="#15181E"/><path d="M9 9v14M19 9v14M7 16h14" stroke="#fff" stroke-width="2.3" stroke-linecap="square"/><rect x="12" y="13" width="4" height="6" fill="#FF7A4D"/><text x="35" y="16" fill="currentColor" font-size="13.5" font-weight="900" font-family="Paperlogy, sans-serif">IRONFORGE</text><text x="35" y="27" fill="currentColor" opacity="0.65" font-size="8.5" font-weight="700" letter-spacing="1.3" font-family="IBM Plex Mono, monospace">KOREA HEAVY</text></svg>`,
    region: "서울 · 경기",
    nationwide: true,
    address: "경기 성남시 분당구 판교역로 166",
    categories: ["new", "freeweight", "lease"],
    s2b: true,
    showroom: true,
    showroomInfo: "평일 10:00~19:00 · 수도권 쇼룸 직접 시연 가능",
    desc: "헤비듀티 4포스트 파워랙·플레이트 로드 머신 전문 제조. 3D 도면 무료 배치 및 48개월 금융 리스 패키지 연계.",
    ratings: { price: "4.8", install: "4.9", as: "4.9" },
    bizVerified: true,
    bizYears: "제조 전문 · 사업자 검수 완료",
    asSla: "A/S 24시간 내 접수",
    installMode: "직영 설치팀 운영",
    docs: ["세금계산서", "S2B 학교장터", "48개월 리스", "3D 배치도"],
    tags: ["3D 도면 지원", "S2B·후불 가능", "전시장 체험", "프레임 커스텀"]
  },
  {
    id: "p-vx",
    name: "볼텍스 피트니스",
    tier: "official",
    tierLabel: "공식 파트너",
    monogram: "VX",
    logoMode: "logo",
    logoSvg: `<svg viewBox="0 0 172 32" fill="none" aria-hidden="true"><rect x="1" y="3" width="26" height="26" rx="6" fill="#0D7A58"/><path d="M8 10l6 12 6-12" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="10" r="2" fill="#79F0C3"/><text x="35" y="16" fill="currentColor" font-size="13.5" font-weight="900" font-family="Paperlogy, sans-serif">VORTEX</text><text x="35" y="27" fill="#0D7A58" font-size="8.5" font-weight="700" letter-spacing="1.3" font-family="IBM Plex Mono, monospace">FITNESS LAB</text></svg>`,
    region: "서울 · 경기",
    nationwide: true,
    address: "서울 강남구 테헤란로 152",
    categories: ["new", "acc", "lease"],
    s2b: true,
    showroom: true,
    showroomInfo: "매일 10:00~18:00 · 강남 전시장 예약 방문",
    desc: "상업용 AC 트레드밀·스텝밀·필라테스 리포머·무인 출입 키오스크 일괄 공급. 아파트 커뮤니티·기업 사내 헬스장 전담팀 운영.",
    ratings: { price: "4.7", install: "4.8", as: "4.9" },
    bizVerified: true,
    bizYears: "유산소·필라테스 공식 공급",
    asSla: "A/S 48시간 내 방문",
    installMode: "전국 전담 설치팀",
    docs: ["세금계산서", "S2B 학교장터", "후불 행정결제", "키오스크 연동"],
    tags: ["유산소·필라테스", "S2B·후불 가능", "키오스크 연동", "전시장 체험"]
  },
  {
    id: "p-sp",
    name: "스튜디오 아크 인테리어",
    tier: "pro",
    tierLabel: "PRO 파트너",
    monogram: "아크",
    logoMode: "logo",
    logoSvg: `<svg viewBox="0 0 170 32" fill="none" aria-hidden="true"><rect x="1" y="3" width="26" height="26" rx="6" fill="#232732"/><path d="M7 22V14a7 7 0 0 1 14 0v8" stroke="#FF7A4D" stroke-width="2.2"/><line x1="6" y1="22" x2="22" y2="22" stroke="#fff" stroke-width="1.8"/><text x="35" y="16" fill="currentColor" font-size="13" font-weight="900" font-family="Paperlogy, sans-serif">STUDIO ARC</text><text x="35" y="27" fill="currentColor" opacity="0.65" font-size="8.5" font-weight="700" letter-spacing="1" font-family="IBM Plex Mono, monospace">GYM INTERIOR</text></svg>`,
    region: "서울 · 경기",
    nationwide: true,
    address: "서울 송파구 올림픽로 300",
    categories: ["interior"],
    s2b: false,
    showroom: false,
    showroomInfo: "",
    desc: "헬스장·PT샵·필라테스 전문 시공팀. 방음·공조·조명 설계 및 상가 원상복구 대비 모듈형 인테리어 공정 진행.",
    ratings: { price: "4.8", install: "4.9", as: "4.7" },
    bizVerified: true,
    bizYears: "실내건축면허 확인",
    asSla: "하자보수 1년 보증",
    installMode: "현장 전담 시공팀",
    docs: ["세금계산서", "공정별 표준 내역서", "3D 투시도"],
    tags: ["인테리어 시공 전문", "공정표 투명 공개", "방음·조명 설계"]
  },
  {
    id: "p-rf",
    name: "리핏 중고·리퍼 센터",
    tier: "pro",
    tierLabel: "PRO 파트너",
    monogram: "리핏",
    logoMode: "logo",
    logoSvg: `<svg viewBox="0 0 162 32" fill="none" aria-hidden="true"><rect x="1" y="3" width="26" height="26" rx="6" fill="#C84017"/><path d="M9 16a5 5 0 0 1 8.5-3.5M19 16a5 5 0 0 1-8.5 3.5" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><text x="35" y="16" fill="currentColor" font-size="13.5" font-weight="900" font-family="Paperlogy, sans-serif">Re:FIT</text><text x="35" y="27" fill="currentColor" opacity="0.65" font-size="8.5" font-weight="700" letter-spacing="1" font-family="IBM Plex Mono, monospace">CERTIFIED USED</text></svg>`,
    region: "서울 · 경기",
    nationwide: true,
    address: "경기 용인시 기흥구 기흥단지로 42",
    categories: ["used", "relocate"],
    s2b: false,
    showroom: true,
    showroomInfo: "평일 09:30~18:00 · 실물 검수 창고 방문 가능",
    desc: "제조 연식·케이블·베어링 교체 이력을 투명 공개하는 검수 중고 전문. 폐업 센터 일괄 매입 및 당일 철거·이전 설치.",
    ratings: { price: "4.9", install: "4.7", as: "4.8" },
    bizVerified: true,
    bizYears: "검수 창고 운영 · 사업자 확인",
    asSla: "전 기구 6개월 A/S",
    installMode: "철거·이전 전담팀",
    docs: ["세금계산서", "부품 교체 이력서", "폐업 일괄 매입 계약서"],
    tags: ["폐업 일괄 매입", "부품 교체 이력서", "전시장 체험"]
  },
  {
    id: "p-bm",
    name: "부산 매트·바닥재 총판",
    tier: "pro",
    tierLabel: "PRO 파트너",
    region: "부산 · 경남",
    nationwide: true,
    address: "부산 사상구 낙동대로 1120",
    categories: ["flooring", "small"],
    s2b: true,
    showroom: false,
    showroomInfo: "",
    desc: "20T/25T/50T 고밀도 방진 고무매트·인조잔디·데드리프트 플랫폼 자재 도매 판매. 샘플 키트 무료 발송 및 직배송.",
    ratings: { price: "4.9", install: "4.8", as: "4.7" },
    bizVerified: true,
    bizYears: "자재 직수입 · 사업자 확인",
    asSla: "불량 자재 즉시 교환",
    installMode: "전국 화물 직배송",
    docs: ["세금계산서", "S2B 학교장터", "친환경 시험성적서"],
    tags: ["바닥재 자재 판매", "샘플 무료 발송", "S2B·후불 가능"]
  },
  {
    id: "p-ic",
    name: "송도 피트니스 테크",
    tier: "pro",
    tierLabel: "PRO 파트너",
    region: "인천",
    nationwide: false,
    address: "인천 연수구 컨벤시아대로 165",
    categories: ["acc", "new", "relocate"],
    s2b: true,
    showroom: true,
    showroomInfo: "평일 10:00~17:30 · 송도 쇼룸",
    desc: "무인 헬스장 출입 키오스크·전자 락카·인바디·정수기 부대장비 패키지 및 수도권 이전·정기 A/S 전문.",
    ratings: { price: "4.8", install: "4.8", as: "4.9" },
    bizVerified: true,
    bizYears: "수도권 부대장비 전문",
    asSla: "원격·현장 24h 대응",
    installMode: "수도권 직영 설치",
    docs: ["세금계산서", "S2B 학교장터", "정기 점검 계약서"],
    tags: ["무인 키오스크", "전자 락카", "정기 A/S"]
  },
  {
    id: "p-dg",
    name: "영남 바벨·소도구 유통",
    tier: "basic",
    tierLabel: "일반 파트너",
    region: "대구 · 경북",
    nationwide: true,
    address: "대구 수성구 달구벌대로 2436",
    categories: ["freeweight", "small", "acc"],
    s2b: false,
    showroom: false,
    showroomInfo: "",
    desc: "크로스핏·PT샵용 케틀벨, 폼롤러, 라텍스 밴드, 로고 인쇄 헬스복 소량 도매(MOQ 30벌~) 신속 공급.",
    ratings: { price: "4.8", install: "4.7", as: "4.6" },
    bizVerified: true,
    bizYears: "소도구 도매 · 사업자 확인",
    asSla: "초기 불량 7일 교환",
    installMode: "전국 택배·화물 발송",
    docs: ["세금계산서", "거래명세서"],
    tags: ["MOQ 투명 표기", "헬스복 로고 인쇄", "당일 출고"]
  },
  {
    id: "p-dj",
    name: "중부권 상업기구 파트너스",
    tier: "pro",
    tierLabel: "PRO 파트너",
    region: "대전 · 충청 · 세종",
    nationwide: true,
    address: "대전 유성구 대학로 99",
    categories: ["new", "used", "relocate", "lease"],
    s2b: true,
    showroom: true,
    showroomInfo: "평일 09:00~18:00 · 대전 유성 전시장",
    desc: "충청·세종 관공서·대학 체육관·신규 PT샵 전담. 사다리차·엘리베이터 현장 사전 실측 후 추가금 없는 정찰 시공.",
    ratings: { price: "4.7", install: "4.9", as: "4.8" },
    bizVerified: true,
    bizYears: "중부권 납품 · 사업자 확인",
    asSla: "A/S 48시간 내 방문",
    installMode: "사전 실측 후 직영 설치",
    docs: ["세금계산서", "S2B 학교장터", "후불 행정결제"],
    tags: ["사전 실측 정찰", "S2B·후불 가능", "전시장 체험"]
  },
  {
    id: "p-gj",
    name: "호남 필라테스 & 스튜디오",
    tier: "pro",
    tierLabel: "PRO 파트너",
    region: "광주 · 전라",
    nationwide: false,
    address: "광주 서구 상무중앙로 78",
    categories: ["new", "interior", "small"],
    s2b: false,
    showroom: true,
    showroomInfo: "화~토 10:00~18:00 · 광주 상무 쇼룸",
    desc: "캐나다 하드메이플 필라테스 기구 4종 세트 및 여성 전용 스튜디오 맞춤 시공. 원목 톤·가죽 시트 컬러 커스텀 지원.",
    ratings: { price: "4.8", install: "4.9", as: "4.8" },
    bizVerified: true,
    bizYears: "필라테스 전문 · 사업자 확인",
    asSla: "스프링·부품 상시 보유",
    installMode: "호남권 직영 설치",
    docs: ["세금계산서", "원목·가죽 샘플북"],
    tags: ["필라테스 전문", "시트 커스텀", "전시장 체험"]
  },
  {
    id: "p-gw",
    name: "강원 피트니스 이전·케어",
    tier: "basic",
    tierLabel: "일반 파트너",
    region: "강원",
    nationwide: false,
    address: "강원 춘천시 중앙로 1",
    categories: ["relocate", "used"],
    s2b: false,
    showroom: false,
    showroomInfo: "",
    desc: "강원 전 지역 헬스기구 분해·이전 설치, 케이블·벨트 정기 점검 및 소규모 센터 매입 전문.",
    ratings: { price: "4.8", install: "4.8", as: "4.9" },
    bizVerified: true,
    bizYears: "이전·정비 전문 · 사업자 확인",
    asSla: "강원권 당일·익일 출동",
    installMode: "분해·이전 전담팀",
    docs: ["세금계산서", "정기 점검 체크리스트"],
    tags: ["정기 케이블 점검", "이전·철거", "강원 전지역"]
  },
  {
    id: "p-jj",
    name: "제주 짐 솔루션",
    tier: "basic",
    tierLabel: "일반 파트너",
    region: "제주",
    nationwide: false,
    address: "제주 제주시 노형로 407",
    categories: ["new", "flooring", "relocate"],
    s2b: true,
    showroom: false,
    showroomInfo: "",
    desc: "제주 도내 호텔·리조트·PT샵 기구 납품 및 해운 물류·현장 설치 원스톱 대행. 습기 대비 방청 코팅 점검 포함.",
    ratings: { price: "4.7", install: "4.8", as: "4.8" },
    bizVerified: true,
    bizYears: "제주 물류·설치 전문",
    asSla: "제주 도내 상주 A/S",
    installMode: "해운 물류 + 현장 설치",
    docs: ["세금계산서", "S2B 학교장터", "후불 행정결제"],
    tags: ["제주 해운 일괄", "호텔·리조트 납품", "S2B·후불 가능"]
  }
];

export const PRODUCTS = [
  {
    id: "prd-rack",
    cat: "new",
    catLabel: "새 기구",
    name: "상업용 4포스트 풀 파워랙 PR-900",
    brand: "아이언포지 코리아",
    price: 2650000,
    leaseMonthly: 64000,
    shipping: "화물 직배송 · 현장 조립 포함 (수도권 기본 무료)",
    warranty: "프레임 5년 · 소모품 1년",
    specs: {
      "프레임 강재": "75×75mm · 3.0T 스틸",
      "외형 규격": "1,420 × 1,680 × 2,320 mm",
      "허용 하중": "650 kg (상업용 기준)",
      "커스텀 옵션": "무광 차콜·아이보리·다크그린 분체도장"
    }
  },
  {
    id: "prd-bumper",
    cat: "freeweight",
    catLabel: "덤벨 · 원판 · 바벨",
    name: "바디포스 범퍼플레이트 5~25kg 풀세트 + MD-6115 거치대",
    brand: "동화스포츠 직영 공식관",
    price: 1180000,
    leaseMonthly: 29000,
    shipping: "팔레트 화물 배송 · 수량별 묶음 할인",
    warranty: "크랙·허브 이탈 2년 보증",
    specs: {
      "규격": "IWF 표준 450mm · 스테인리스 허브",
      "구성 중량": "5/10/15/20/25kg 각 1조 (총 150kg)",
      "저소음 탄성": "고밀도 버진 러버 (저반발 설계)",
      "거치대": "MD-6115 헤비듀티 이동식 휠 거치대"
    }
  },
  {
    id: "prd-pilates",
    cat: "new",
    catLabel: "새 기구",
    name: "하드메이플 필라테스 리포머·캐딜락 4종 풀세트",
    brand: "볼텍스 피트니스",
    price: 4850000,
    leaseMonthly: 118000,
    shipping: "전문 기사 직배송 및 수평 세팅",
    warranty: "원목 프레임 3년 · 스프링 1년",
    specs: {
      "구성": "콤비 리포머·캐딜락·체어·바렐 4종",
      "목재": "북미산 FAS 등급 하드메이플",
      "가죽 시트": "항균 마이크로화이버 (12컬러 선택)",
      "추가 옵션": "로고 각인 및 시트 맞춤 제작"
    }
  },
  {
    id: "prd-treadmill",
    cat: "new",
    catLabel: "새 기구",
    name: "상업용 무급유 AC 트레드밀 TX-700",
    brand: "볼텍스 피트니스",
    price: 3900000,
    leaseMonthly: 95000,
    shipping: "전문 설치팀 반입 · 1층/엘리베이터 무료",
    warranty: "모터 3년 · 벨트/데크 1년",
    specs: {
      "모터 출력": "AC 4.0HP (피크 7.0HP)",
      "주행 면적": "1,600 × 560 mm (저충격 데크)",
      "속도 / 경사": "0.8~22 km/h · 전동 15단계",
      "커스텀 옵션": "센터 로고 대기화면 탑재"
    }
  },
  {
    id: "prd-kiosk",
    cat: "acc",
    catLabel: "ACC · 부대장비",
    name: "무인 헬스장 출입 키오스크 + 안면인식 게이트 패키지",
    brand: "송도 피트니스 테크",
    price: 2200000,
    leaseMonthly: 54000,
    shipping: "현장 배선 및 회원관리 CRM 초기 연동",
    warranty: "하드웨어 2년 · 원격 유지보수",
    specs: {
      "인증 방식": "안면인식 · QR · 지문 · 모바일 앱",
      "결제 연동": "신용카드 · 삼성페이 · 일일권 자동발권",
      "호환 프로그램": "주요 헬스장 CRM API 연동",
      "커스텀 옵션": "스탠드 / 벽걸이 선택"
    }
  },
  {
    id: "prd-floor",
    cat: "flooring",
    catLabel: "바닥재 · 매트 판매",
    name: "고밀도 25T 방진 고무매트 (500×500mm · 10평 단위 자재)",
    brand: "동화스포츠 직영 공식관",
    price: 1320000,
    leaseMonthly: 0,
    shipping: "전국 화물 직배송 (시공 제외 자재 단독 판매)",
    warranty: "초기 불량 100% 교환",
    specs: {
      "두께 / 밀도": "25T · 1,050 kg/m³ 초고밀도",
      "표면 마감": "EPDM 미세 스펙클 (미끄럼 방지)",
      "용도": "프리웨이트존 · 크로스핏 · 홈짐 방진",
      "자재 특성": "저취 친환경 바인더 · 직결 조립 가능"
    }
  },
  {
    id: "prd-interior",
    cat: "interior",
    catLabel: "인테리어 시공",
    name: "PT샵 · 헬스장 상업 공간 턴키 인테리어 시공 (평당 기준)",
    brand: "스튜디오 아크 인테리어",
    price: 1450000,
    leaseMonthly: 0,
    shipping: "현장 실측 후 공정별 세부 견적서 발급",
    warranty: "하자이행 보증 1년",
    specs: {
      "포함 공정": "목공 · 도장 · 조명 · 거울 · 샤워실 기본",
      "설계 제공": "2D 평면 동선 + 3D 투시도 시안",
      "예상 공기": "30평 기준 3~4주",
      "분리 발주": "바닥재 자재 고객 직구 시 시공만 가능"
    }
  },
  {
    id: "prd-used-smith",
    cat: "used",
    catLabel: "중고 · 리퍼",
    name: "[검수 리퍼] 상업용 카운터밸런스 스미스머신 (2023년식)",
    brand: "리핏 중고·리퍼 센터",
    price: 1750000,
    leaseMonthly: 43000,
    shipping: "분해 운송 및 현장 재조립 포함",
    warranty: "리핏 6개월 무상 A/S",
    specs: {
      "제조 연식": "2023년 05월 (사용 18개월)",
      "교체 부품": "리니어 베어링·와이어 신품 교체 완료",
      "외관 등급": "A급 (프레임 미세 생활스크래치)",
      "검수 자료": "실제 작동 15초 영상 제공"
    }
  },
  {
    id: "prd-small",
    cat: "small",
    catLabel: "소도구",
    name: "PT샵 개업 소도구 올인원 패키지 (케틀벨·밴드·폼롤러·매트)",
    brand: "영남 바벨·소도구 유통",
    price: 890000,
    leaseMonthly: 0,
    shipping: "택배/화물 당일 출고 (MOQ 1세트~)",
    warranty: "초기 불량 즉시 교체",
    specs: {
      "구성": "케틀벨 6종·EVA 폼롤러 10개·NBR 매트 10장",
      "로고 인쇄": "50개 이상 주문 시 실크 인쇄 가능",
      "최소 수량": "패키지 1세트부터 도매가 적용",
      "옵션": "소도구 전용 정리대 추가 가능"
    }
  }
];

export const SAMPLE_QUOTES = [
  {
    id: "sq-20",
    area: "20평 기준",
    type: "필라테스 스튜디오",
    spaceType: "필라테스 · 요가",
    presetCategories: ["new", "small", "interior"],
    budgetTier: "1,000만원 ~ 3,000만원",
    totalLabel: "약 1,980만 원대",
    leaseLabel: "리스 시 월 약 48만 원~",
    vatNote: "부가세(VAT 10%) 별도",
    extraCostNote: "1층·화물EV 기준 · 사다리차 및 계단 양중비 현장 실비 별도",
    items: [
      { name: "하드메이플 콤비 리포머 5대", qty: "5대", price: "1,150만 원" },
      { name: "캐딜락 · 체어 · 바렐 1:1 룸 세트", qty: "1세트", price: "485만 원" },
      { name: "소도구(서클·폼롤러·밴드) + 거울·바닥 마감", qty: "일괄", price: "225만 원" },
      { name: "배송·수평 세팅 및 초기 점검", qty: "1식", price: "120만 원" }
    ]
  },
  {
    id: "sq-25",
    area: "25평 기준",
    type: "1인·소규모 PT샵",
    spaceType: "PT샵 · 개인 스튜디오",
    presetCategories: ["new", "freeweight", "flooring", "acc"],
    budgetTier: "1,000만원 ~ 3,000만원",
    totalLabel: "약 1,850만 원대",
    leaseLabel: "리스 시 월 약 45만 원~",
    vatNote: "부가세(VAT 10%) 별도",
    extraCostNote: "1층·화물EV 기준 · 사다리차 및 계단 양중비 현장 실비 별도",
    items: [
      { name: "멀티 펑셔널 스미스랙 + 듀얼 케이블", qty: "2대", price: "680만 원" },
      { name: "우레탄 덤벨(2~30kg) · 범퍼플레이트 · 바벨", qty: "1세트", price: "390만 원" },
      { name: "상업용 트레드밀 1대 + 스텝밀/사이클 1대", qty: "2대", price: "460만 원" },
      { name: "25T 방진 고무매트 자재 + 락카 16칸", qty: "일괄", price: "320만 원" }
    ]
  },
  {
    id: "sq-50",
    area: "50평 기준",
    type: "동네 핵심 헬스장",
    spaceType: "상업용 헬스장",
    presetCategories: ["new", "freeweight", "flooring", "acc"],
    budgetTier: "3,000만원 ~ 5,000만원",
    totalLabel: "약 3,920만 원대",
    leaseLabel: "리스 시 월 약 95만 원~",
    vatNote: "부가세(VAT 10%) 별도",
    extraCostNote: "1층·화물EV 기준 · 사다리차 및 계단 양중비 현장 실비 별도",
    items: [
      { name: "웨이트 핀·플레이트 로드 머신 핵심 10종", qty: "10대", price: "1,850만 원" },
      { name: "파워랙 2대 · 스미스 1대 · 프리웨이트 풀세트", qty: "1식", price: "980만 원" },
      { name: "상업용 트레드밀 4대 · 싸이클 2대", qty: "6대", price: "790만 원" },
      { name: "무인 출입 키오스크 + 바닥재 자재 일부", qty: "일괄", price: "300만 원" }
    ]
  },
  {
    id: "sq-80",
    area: "80평 기준",
    type: "프리미엄 풀세팅 센터",
    spaceType: "상업용 헬스장",
    presetCategories: ["new", "freeweight", "interior", "flooring", "acc"],
    budgetTier: "5,000만원 ~ 1억원",
    totalLabel: "약 6,580만 원대",
    leaseLabel: "리스 시 월 약 159만 원~",
    vatNote: "부가세(VAT 10%) 별도",
    extraCostNote: "1층·화물EV 기준 · 사다리차 및 계단 양중비 현장 실비 별도",
    items: [
      { name: "프리미엄 웨이트 머신 풀라인업 18종", qty: "18대", price: "3,400만 원" },
      { name: "파워랙 3대 · 리프팅 플랫폼 · 덤벨(2~40kg)", qty: "1식", price: "1,380만 원" },
      { name: "상업용 유산소 10대 (트레드밀·스텝밀·로잉)", qty: "10대", price: "1,280만 원" },
      { name: "키오스크 · 전자락카 60칸 · 3D 배치 시공 연계", qty: "일괄", price: "520만 원" }
    ]
  }
];

export const INITIAL_MARKET_ITEMS = [
  {
    id: "mk-1",
    title: "바디포스 범퍼플레이트 100kg 세트 (5~20kg)",
    price: 420000,
    region: "부산 · 경남",
    filter: ["verified", "under100", "home"],
    sellerType: "인증 업체",
    sellerName: "동화스포츠 리퍼창고",
    manner: "4.9",
    year: "2025년 전시품",
    transport: "1톤 용달 / 방문 직거래",
    taxInvoice: true,
    safePay: true,
    bulkDiscount: true,
    status: "판매중",
    img: "assets/equipment-detail.jpg",
    desc: "부산 강서 전시장 2개월 전시 상품. 허브 및 러버 상태 신품급이며 세금계산서 발행 가능합니다."
  },
  {
    id: "mk-2",
    title: "원룸용 저소음 접이식 로잉머신 (거의 새것)",
    price: 95000,
    region: "서울 · 경기",
    filter: ["under10", "quiet", "personal"],
    sellerType: "개인 중고",
    sellerName: "강남홈짐러",
    manner: "4.8",
    year: "2024년 구매",
    transport: "승용차 직거래 / 택배 가능",
    taxInvoice: false,
    safePay: true,
    bulkDiscount: false,
    status: "판매중",
    img: "assets/hero-studio.jpg",
    desc: "오피스텔에서 소음 매트 깔고 10회 미만 사용했습니다. 마그네틱 방식이라 밤에도 조용합니다."
  },
  {
    id: "mk-3",
    title: "우레탄 아령 2kg~20kg 10조 + 2단 랙 일괄",
    price: 890000,
    region: "서울 · 경기",
    filter: ["verified"],
    sellerType: "인증 업체",
    sellerName: "리핏 중고·리퍼 센터",
    manner: "4.9",
    year: "2023년식 검수",
    transport: "1톤 용달 필요",
    taxInvoice: true,
    safePay: true,
    bulkDiscount: true,
    status: "판매중",
    img: "assets/equipment-detail.jpg",
    desc: "PT샵 기구 교체로 입고된 상업용 우레탄 덤벨 세트. 크롬 널링 손상 없고 세척·검수 완료했습니다."
  },
  {
    id: "mk-4",
    title: "[폐업 일괄] 45평 PT샵 기구 11종 + 바닥재 일괄 정리",
    price: 11500000,
    region: "대구 · 경북",
    filter: ["b2b", "verified"],
    sellerType: "B2B 폐업 일괄",
    sellerName: "수성 피트니스 정리",
    manner: "4.8",
    year: "2022~2023년식",
    transport: "직접 분해 / 이전팀 연계",
    taxInvoice: true,
    safePay: true,
    bulkDiscount: true,
    status: "판매중",
    img: "assets/interior-showroom.jpg",
    desc: "임대 만료로 45평 매장 기구 일괄 양도합니다. 피트니스허브 이전·철거 파트너와 바로 연계 가능합니다."
  },
  {
    id: "mk-5",
    title: "고밀도 25T 방진 고무매트 잔여 24장 (미개봉)",
    price: 88000,
    region: "인천",
    filter: ["under10", "quiet", "personal"],
    sellerType: "개인 중고",
    sellerName: "송도PT관장",
    manner: "4.9",
    year: "2025년 신품",
    transport: "승용차 직거래",
    taxInvoice: false,
    safePay: true,
    bulkDiscount: false,
    status: "예약중",
    img: "assets/hero-studio.jpg",
    desc: "시공 후 남은 새 매트 24장입니다. 홈짐 데드리프트존이나 원룸 층간소음 방지용으로 추천합니다."
  },
  {
    id: "mk-6",
    title: "캐나다 메이플 필라테스 리포머 3대 일괄 (시트 교체)",
    price: 3450000,
    region: "광주 · 전라",
    filter: ["b2b", "verified"],
    sellerType: "인증 업체",
    sellerName: "호남 필라테스 & 스튜디오",
    manner: "4.9",
    year: "2023년식",
    transport: "1톤 용달 필요",
    taxInvoice: true,
    safePay: true,
    bulkDiscount: true,
    status: "판매중",
    img: "assets/interior-showroom.jpg",
    desc: "가죽 시트 및 스프링 신품 교체 완료된 상업용 리포머 3대. 개별 구매도 문의 가능합니다."
  },
  {
    id: "mk-7",
    title: "파워블럭 조절식 덤벨 24kg 1쌍 + 전용 스탠드",
    price: 190000,
    region: "대전 · 충청 · 세종",
    filter: ["quiet", "personal"],
    sellerType: "개인 중고",
    sellerName: "유성운동인",
    manner: "4.7",
    year: "2024년 구매",
    transport: "승용차 직거래",
    taxInvoice: false,
    safePay: true,
    bulkDiscount: false,
    status: "판매중",
    img: "assets/equipment-detail.jpg",
    desc: "홈짐 정리로 내놓습니다. 핀 걸림 부드럽고 스탠드까지 포함해 깔끔합니다."
  },
  {
    id: "mk-8",
    title: "케틀벨 8·12·16kg 3종 + 라텍스 밴드 미사용 세트",
    price: 75000,
    region: "부산 · 경남",
    filter: ["under10", "personal", "quiet"],
    sellerType: "개인 중고",
    sellerName: "해운대트레이너",
    manner: "4.9",
    year: "2025년 구매",
    transport: "택배 가능 / 승용차 직거래",
    taxInvoice: false,
    safePay: true,
    bulkDiscount: false,
    status: "판매중",
    img: "assets/equipment-detail.jpg",
    desc: "네오프렌 코팅 케틀벨이라 바닥 긁힘이 적습니다. 일괄 구매 시 밴드 함께 드립니다."
  }
];

export const MARKET_PRICE_GUIDES = [
  { keyword: "덤벨", range: "kg당 2,500원 ~ 4,800원 (우레탄 상업용 기준)" },
  { keyword: "원판", range: "kg당 2,200원 ~ 4,200원 (범퍼플레이트 기준)" },
  { keyword: "트레드밀", range: "상업용 리퍼 120만 ~ 280만 원대" },
  { keyword: "파워랙", range: "상업용 중고 90만 ~ 190만 원대" },
  { keyword: "리포머", range: "원목 상업용 중고 95만 ~ 160만 원대" },
  { keyword: "로잉", range: "가정용 8만 ~ 25만 / 상업용 컨셉2 90만 ~ 125만 원대" },
  { keyword: "매트", range: "25T 방진매트 장당 3,500원 ~ 6,500원" }
];

export const PARTNER_INCOMING_LEADS = [
  {
    id: "lead-1",
    region: "부산 · 경남",
    cat: "freeweight",
    catLabel: "덤벨 · 원판 · 바벨",
    title: "해운대 35평 PT샵 신규 오픈 — 프리웨이트 및 바닥재 자재 견적",
    budget: "1,000만원 ~ 3,000만원",
    site: "지상 3층 · 화물 엘리베이터 있음 · 3D 배치도 희망",
    timeAgo: "12분 전",
    status: "대기중",
    preset: "pt25"
  },
  {
    id: "lead-2",
    region: "서울 · 경기",
    cat: "new",
    catLabel: "새 기구",
    title: "분당 55평 헬스장 리뉴얼 — 웨이트 10종 + 유산소 4대",
    budget: "3,000만원 ~ 5,000만원",
    site: "지하 1층 · 승강기 있음 · 48개월 리스 검토",
    timeAgo: "27분 전",
    status: "대기중",
    preset: "gym50"
  },
  {
    id: "lead-3",
    region: "부산 · 경남",
    cat: "new",
    catLabel: "새 기구",
    title: "창원 20평 필라테스 스튜디오 — 리포머·캐딜락 4종 풀세트",
    budget: "1,000만원 ~ 3,000만원",
    site: "지상 4층 · S2B/행정서류 불필요 · 시트 아이보리 희망",
    timeAgo: "41분 전",
    status: "대기중",
    preset: "pilates20"
  }
];
