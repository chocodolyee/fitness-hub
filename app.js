import {
  REGIONS,
  ADDRESS_DIRECTORY,
  BUDGET_TIERS,
  CATEGORIES,
  OFFICIAL_PARTNERS,
  PARTNERS,
  PRODUCTS,
  SAMPLE_QUOTES,
  INITIAL_MARKET_ITEMS,
  MARKET_PRICE_GUIDES,
  PARTNER_INCOMING_LEADS
} from "./data.js";

// ==========================================================================
// SAFE STORAGE & STATE
// ==========================================================================
const safeStorage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore quota/private-mode errors */
    }
  }
};

const state = {
  region: "서울 · 경기",
  addressLabel: "서울 · 경기 (비회원 기본 권역)",
  mode: "quote", // 'quote' | 'market'
  activeCategory: "all",
  partnerFilter: "all",
  marketFilter: "all",
  searchQuery: "",
  simMode: "area", // 'area' | 'budget'
  simSpace: "gym", // 'gym' | 'pt' | 'pilates' | 'home'
  simArea: 50,
  simBudget: 3500,
  partners: [...PARTNERS],
  marketItems: [...INITIAL_MARKET_ITEMS],
  mySalesIds: ["mk-1", "mk-2"],
  wishlist: new Set(["prd-bumper", "mk-1"]),
  compareIds: [],
  user: null, // { role: 'customer'|'partner', name, region }
  leads: PARTNER_INCOMING_LEADS.map((l) => ({ ...l })),
  partnerMyCatOnly: false,
  inboxQuotes: [
    {
      id: "qt-init-1",
      createdAt: "예시 견적 · 15분 전 도착",
      summary: "서울 · 경기 · 50평 헬스장 · 3,000만원 ~ 5,000만원",
      responses: [
        {
          partner: "동화스포츠 직영 공식관",
          tier: "공식 파트너",
          price: "3,840만 원",
          lease: "월 93만 원 (48개월)",
          leadTime: "계약 후 10일 이내 직배송·설치",
          warranty: "프레임 5년 · 소모품 1년 · S2B 가능",
          note: "바디포스 범퍼플레이트·25T 방진매트 일괄 할인 및 3D 배치도 무료 제공",
          revealed: false,
          safePhone: "0507-1384-2201"
        },
        {
          partner: "아이언포지 코리아",
          tier: "공식 파트너",
          price: "4,080만 원",
          lease: "월 99만 원 (48개월)",
          leadTime: "계약 후 14일 (프레임 컬러 커스텀 포함)",
          warranty: "프레임 5년 · 정기 점검 1회 무료",
          note: "헤비듀티 4포스트 파워랙 2대 + 플레이트 로드 8종 패키지 제안",
          revealed: false,
          safePhone: "0507-1492-8810"
        },
        {
          partner: "리핏 중고·리퍼 센터",
          tier: "PRO 파트너",
          price: "2,690만 원",
          lease: "월 65만 원 (48개월)",
          leadTime: "계약 후 5일 이내 즉시 출고",
          warranty: "전 기구 6개월 무상 A/S",
          note: "2023~2024년식 A급 리퍼 혼합 구성으로 초기 창업 자금 약 30% 절감",
          revealed: false,
          safePhone: "0507-1204-5532"
        }
      ]
    }
  ],
  quoteStep: 1,
  activeSampleId: null,
  heroCadPreset: "default"
};

const fmtWon = (n) => `${Number(n || 0).toLocaleString("ko-KR")}원`;
const fmtMan = (man) => (man >= 10000 ? `${(man / 10000).toFixed(1)}억 원` : `${Math.round(man).toLocaleString("ko-KR")}만 원`);

// ==========================================================================
// TOAST HELPER
// ==========================================================================
function showToast(msg) {
  const host = document.getElementById("toastHost");
  if (!host) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    el.style.transition = "opacity 200ms ease, transform 200ms ease";
    setTimeout(() => el.remove(), 220);
  }, 2800);
}

// ==========================================================================
// MODAL & DRAWER MANAGEMENT
// ==========================================================================
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => m.classList.remove("is-open"));
  closeDrawer();
  document.body.style.overflow = "";
}

function openDrawer(title, html) {
  const bd = document.getElementById("rightDrawer");
  document.getElementById("drawerTitle").textContent = title;
  document.getElementById("drawerBody").innerHTML = html;
  bd.classList.add("is-open");
  bd.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  const bd = document.getElementById("rightDrawer");
  if (!bd) return;
  bd.classList.remove("is-open");
  bd.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal-backdrop.is-open")) {
    document.body.style.overflow = "";
  }
}

// ==========================================================================
// HERO ARCHITECTURAL CAD BLUEPRINT CANVAS (Calm, non-chaotic motion)
// ==========================================================================
function initHeroCadCanvas() {
  const canvas = document.getElementById("heroCadCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let progress = reduced ? 1 : 0;
  let targetX = 0.56;
  let targetY = 0.46;
  let curX = 0.56;
  let curY = 0.46;
  let animId = null;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    const p = Math.min(1, progress);
    const pad = 20;

    // 1. Subtle architectural registration corners
    ctx.strokeStyle = "rgba(248, 250, 252, 0.52)";
    ctx.lineWidth = 1;
    const tick = 14 * p;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(pad, pad + tick);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + tick, pad);
    // Top-right
    ctx.moveTo(w - pad - tick, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + tick);
    ctx.stroke();

    // 2. Precision calibration crosshair aligned to equipment center
    const cx = w * curX;
    const cy = h * curY;
    ctx.strokeStyle = "rgba(248, 250, 252, 0.28)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad, cy);
    ctx.lineTo(pad + (w - pad * 2) * p, cy);
    ctx.moveTo(cx, pad);
    ctx.lineTo(cx, pad + (h - pad * 3.8) * p);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Single calibrated vermilion reticle node
    if (p > 0.35) {
      const rp = Math.min(1, (p - 0.35) / 0.65);
      ctx.beginPath();
      ctx.arc(cx, cy, 16 * rp, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(224, 98, 52, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(224, 98, 52, 0.98)";
      ctx.fill();

      // Dimension callout leader line
      const lx = Math.min(w - 132, cx + 24);
      const ly = Math.max(38, cy - 26);
      ctx.beginPath();
      ctx.moveTo(cx + 12, cy - 11);
      ctx.lineTo(lx, ly);
      ctx.lineTo(lx + 96 * rp, ly);
      ctx.strokeStyle = "rgba(248, 250, 252, 0.68)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = '600 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
      const label = state.mode === "market" ? "VERIFIED TRADE" : "75×75 · 3.0T STEEL";
      ctx.fillText(label, lx + 2, ly - 5);
    }
  }

  function step() {
    let dirty = false;
    if (progress < 1) {
      progress = Math.min(1, progress + 0.032);
      dirty = true;
    }
    const dx = targetX - curX;
    const dy = targetY - curY;
    if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
      curX += dx * 0.12;
      curY += dy * 0.12;
      dirty = true;
    }
    draw();
    if (dirty && !reduced) {
      animId = requestAnimationFrame(step);
    } else {
      animId = null;
    }
  }

  window.fhRecalibrateHero = (x, y, modeLabel, titleText, coordsText) => {
    targetX = x;
    targetY = y;
    const ml = document.getElementById("heroStageMode");
    const tt = document.getElementById("heroStageTitle");
    const cc = document.getElementById("heroStageCoords");
    if (ml && modeLabel) ml.textContent = modeLabel;
    if (tt && titleText) tt.textContent = titleText;
    if (cc && coordsText) cc.textContent = coordsText;
    if (reduced) {
      curX = targetX;
      curY = targetY;
      draw();
    } else if (!animId) {
      animId = requestAnimationFrame(step);
    }
  };

  window.addEventListener("resize", resize);
  resize();
  if (!reduced) animId = requestAnimationFrame(step);
}

// ==========================================================================
// RENDER CATEGORIES (9 Monochrome Architectural Tiles)
// ==========================================================================
function renderCategories() {
  const grid = document.getElementById("categoryGrid");
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map((c, idx) => {
    const active = state.activeCategory === c.id ? "is-active" : "";
    return `
      <button type="button" class="cat-tile ${active}" data-cat-id="${c.id}" data-cat-idx="${idx}">
        <span class="cat-tile__icon" aria-hidden="true">${c.svg}</span>
        <div>
          <div class="cat-tile__label">${c.name}</div>
          <div class="cat-tile__sub">${c.sub}</div>
        </div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".cat-tile").forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      const idx = Number(btn.dataset.catIdx);
      const cat = CATEGORIES[idx];
      if (window.fhRecalibrateHero && cat) {
        const nx = 0.34 + ((idx % 5) * 0.11);
        const ny = 0.36 + (Math.floor(idx / 5) * 0.18);
        window.fhRecalibrateHero(
          nx,
          ny,
          `CATEGORY 0${idx + 1} · ${cat.name}`,
          `${cat.name} — ${cat.sub} 투명 비교 견적`,
          `${state.region} · LIVE MATCH`
        );
      }
    });

    btn.addEventListener("click", () => {
      const id = btn.dataset.catId;
      if (id === "relocate") {
        openQuoteWizard({ presetCategories: ["relocate"] });
        return;
      }
      state.activeCategory = state.activeCategory === id ? "all" : id;
      if (state.mode !== "quote") setMode("quote");
      renderCategories();
      renderCatalogCategoryPills();
      renderCatalog();
      const target = document.getElementById("catalog");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// ==========================================================================
// RENDER OFFICIAL BRAND SHOWCASE TABS (ServeQ-style Full-Width Brand Stage)
// ==========================================================================
const BRAND_SHOWCASE_DATA = {
  dh: {
    partnerId: "p-dh",
    title: "동화스포츠 직영 공식관",
    desc: "상업용 웨이트·바디포스 범퍼플레이트·우레탄 덤벨·고밀도 25T 방진 바닥재 자재 직공급. 헬스장·PT샵·크로스핏 풀세팅부터 관공서 S2B 납품까지 한 번에 지원합니다.",
    chips: ["부산 강서 직영 전시장 운영", "S2B · 후불 행정서류 가능", "바닥재 자재 단독 직배송"],
    img: "assets/equipment-detail.jpg",
    primaryText: "1:1 공식 직영 견적 요청",
    secondaryText: "전시장 방문 예약"
  },
  if: {
    partnerId: "p-if",
    title: "아이언포지 코리아",
    desc: "헤비듀티 75×75mm 3.0T 상업용 파워랙·플레이트 로드 머신 전문 제조. 3D 평면 도면 무료 배치와 48개월 금융 리스 패키지를 함께 제공합니다.",
    chips: ["분당·판교 쇼룸 시연 가능", "프레임·시트 컬러 커스텀", "3D 평면 배치도 무료"],
    img: "assets/hero-studio.jpg",
    primaryText: "아이언포지 1:1 견적 요청",
    secondaryText: "수도권 쇼룸 방문 예약"
  },
  vx: {
    partnerId: "p-vx",
    title: "볼텍스 피트니스",
    desc: "상업용 무급유 AC 트레드밀·스텝밀·북미산 하드메이플 필라테스 리포머·무인 출입 키오스크 일괄 공급. 아파트 커뮤니티와 기업 사내 헬스장 전담팀을 운영합니다.",
    chips: ["강남 전시장 상시 운영", "필라테스·유산소·키오스크", "관공서 S2B·후불 가능"],
    img: "assets/interior-showroom.jpg",
    primaryText: "볼텍스 1:1 견적 요청",
    secondaryText: "강남 전시장 예약"
  },
  slot: {
    partnerId: null,
    title: "공식 파트너 브랜드관 입점 자리 (PREMIUM)",
    desc: "카테고리당 소수 정예 브랜드만 입점하는 전용 풀폭 브랜드관입니다. 정품 인증 마크, 5,000만 원 이상 대형 헬스장·관공서 건 우선 배정, 타사 광고 제거 혜택을 제공합니다.",
    chips: ["카테고리 소수 정예", "대형 프로젝트 우선 배정", "전담 상품 등록 지원"],
    img: "assets/hero-studio.jpg",
    primaryText: "공식 파트너 입점 신청",
    secondaryText: "멤버십 혜택 보기"
  }
};

function renderOfficialStrip() {
  const tabsWrap = document.getElementById("officialBrandTabs");
  const stage = document.getElementById("officialBrandStage");
  if (!tabsWrap || !stage) return;

  let currentKey = "dh";
  const applyBrand = (key) => {
    const data = BRAND_SHOWCASE_DATA[key];
    if (!data) return;
    currentKey = key;
    stage.dataset.theme = key;
    document.getElementById("bsTitle").textContent = data.title;
    document.getElementById("bsDesc").textContent = data.desc;
    document.getElementById("bsChips").innerHTML = data.chips.map((c) => `<span class="brand-stage__chip">${c}</span>`).join("");
    document.getElementById("bsImg").src = data.img;
    document.getElementById("bsPrimaryBtn").textContent = data.primaryText;
    document.getElementById("bsSecondaryBtn").textContent = data.secondaryText;

    tabsWrap.querySelectorAll("[data-btab]").forEach((b) => {
      const on = b.dataset.btab === key;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
  };

  tabsWrap.querySelectorAll("[data-btab]").forEach((btn) => {
    btn.addEventListener("click", () => applyBrand(btn.dataset.btab));
  });

  document.getElementById("bsPrimaryBtn")?.addEventListener("click", () => {
    const data = BRAND_SHOWCASE_DATA[currentKey];
    if (currentKey === "slot") {
      openPartnerJoinModal("Premium");
    } else {
      openQuoteWizard({ targetPartner: data.title });
    }
  });

  document.getElementById("bsSecondaryBtn")?.addEventListener("click", () => {
    const data = BRAND_SHOWCASE_DATA[currentKey];
    if (currentKey === "slot") {
      document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const partner = state.partners.find((p) => p.id === data.partnerId);
    if (partner) {
      document.getElementById("infoModalTitle").textContent = `${partner.name} — 전시장 방문 체험 예약`;
      document.getElementById("infoModalBody").innerHTML = `
        <div style="padding:14px;background:var(--color-paper-2);border-radius:var(--radius-md);border:1px solid var(--color-rule);">
          <strong>전시장 위치</strong><p style="margin-top:4px;color:var(--color-ink-2);">${partner.address}</p>
          <strong style="display:block;margin-top:10px;">운영 안내</strong><p style="margin-top:4px;color:var(--color-ink-2);">${partner.showroomInfo}</p>
        </div>
        <div class="form-grid">
          <div class="field"><label for="bsSrDate">방문 희망일</label><input type="date" id="bsSrDate"></div>
          <div class="field"><label for="bsSrPhone">예약 확인 연락처</label><input type="tel" id="bsSrPhone" placeholder="010-0000-0000"></div>
        </div>
        <button type="button" class="btn btn--primary" id="bsSrConfirm">전시장 방문 예약 신청</button>
      `;
      openModal("infoModal");
      document.getElementById("bsSrConfirm").addEventListener("click", () => {
        closeAllModals();
        showToast(`${partner.name} 전시장 방문 예약 요청이 접수되었습니다.`);
      });
    }
  });

  applyBrand("dh");
}

// ==========================================================================
// INTERACTIVE CAD FLOORPLAN & REVERSE-BUDGET SIMULATOR
// ==========================================================================
const SPACE_PROFILES = {
  gym: {
    name: "헬스장",
    costPerPy: 77, // 만원/평 (예시)
    zones: [
      { name: "프리웨이트존", ratio: 0.34 },
      { name: "웨이트 머신존", ratio: 0.36 },
      { name: "유산소존", ratio: 0.16 },
      { name: "락카 · 인포", ratio: 0.14 }
    ]
  },
  pt: {
    name: "PT샵",
    costPerPy: 74,
    zones: [
      { name: "프리웨이트·렉", ratio: 0.44 },
      { name: "듀얼케이블·머신", ratio: 0.24 },
      { name: "스트레칭·유산소", ratio: 0.18 },
      { name: "상담 · 탈의실", ratio: 0.14 }
    ]
  },
  pilates: {
    name: "필라테스",
    costPerPy: 95,
    zones: [
      { name: "그룹 리포머존", ratio: 0.46 },
      { name: "1:1 프라이빗룸", ratio: 0.24 },
      { name: "체형 측정·대기", ratio: 0.16 },
      { name: "파우더 · 락카", ratio: 0.14 }
    ]
  },
  home: {
    name: "홈짐",
    costPerPy: 48,
    zones: [
      { name: "하프랙·바벨존", ratio: 0.48 },
      { name: "덤벨·벤치존", ratio: 0.26 },
      { name: "유산소·로잉존", ratio: 0.18 },
      { name: "방진매트 마감", ratio: 0.08 }
    ]
  }
};

function updateSimulator() {
  const prof = SPACE_PROFILES[state.simSpace];
  let area = state.simArea;
  let estBudgetMan = 0;

  if (state.simMode === "area") {
    estBudgetMan = Math.round((area * prof.costPerPy) / 10) * 10;
  } else {
    estBudgetMan = state.simBudget;
    area = Math.max(8, Math.min(180, Math.round(estBudgetMan / prof.costPerPy)));
  }

  const sqm = Math.round(area * 3.3058);
  const leaseMan = Math.max(12, Math.round((estBudgetMan * 1.16) / 48));
  const machines =
    state.simSpace === "pilates"
      ? `리포머 ${Math.max(3, Math.round(area / 4.2))}대 + 1:1 풀세트`
      : state.simSpace === "home"
        ? `랙 1대 + 덤벨·원판 세트`
        : `${Math.max(4, Math.round(area * 0.36))}대 + 프리웨이트`;

  // Update readout texts
  document.getElementById("simAreaVal").textContent = `${area}평`;
  document.getElementById("simAreaSqm").textContent = `${sqm} m²`;
  document.getElementById("simBudgetVal").textContent = fmtMan(state.simBudget);
  document.getElementById("simBudgetArea").textContent = `추천 약 ${area}평`;
  document.getElementById("simEstBudget").textContent = `약 ${fmtMan(estBudgetMan)}`;
  document.getElementById("simEstLease").textContent = `월 ${leaseMan.toLocaleString("ko-KR")}만 원`;
  document.getElementById("simEstMachines").textContent = machines;

  document.getElementById("bpTitle").textContent = `${area}평 ${prof.name} 권장 동선 배치안 (시뮬레이션)`;
  document.getElementById("bpScale").textContent = `SCALE 1:100 · ${sqm} m²`;

  // Morph CAD Floorplan SVG Zones smoothly
  const innerW = 528; // x: 36..564
  const gap = 8;
  const z1W = Math.round(innerW * prof.zones[0].ratio);
  const z4W = Math.max(96, Math.round(innerW * (prof.zones[3].ratio + 0.08)));
  const midW = innerW - z1W - z4W - gap * 2;
  const midSplit = prof.zones[1].ratio / (prof.zones[1].ratio + prof.zones[2].ratio);
  const z2H = Math.round((236 - gap) * midSplit);
  const z3H = 236 - gap - z2H;

  const setRect = (id, x, y, w, h) => {
    const r = document.getElementById(id);
    if (!r) return;
    r.setAttribute("x", x);
    r.setAttribute("y", y);
    r.setAttribute("width", Math.max(40, w));
    r.setAttribute("height", Math.max(40, h));
  };
  const setText = (id, x, y, txt) => {
    const t = document.getElementById(id);
    if (!t) return;
    t.setAttribute("x", x);
    t.setAttribute("y", y);
    t.textContent = txt;
  };

  setRect("zone1Rect", 36, 36, z1W, 236);
  setText("zone1Label", 48, 60, prof.zones[0].name);
  setText("zone1Meta", 48, 80, `${Math.round(prof.zones[0].ratio * 100)}% · 약 ${Math.max(2, Math.round(area * prof.zones[0].ratio))}평`);

  const midX = 36 + z1W + gap;
  setRect("zone2Rect", midX, 36, midW, z2H);
  setText("zone2Label", midX + 12, 60, prof.zones[1].name);
  setText("zone2Meta", midX + 12, 80, `${Math.round(prof.zones[1].ratio * 100)}% · 약 ${Math.max(2, Math.round(area * prof.zones[1].ratio))}평`);

  const z3Y = 36 + z2H + gap;
  setRect("zone3Rect", midX, z3Y, midW, z3H);
  setText("zone3Label", midX + 12, z3Y + 24, prof.zones[2].name);
  setText("zone3Meta", midX + 12, z3Y + 44, `${Math.round(prof.zones[2].ratio * 100)}% · 약 ${Math.max(1, Math.round(area * prof.zones[2].ratio))}평`);

  const z4X = midX + midW + gap;
  setRect("zone4Rect", z4X, 36, z4W, 236);
  setText("zone4Label", z4X + 12, 60, prof.zones[3].name);
  setText("zone4Meta", z4X + 12, 80, `${Math.round(prof.zones[3].ratio * 100)}% · 약 ${Math.max(1, Math.round(area * prof.zones[3].ratio))}평`);

  const widthM = (Math.sqrt(sqm * 1.4)).toFixed(1);
  const depthM = (sqm / Number(widthM)).toFixed(1);
  document.getElementById("cadDimText").textContent = `WIDTH ${widthM}m × DEPTH ${depthM}m (EST. ${sqm} m²)`;

  const breakdownEl = document.getElementById("simBreakdown");
  const breakdownItems =
    state.simSpace === "pilates"
      ? [
          { n: "콤비 리포머", q: `${Math.max(3, Math.round(area / 4.2))}대` },
          { n: "캐딜락·체어·바렐", q: `${Math.max(1, Math.round(area / 22))}세트` },
          { n: "소도구 패키지", q: `${Math.max(6, Math.round(area / 2))}인분` },
          { n: "거울·바닥 시공", q: `${area}평 기준` }
        ]
      : state.simSpace === "home"
        ? [
            { n: "파워랙 / 하프랙", q: "1대" },
            { n: "바벨·범퍼플레이트", q: "100~150kg" },
            { n: "우레탄 덤벨", q: "2~24kg 세트" },
            { n: "25T 방진 고무매트", q: `${Math.max(12, area * 2)}장` }
          ]
        : [
            { n: "파워랙 · 스미스", q: `${Math.max(1, Math.round(area / 20))}대` },
            { n: "웨이트 머신", q: `${Math.max(4, Math.round(area * 0.22))}종` },
            { n: "상업용 유산소", q: `${Math.max(2, Math.round(area * 0.12))}대` },
            { n: "방진매트 · 락카", q: `${Math.max(12, Math.round(area * 0.7))}칸` }
          ];

  breakdownEl.innerHTML = breakdownItems
    .map((b) => `<div class="bp-item"><span class="bp-item__name">${b.n}</span><span class="bp-item__qty">${b.q}</span></div>`)
    .join("");
}

function mapBudgetToTier(man) {
  if (man < 1000) return "1,000만원 미만";
  if (man < 3000) return "1,000만원 ~ 3,000만원";
  if (man < 5000) return "3,000만원 ~ 5,000만원";
  if (man < 10000) return "5,000만원 ~ 1억원";
  return "1억원 이상";
}

// ==========================================================================
// RENDER 4 SAMPLE QUOTES
// ==========================================================================
function renderSampleQuotes() {
  const el = document.getElementById("sampleQuotesGrid");
  if (!el) return;

  el.innerHTML = SAMPLE_QUOTES.map((sq) => `
    <article class="sample-row">
      <div class="sample-row__area">${sq.area}</div>
      <div>
        <div class="sample-row__title">${sq.type}</div>
        <div style="font-size:0.8125rem;color:var(--color-muted);margin-top:2px;">예산 구간 · ${sq.budgetTier}</div>
      </div>
      <div class="sample-row__items">${sq.items.slice(0, 2).map((i) => i.name).join(" · ")}</div>
      <div>
        <div class="sample-row__price">${sq.totalLabel}</div>
        <div class="sample-row__lease">${sq.leaseLabel}</div>
      </div>
      <div class="sample-row__actions">
        <button type="button" class="btn btn--secondary btn--sm" data-sample-view="${sq.id}">상세 내역</button>
        <button type="button" class="btn btn--primary btn--sm" data-sample-apply="${sq.id}">이 구성 견적</button>
      </div>
    </article>
  `).join("");

  el.querySelectorAll("[data-sample-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sq = SAMPLE_QUOTES.find((x) => x.id === btn.dataset.sampleView);
      if (!sq) return;
      state.activeSampleId = sq.id;
      document.getElementById("sampleDetailTitle").textContent = `${sq.area} ${sq.type} 표준 예시 견적서`;
      document.getElementById("sampleDetailBody").innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-size:1.4rem;font-weight:800;">${sq.totalLabel}</div>
            <div style="font-size:0.875rem;color:var(--color-verify);font-weight:700;">${sq.leaseLabel} · 예산 구간: ${sq.budgetTier}</div>
          </div>
          <span class="meta-chip">창업 참고용 표준 예시</span>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>품목 구성</th><th>수량</th><th>예상 금액</th></tr></thead>
            <tbody>
              ${sq.items.map((it) => `<tr><td>${it.name}</td><td class="mono">${it.qty}</td><td class="mono">${it.price}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
      openModal("sampleDetailModal");
    });
  });

  el.querySelectorAll("[data-sample-apply]").forEach((btn) => {
    btn.addEventListener("click", () => applySampleToQuote(btn.dataset.sampleApply));
  });
}

function applySampleToQuote(id) {
  const sq = SAMPLE_QUOTES.find((x) => x.id === id);
  if (!sq) return;
  closeAllModals();
  openQuoteWizard({
    budget: sq.budgetTier,
    area: sq.area,
    detail: `[${sq.area} ${sq.type} 표준 예시 구성 적용]\n` + sq.items.map((i) => `- ${i.name} (${i.qty})`).join("\n")
  });
}

// ==========================================================================
// RENDER PARTNERS (Local vs Nationwide, Large Crisp Cards)
// ==========================================================================
function matchesPartnerFilter(p) {
  const q = state.searchQuery.trim().toLowerCase();
  if (q) {
    const hay = `${p.name} ${p.address} ${p.desc} ${p.tags.join(" ")}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  const f = state.partnerFilter;
  if (f === "all") return true;
  if (f === "official") return p.tier === "official";
  if (f === "showroom") return p.showroom;
  if (f === "s2b") return p.s2b;
  return p.categories.includes(f);
}

function renderPartnerCard(p) {
  const tierClass = p.tier === "official" ? "tier-tag--official" : p.tier === "pro" ? "tier-tag--pro" : "tier-tag--basic";
  return `
    <article class="partner-card">
      <div>
        <div class="partner-card__head">
          <div>
            <h3 class="partner-card__name">${p.name}</h3>
            <div class="partner-card__loc">${p.region} · ${p.address}</div>
          </div>
          <span class="tier-tag ${tierClass}">${p.tierLabel}</span>
        </div>

        <div class="partner-badges" style="margin-top:12px;">
          ${p.s2b ? `<span class="meta-chip meta-chip--verify">S2B·후불 가능</span>` : ""}
          ${p.showroom ? `<span class="meta-chip meta-chip--verify">전시장 체험 가능</span>` : ""}
          ${p.tags.filter((t) => !t.includes("S2B") && !t.includes("전시장")).slice(0, 2).map((t) => `<span class="meta-chip">${t}</span>`).join("")}
        </div>

        <p class="partner-card__desc" style="margin-top:12px;">${p.desc}</p>
      </div>

      <div>
        <div class="partner-ratings">
          <div class="rating-cell"><span class="rating-cell__k">가격 투명도</span><span class="rating-cell__v">${p.ratings.price}</span></div>
          <div class="rating-cell"><span class="rating-cell__k">설치 · 배송</span><span class="rating-cell__v">${p.ratings.install}</span></div>
          <div class="rating-cell"><span class="rating-cell__k">사후 A/S</span><span class="rating-cell__v">${p.ratings.as}</span></div>
        </div>

        <div class="partner-card__actions" style="margin-top:14px;">
          <button type="button" class="btn btn--primary btn--sm" data-p-quote="${p.id}">1:1 견적 요청</button>
          ${p.showroom ? `<button type="button" class="btn btn--secondary btn--sm" data-p-showroom="${p.id}">전시장 예약</button>` : ""}
          <button type="button" class="btn btn--ghost btn--sm" data-p-copy="${p.id}">홍보 링크</button>
        </div>
      </div>
    </article>
  `;
}

function renderPartners() {
  const localEl = document.getElementById("localPartnersGrid");
  const natEl = document.getElementById("nationalPartnersGrid");
  if (!localEl || !natEl) return;

  document.getElementById("partnersSectionHeading").textContent = `${state.region} 주변 활동 파트너와 전국 공식 파트너`;
  document.getElementById("localPartnerGroupTitle").textContent = `${state.region} 권역 활동 파트너`;

  const filtered = state.partners.filter(matchesPartnerFilter);
  const localList = filtered.filter((p) => p.region === state.region);
  const nationalList = filtered.filter((p) => p.region !== state.region && (p.nationwide || p.tier !== "basic"));

  document.getElementById("localPartnerCount").textContent = `${localList.length}곳`;
  document.getElementById("nationalPartnerCount").textContent = `${nationalList.length}곳`;

  localEl.innerHTML = localList.length
    ? localList.map(renderPartnerCard).join("")
    : `<div style="grid-column:1/-1;padding:24px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);">현재 필터에 해당하는 ${state.region} 권역 파트너가 없습니다. 아래 전국 납품 추천 파트너를 확인하거나 필터를 초기화해 보세요.</div>`;

  natEl.innerHTML = nationalList.length
    ? nationalList.map(renderPartnerCard).join("")
    : `<div style="grid-column:1/-1;padding:24px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);">검색 조건에 맞는 전국 추천 파트너가 없습니다.</div>`;

  [localEl, natEl].forEach((container) => {
    container.querySelectorAll("[data-p-quote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.partners.find((x) => x.id === btn.dataset.pQuote);
        if (p) openQuoteWizard({ targetPartner: p.name });
      });
    });

    container.querySelectorAll("[data-p-showroom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.partners.find((x) => x.id === btn.dataset.pShowroom);
        if (!p) return;
        document.getElementById("infoModalTitle").textContent = `${p.name} — 전시장 방문 체험 예약`;
        document.getElementById("infoModalBody").innerHTML = `
          <div style="padding:14px;background:var(--color-paper);border-radius:var(--radius-md);border:1px solid var(--color-rule);">
            <strong>전시장 위치</strong>
            <p style="margin-top:4px;color:var(--color-ink-2);">${p.address}</p>
            <strong style="display:block;margin-top:10px;">운영 안내</strong>
            <p style="margin-top:4px;color:var(--color-ink-2);">${p.showroomInfo}</p>
          </div>
          <div class="form-grid">
            <div class="field"><label for="srDate">방문 희망일</label><input type="date" id="srDate"></div>
            <div class="field"><label for="srPhone">예약 확인 연락처</label><input type="tel" id="srPhone" placeholder="010-0000-0000"></div>
          </div>
          <button type="button" class="btn btn--primary" id="srConfirmBtn">전시장 방문 예약 신청</button>
        `;
        openModal("infoModal");
        document.getElementById("srConfirmBtn").addEventListener("click", () => {
          closeAllModals();
          showToast(`${p.name} 전시장 방문 예약 요청이 접수되었습니다. (체험 모드)`);
        });
      });
    });

    container.querySelectorAll("[data-p-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.partners.find((x) => x.id === btn.dataset.pCopy);
        if (!p) return;
        const url = `${location.origin}${location.pathname}?partner=${encodeURIComponent(p.id)}`;
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
        showToast(`${p.name} 전용 홍보 링크가 복사되었습니다.`);
      });
    });
  });
}

// ==========================================================================
// RENDER EQUIPMENT CATALOG & 3-MODEL COMPARISON TRAY
// ==========================================================================
function renderCatalogCategoryPills() {
  const el = document.getElementById("catalogCategoryPills");
  if (!el) return;
  const pills = [{ id: "all", name: "전체 분야" }, ...CATEGORIES.filter((c) => c.id !== "relocate" && c.id !== "lease")];
  el.innerHTML = pills
    .map((c) => `<button type="button" class="chip-btn ${state.activeCategory === c.id ? "is-active" : ""}" data-ccat="${c.id}">${c.name}</button>`)
    .join("");
  el.querySelectorAll("[data-ccat]").forEach((b) => {
    b.addEventListener("click", () => {
      state.activeCategory = b.dataset.ccat;
      renderCategories();
      renderCatalogCategoryPills();
      renderCatalog();
    });
  });
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  const q = state.searchQuery.trim().toLowerCase();
  const list = PRODUCTS.filter((prd) => {
    if (state.activeCategory !== "all" && prd.cat !== state.activeCategory) return false;
    if (q) {
      const hay = `${prd.name} ${prd.brand} ${prd.catLabel} ${Object.values(prd.specs).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:28px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);">해당 조건의 기구·자재가 없습니다. 전체 분야로 보거나 1분 맞춤 견적으로 직접 요청해 보세요.</div>`;
    return;
  }

  grid.innerHTML = list.map((prd) => {
    const liked = state.wishlist.has(prd.id);
    const compared = state.compareIds.includes(prd.id);
    return `
      <article class="product-card">
        <div>
          <div class="product-card__top">
            <div>
              <div class="product-card__cat">${prd.catLabel}</div>
              <h3 class="product-card__title" style="margin-top:4px;">${prd.name}</h3>
              <div class="product-card__brand">${prd.brand}</div>
            </div>
            <button type="button" class="heart-btn ${liked ? "is-liked" : ""}" data-wish-id="${prd.id}" aria-label="찜하기 토글" aria-pressed="${liked}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="${liked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5s-7.5-4.8-9.3-9.2C1.2 7.7 3.7 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.7 1.1-1.6 2.8-2.7 4.8-2.7 3.5 0 6 3.2 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2Z"/></svg>
            </button>
          </div>

          <div class="product-card__price-row" style="margin-top:14px;">
            <span class="product-card__price">${fmtWon(prd.price)}</span>
            <span class="product-card__lease">${prd.leaseMonthly ? `48개월 월 ${fmtWon(prd.leaseMonthly)}` : "자재·시공 단가"}</span>
          </div>

          <details class="spec-disclosure" style="margin-top:10px;">
            <summary>
              <span>전문 스펙 · 프레임/시트 커스텀 보기</span>
              <span>+</span>
            </summary>
            <dl class="spec-dl">
              ${Object.entries(prd.specs).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}
              <dt>배송 · 설치</dt><dd>${prd.shipping}</dd>
              <dt>보증 기간</dt><dd>${prd.warranty}</dd>
            </dl>
          </details>
        </div>

        <div class="product-card__actions">
          <button type="button" class="btn ${compared ? "btn--signal" : "btn--secondary"} btn--sm" data-compare-id="${prd.id}">
            ${compared ? "비교함 담김 ✓" : "비교함 담기"}
          </button>
          <button type="button" class="btn btn--primary btn--sm" data-prd-quote="${prd.id}">견적 요청</button>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-wish-id]").forEach((btn) => {
    btn.addEventListener("click", () => toggleWishlist(btn.dataset.wishId));
  });

  grid.querySelectorAll("[data-compare-id]").forEach((btn) => {
    btn.addEventListener("click", () => toggleCompare(btn.dataset.compareId));
  });

  grid.querySelectorAll("[data-prd-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prd = PRODUCTS.find((x) => x.id === btn.dataset.prdQuote);
      if (prd) {
        openQuoteWizard({
          presetCategories: [prd.cat],
          targetPartner: prd.brand,
          detail: `[스펙 디렉토리 선택 모델] ${prd.name} (${fmtWon(prd.price)}) 비교 견적 요청`
        });
      }
    });
  });
}

function toggleCompare(id) {
  const idx = state.compareIds.indexOf(id);
  if (idx >= 0) {
    state.compareIds.splice(idx, 1);
  } else {
    if (state.compareIds.length >= 3) {
      showToast("비교함은 최대 3개 모델까지 담을 수 있습니다.");
      return;
    }
    state.compareIds.push(id);
    showToast("비교함에 추가되었습니다.");
  }
  renderCatalog();
  renderCompareTray();
}

function renderCompareTray() {
  const tray = document.getElementById("compareTray");
  const itemsEl = document.getElementById("compareTrayItems");
  if (!tray || !itemsEl) return;

  if (state.compareIds.length === 0) {
    tray.classList.remove("is-open");
    return;
  }
  tray.classList.add("is-open");
  itemsEl.innerHTML =
    `<strong style="font-size:0.84rem;">비교함 (${state.compareIds.length}/3)</strong>` +
    state.compareIds
      .map((id) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return p
          ? `<span class="compare-pill">${p.name.slice(0, 14)}… <button type="button" data-rm-cmp="${id}" aria-label="제거">✕</button></span>`
          : "";
      })
      .join("");

  itemsEl.querySelectorAll("[data-rm-cmp]").forEach((b) => {
    b.addEventListener("click", () => toggleCompare(b.dataset.rmCmp));
  });
}

function openCompareModal() {
  const list = state.compareIds.map((id) => PRODUCTS.find((x) => x.id === id)).filter(Boolean);
  if (list.length < 1) return;
  document.getElementById("compareModalBody").innerHTML = `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>비교 항목</th>
            ${list.map((p) => `<th>${p.name}<div style="font-size:0.78rem;font-weight:500;color:var(--color-muted);">${p.brand}</div></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr><th>기준 단가</th>${list.map((p) => `<td class="mono" style="font-weight:800;">${fmtWon(p.price)}</td>`).join("")}</tr>
          <tr><th>48개월 리스 월 예상</th>${list.map((p) => `<td class="mono" style="color:var(--color-verify);font-weight:700;">${p.leaseMonthly ? `월 ${fmtWon(p.leaseMonthly)}` : "일시불·시공"}</td>`).join("")}</tr>
          <tr><th>배송 · 설치비 조건</th>${list.map((p) => `<td>${p.shipping}</td>`).join("")}</tr>
          <tr><th>보증 · A/S</th>${list.map((p) => `<td>${p.warranty}</td>`).join("")}</tr>
          <tr><th>핵심 규격</th>${list.map((p) => `<td>${Object.entries(p.specs).map(([k, v]) => `<div><strong>${k}:</strong> ${v}</div>`).join("")}</td>`).join("")}</tr>
        </tbody>
      </table>
    </div>
  `;
  openModal("compareModal");
}

// ==========================================================================
// MARKETPLACE MODE (중고 · 신품 장터 — Full 12+ Details)
// ==========================================================================
function renderMarket() {
  const grid = document.getElementById("marketGrid");
  if (!grid) return;

  const q = state.searchQuery.trim().toLowerCase();
  const list = state.marketItems.filter((item) => {
    if (state.marketFilter !== "all" && !item.filter.includes(state.marketFilter)) return false;
    if (q) {
      const hay = `${item.title} ${item.region} ${item.sellerName} ${item.desc} ${item.transport}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById("marketResultCount").textContent = `${list.length}건 표시 중`;

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:28px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);">조건에 맞는 장터 매물이 없습니다. 키워드 알림을 등록해 두시면 새 매물 등록 시 안내해 드립니다.</div>`;
    return;
  }

  grid.innerHTML = list.map((item) => {
    const liked = state.wishlist.has(item.id);
    const statusCls = item.status === "예약중" ? "market-status--reserved" : item.status === "거래완료" ? "market-status--sold" : "";
    return `
      <article class="market-card">
        <div>
          <div class="market-card__thumb">
            <img src="${item.img}" alt="${item.title}" loading="lazy">
            <span class="market-status ${statusCls}">${item.status}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-top:12px;">
            <div>
              <div style="font-size:0.78rem;font-weight:700;color:var(--color-muted);">${item.region} · ${item.sellerType}</div>
              <h3 style="font-size:1rem;line-height:1.35;margin-top:2px;">${item.title}</h3>
            </div>
            <button type="button" class="heart-btn ${liked ? "is-liked" : ""}" data-wish-id="${item.id}" aria-label="찜하기 토글">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${liked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5s-7.5-4.8-9.3-9.2C1.2 7.7 3.7 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.7 1.1-1.6 2.8-2.7 4.8-2.7 3.5 0 6 3.2 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2Z"/></svg>
            </button>
          </div>
          <div class="market-card__price" style="margin-top:8px;">${fmtWon(item.price)}</div>
          <div class="market-card__tags" style="margin-top:8px;">
            <span class="meta-chip">${item.transport}</span>
            ${item.safePay ? `<span class="meta-chip meta-chip--verify">안전결제</span>` : ""}
            ${item.taxInvoice ? `<span class="meta-chip">세금계산서</span>` : ""}
          </div>
        </div>
        <button type="button" class="btn btn--secondary btn--sm" data-mk-detail="${item.id}" style="width:100%;">상세 · 안전결제 계산</button>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-wish-id]").forEach((btn) => {
    btn.addEventListener("click", () => toggleWishlist(btn.dataset.wishId));
  });

  grid.querySelectorAll("[data-mk-detail]").forEach((btn) => {
    btn.addEventListener("click", () => openMarketDetail(btn.dataset.mkDetail));
  });
}

function openMarketDetail(id) {
  const item = state.marketItems.find((x) => x.id === id);
  if (!item) return;
  const safeFee = Math.round(item.price * 0.03);
  const totalSafe = item.price + safeFee;

  document.getElementById("marketDetailTitle").textContent = item.title;
  document.getElementById("marketDetailBody").innerHTML = `
    <div style="border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--color-rule);height:210px;">
      <img src="${item.img}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;">
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
      <div style="font-family:var(--font-display);font-size:1.6rem;font-weight:800;">${fmtWon(item.price)}</div>
      <div style="font-size:0.875rem;color:var(--color-ink-2);">${item.sellerName} · 매너 ${item.manner} · ${item.region}</div>
    </div>
    <div class="market-card__tags">
      <span class="meta-chip">${item.year}</span>
      <span class="meta-chip">${item.transport}</span>
      ${item.taxInvoice ? `<span class="meta-chip meta-chip--verify">세금계산서 가능</span>` : ""}
      ${item.bulkDiscount ? `<span class="meta-chip">일괄 구매 할인</span>` : ""}
    </div>
    <p style="font-size:0.95rem;color:var(--color-ink-2);line-height:1.6;">${item.desc}</p>
    <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);">
      <div style="font-size:0.875rem;font-weight:800;margin-bottom:6px;">안전결제 3% 에스크로 투명 계산</div>
      <div style="display:flex;justify-content:space-between;font-size:0.9rem;"><span>상품 금액</span><strong class="mono">${fmtWon(item.price)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:0.9rem;margin-top:4px;"><span>안전결제 보호 수수료 (3%)</span><strong class="mono">${fmtWon(safeFee)}</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:1rem;margin-top:8px;padding-top:8px;border-top:1px solid var(--color-rule);"><span>총 안전결제 예정액</span><strong class="mono" style="color:var(--color-accent);">${fmtWon(totalSafe)}</strong></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn btn--primary" style="flex:1;" id="mkContactBtn">050 안심 채팅 · 구매 문의</button>
      <button type="button" class="btn btn--secondary btn--sm" id="mkReportBtn">허위매물 신고</button>
    </div>
  `;
  openModal("marketDetailModal");

  document.getElementById("mkContactBtn").addEventListener("click", () => {
    closeAllModals();
    showToast(`${item.sellerName} 판매자에게 050 안심 거래 문의가 연결되었습니다.`);
  });
  document.getElementById("mkReportBtn").addEventListener("click", () => {
    closeAllModals();
    showToast("허위매물 신고가 접수되었습니다. 운영팀이 24시간 내 검수합니다.");
  });
}

function renderMySalesModal() {
  const mine = state.marketItems.filter((x) => state.mySalesIds.includes(x.id));
  const body = document.getElementById("mySalesBody");
  if (!mine.length) {
    body.innerHTML = `<p style="color:var(--color-ink-2);">등록된 내 판매 매물이 없습니다. '내 물건 · 재고 무료 등록'으로 바로 올려보세요.</p>`;
    return;
  }

  body.innerHTML = mine.map((item) => `
    <div style="padding:16px;border:1px solid var(--color-rule);border-radius:var(--radius-md);display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <span class="meta-chip" style="margin-right:6px;">${item.status}</span>
          <strong>${item.title}</strong>
          <div class="mono" style="font-size:1.1rem;font-weight:800;margin-top:4px;">${fmtWon(item.price)}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn--secondary btn--sm" data-sale-bump="${item.id}">끌올</button>
          <button type="button" class="btn btn--secondary btn--sm" data-sale-drop="${item.id}">가격 -10% 알림</button>
          <button type="button" class="btn btn--secondary btn--sm" data-sale-status="${item.id}">상태 전환</button>
          <button type="button" class="btn btn--ghost btn--sm" style="color:var(--color-danger);" data-sale-del="${item.id}">삭제</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <label for="editPrice_${item.id}" style="font-size:0.84rem;font-weight:700;">직접 가격 수정:</label>
        <input type="number" id="editPrice_${item.id}" value="${item.price}" style="width:150px;height:36px;padding:0 10px;border:1px solid var(--color-rule-strong);border-radius:var(--radius-sm);">
        <button type="button" class="btn btn--primary btn--sm" style="height:36px;" data-sale-save="${item.id}">적용</button>
      </div>
    </div>
  `).join("");

  body.querySelectorAll("[data-sale-bump]").forEach((b) => {
    b.addEventListener("click", () => {
      const idx = state.marketItems.findIndex((x) => x.id === b.dataset.saleBump);
      if (idx > 0) {
        const [moved] = state.marketItems.splice(idx, 1);
        state.marketItems.unshift(moved);
        renderMarket();
        showToast("매물이 장터 최상단으로 끌어올려졌습니다.");
      } else {
        showToast("이미 장터 최상단에 노출 중입니다.");
      }
    });
  });

  body.querySelectorAll("[data-sale-drop]").forEach((b) => {
    b.addEventListener("click", () => {
      const item = state.marketItems.find((x) => x.id === b.dataset.saleDrop);
      if (!item) return;
      item.price = Math.max(10000, Math.round((item.price * 0.9) / 1000) * 1000);
      renderMarket();
      renderMySalesModal();
      showToast(`가격이 ${fmtWon(item.price)}으로 인하되어 찜한 고객에게 알림이 발송되었습니다.`);
    });
  });

  body.querySelectorAll("[data-sale-save]").forEach((b) => {
    b.addEventListener("click", () => {
      const item = state.marketItems.find((x) => x.id === b.dataset.saleSave);
      const inp = document.getElementById(`editPrice_${b.dataset.saleSave}`);
      const val = Number(inp?.value || 0);
      if (item && val >= 1000) {
        item.price = val;
        renderMarket();
        renderMySalesModal();
        showToast(`판매가가 ${fmtWon(val)}으로 수정되었습니다.`);
      }
    });
  });

  body.querySelectorAll("[data-sale-status]").forEach((b) => {
    b.addEventListener("click", () => {
      const item = state.marketItems.find((x) => x.id === b.dataset.saleStatus);
      if (!item) return;
      const order = ["판매중", "예약중", "거래완료"];
      item.status = order[(order.indexOf(item.status) + 1) % order.length];
      renderMarket();
      renderMySalesModal();
      showToast(`상태가 '${item.status}'으로 변경되었습니다.`);
    });
  });

  body.querySelectorAll("[data-sale-del]").forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.saleDel;
      state.marketItems = state.marketItems.filter((x) => x.id !== id);
      state.mySalesIds = state.mySalesIds.filter((x) => x !== id);
      renderMarket();
      renderMySalesModal();
      showToast("매물이 삭제되었습니다.");
    });
  });
}

// ==========================================================================
// WISHLIST & BADGES
// ==========================================================================
function toggleWishlist(id) {
  if (state.wishlist.has(id)) {
    state.wishlist.delete(id);
    showToast("찜목록에서 제외했습니다.");
  } else {
    state.wishlist.add(id);
    showToast("찜목록에 저장했습니다.");
  }
  updateBadges(true);
  renderCatalog();
  renderMarket();
}

function updateBadges(pop = false) {
  const wb = document.getElementById("wishlistCountBadge");
  const ib = document.getElementById("inboxCountBadge");
  if (wb) {
    wb.textContent = String(state.wishlist.size);
    if (pop) {
      wb.classList.remove("is-pop");
      void wb.offsetWidth;
      wb.classList.add("is-pop");
    }
  }
  if (ib) ib.textContent = String(state.inboxQuotes.length);
  const pl = document.getElementById("partnerLeadBadge");
  if (pl) pl.textContent = String(state.leads.filter((l) => l.status === "대기중").length);
}

function openWishlistDrawer() {
  const items = [];
  state.wishlist.forEach((id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (p) items.push({ id: p.id, kind: "기구 스펙", title: p.name, price: fmtWon(p.price), sub: p.brand });
    const m = state.marketItems.find((x) => x.id === id);
    if (m) items.push({ id: m.id, kind: "장터 매물", title: m.title, price: fmtWon(m.price), sub: `${m.region} · ${m.status}` });
  });

  const html = items.length
    ? items.map((it) => `
        <div style="padding:14px;border:1px solid var(--color-rule);border-radius:var(--radius-md);display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="meta-chip">${it.kind}</span>
            <button type="button" class="nav-text-btn" style="height:28px;font-size:0.8rem;" data-rm-wish="${it.id}">삭제</button>
          </div>
          <strong>${it.title}</strong>
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span style="font-size:0.84rem;color:var(--color-muted);">${it.sub}</span>
            <strong class="mono">${it.price}</strong>
          </div>
        </div>
      `).join("")
    : `<p style="color:var(--color-ink-2);">아직 찜한 기구나 장터 매물이 없습니다. 마음에 드는 항목의 하트를 눌러 모아보세요.</p>`;

  openDrawer(`찜목록 (${items.length})`, html);
  document.getElementById("drawerBody").querySelectorAll("[data-rm-wish]").forEach((b) => {
    b.addEventListener("click", () => {
      state.wishlist.delete(b.dataset.rmWish);
      updateBadges();
      renderCatalog();
      renderMarket();
      openWishlistDrawer();
    });
  });
}

// ==========================================================================
// 4-STEP 1-MINUTE QUOTE WIZARD + QUOTE INBOX
// ==========================================================================
function openQuoteWizard(opts = {}) {
  state.quoteStep = 1;
  const saved = safeStorage.get("fh_quote_draft", {});

  // Populate categories
  const catWrap = document.getElementById("quoteCategoryChecks");
  const presetCats = opts.presetCategories || saved.categories || ["new"];
  catWrap.innerHTML = CATEGORIES.map((c) => `
    <label class="check-box">
      <input type="checkbox" name="qCat" value="${c.id}" ${presetCats.includes(c.id) ? "checked" : ""}>
      <span>${c.name}</span>
    </label>
  `).join("");

  const toggleReloc = () => {
    const checked = Array.from(catWrap.querySelectorAll('input[name="qCat"]:checked')).map((i) => i.value);
    document.getElementById("relocateBranchBox").hidden = !checked.includes("relocate");
  };
  catWrap.querySelectorAll('input[name="qCat"]').forEach((cb) => cb.addEventListener("change", () => {
    toggleReloc();
    saveQuoteDraft();
  }));
  toggleReloc();

  document.getElementById("qRegion").value = opts.region || state.region;
  if (opts.budget) document.getElementById("qBudget").value = opts.budget;
  else if (saved.budget) document.getElementById("qBudget").value = saved.budget;

  document.getElementById("qArea").value = opts.area || saved.area || "";
  document.getElementById("qTargetPartner").value = opts.targetPartner || "";
  document.getElementById("qDetail").value = opts.detail || saved.detail || "";
  if (saved.name) document.getElementById("qName").value = saved.name;
  if (saved.phone) document.getElementById("qPhone").value = saved.phone;

  syncQuoteStepUI();
  openModal("quoteModal");
}

function saveQuoteDraft() {
  const categories = Array.from(document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked')).map((i) => i.value);
  safeStorage.set("fh_quote_draft", {
    categories,
    budget: document.getElementById("qBudget")?.value || "",
    area: document.getElementById("qArea")?.value || "",
    detail: document.getElementById("qDetail")?.value || "",
    name: document.getElementById("qName")?.value || "",
    phone: document.getElementById("qPhone")?.value || ""
  });
}

function syncQuoteStepUI() {
  const s = state.quoteStep;
  document.querySelectorAll("[data-qstep]").forEach((el) => {
    el.hidden = Number(el.dataset.qstep) !== s;
  });
  const bars = document.querySelectorAll("#quoteStepBar .wizard-step");
  bars.forEach((b, i) => {
    b.className = "wizard-step" + (i + 1 < s ? " is-done" : i + 1 === s ? " is-current" : "");
  });
  document.getElementById("quotePrevBtn").hidden = s === 1;
  document.getElementById("quoteNextBtn").hidden = s === 4;
  document.getElementById("quoteNextBtn").textContent = `다음 단계 (${s}/4)`;
  document.getElementById("quoteSubmitBtn").hidden = s !== 4;
}

function submitQuoteWizard() {
  const name = document.getElementById("qName").value.trim();
  const phone = document.getElementById("qPhone").value.trim();
  const consent = document.getElementById("qConsent").checked;

  if (!name) {
    showToast("담당자 성함 또는 닉네임을 입력해 주세요.");
    document.getElementById("qName").focus();
    return;
  }
  if (!phone) {
    showToast("알림톡 수신 번호를 입력해 주세요.");
    document.getElementById("qPhone").focus();
    return;
  }
  if (!consent) {
    showToast("필수 개인정보 수집·제공에 동의해 주세요.");
    document.getElementById("qConsent").focus();
    return;
  }

  const region = document.getElementById("qRegion").value;
  const space = document.getElementById("qSpaceType").value;
  const budget = document.getElementById("qBudget").value;
  const area = document.getElementById("qArea").value.trim() || "규모 협의";
  const target = document.getElementById("qTargetPartner").value.trim();

  state.inboxQuotes.unshift({
    id: `qt-${Date.now()}`,
    createdAt: "방금 도착 · 선착순 매칭 완료",
    summary: `${region} · ${area} ${space} · ${budget}${target ? ` · 지정: ${target}` : ""}`,
    responses: [
      {
        partner: target || "동화스포츠 직영 공식관",
        tier: "공식 파트너",
        price: budget === "1,000만원 미만" ? "840만 원" : budget === "1억원 이상" ? "1억 1,400만 원" : "견적서 산출 완료 (예시)",
        lease: "48개월 리스 분납 가능",
        leadTime: "계약 후 7~12일 직배송·설치",
        warranty: "프레임 5년 · 소모품 1년",
        note: "요청하신 현장 층수 및 엘리베이터 조건 반영 완료. 3D 도면 시안 포함.",
        revealed: false,
        safePhone: "0507-1384-2201"
      },
      {
        partner: "아이언포지 코리아",
        tier: "공식 파트너",
        price: "비교 제안가 도착 (상세 협의)",
        lease: "금융 리스 연계 지원",
        leadTime: "계약 후 14일 이내",
        warranty: "프레임 5년 · 정기 점검 포함",
        note: "프레임·시트 컬러 커스텀 및 S2B 행정서류 일괄 발급 가능.",
        revealed: false,
        safePhone: "0507-1492-8810"
      },
      {
        partner: "리핏 중고·리퍼 센터",
        tier: "PRO 파트너",
        price: "신품 대비 약 32% 절감안",
        lease: "단기 렌탈·분납 협의",
        leadTime: "계약 후 5일 이내 즉시 출고",
        warranty: "6개월 무상 A/S 보증",
        note: "A급 검수 리퍼 + 신품 소도구 혼합 구성으로 예산 최적화 제안.",
        revealed: false,
        safePhone: "0507-1204-5532"
      }
    ]
  });

  safeStorage.set("fh_quote_draft", {});
  updateBadges(true);
  closeAllModals();
  showToast("비교 견적 3건이 내 견적함에 도착했습니다.");
  openInboxModal();
}

function openInboxModal() {
  const body = document.getElementById("inboxModalBody");
  body.innerHTML = state.inboxQuotes.map((q, qIdx) => `
    <div style="border:1px solid var(--color-rule);border-radius:var(--radius-md);padding:18px;display:flex;flex-direction:column;gap:14px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
        <strong>${q.summary}</strong>
        <span class="meta-chip meta-chip--verify">${q.createdAt}</span>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>파트너</th><th>제안 금액 / 리스</th><th>납기 · 보증</th><th>050 안심 연결</th></tr>
          </thead>
          <tbody>
            ${q.responses.map((r, rIdx) => `
              <tr>
                <td>
                  <strong>${r.partner}</strong>
                  <div style="font-size:0.78rem;color:var(--color-muted);margin-top:2px;">${r.tier}</div>
                </td>
                <td>
                  <strong class="mono">${r.price}</strong>
                  <div style="font-size:0.8rem;color:var(--color-verify);">${r.lease}</div>
                </td>
                <td>
                  <div style="font-size:0.85rem;">${r.leadTime}</div>
                  <div style="font-size:0.8rem;color:var(--color-muted);margin-top:2px;">${r.note}</div>
                </td>
                <td>
                  ${r.revealed
                    ? `<div class="mono" style="font-weight:800;color:var(--color-verify);">${r.safePhone}</div><div style="font-size:0.75rem;color:var(--color-muted);">안심번호 연결됨</div>`
                    : `<button type="button" class="btn btn--primary btn--sm" data-reveal-safe="${qIdx}:${rIdx}">050 번호 공개</button>`
                  }
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `).join("");

  body.querySelectorAll("[data-reveal-safe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [qi, ri] = btn.dataset.revealSafe.split(":").map(Number);
      state.inboxQuotes[qi].responses[ri].revealed = true;
      showToast("선택하신 파트너에게만 050 안심번호가 안전하게 연결되었습니다.");
      openInboxModal();
    });
  });

  openModal("inboxModal");
}

// ==========================================================================
// 3-SECOND AUTH & PARTNER CENTER (10-SECOND AUTO QUOTE)
// ==========================================================================
function loginAs(role, provider) {
  const chosenRegion = document.getElementById("authRegionSelect").value || state.region;
  state.region = chosenRegion;
  state.addressLabel = `${chosenRegion} (회원 기본 지역)`;
  state.user = {
    role,
    name: role === "partner" ? "동화스포츠 직영 공식관" : "김피트 회원",
    region: chosenRegion
  };

  syncRegionUI();
  syncAuthUI();
  closeAllModals();
  showToast(`${provider}로 3초 로그인 완료 (${state.user.name})`);

  if (role === "partner") {
    openPartnerCenter();
  }
}

function syncAuthUI() {
  const authBtn = document.getElementById("authTriggerBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const pcBtn = document.getElementById("partnerCenterHeaderBtn");
  const mobPrimary = document.getElementById("mobilePrimaryBtn");

  if (!state.user) {
    authBtn.hidden = false;
    authBtn.textContent = "3초 로그인/가입";
    logoutBtn.hidden = true;
    pcBtn.hidden = true;
    mobPrimary.textContent = "1분 무료 견적 받기";
  } else if (state.user.role === "partner") {
    authBtn.hidden = true;
    logoutBtn.hidden = false;
    pcBtn.hidden = false;
    mobPrimary.textContent = "파트너 센터 열기";
  } else {
    authBtn.hidden = false;
    authBtn.textContent = `${state.user.name}님`;
    logoutBtn.hidden = false;
    pcBtn.hidden = true;
    mobPrimary.textContent = "1분 무료 견적 받기";
  }
  updateBadges();
}

const QUOTE_TEMPLATES = {
  pt25: { title: "25평 PT샵 표준 패키지 (5초 불러오기)", amount: "1,850만 원", note: "스미스랙·듀얼케이블·덤벨 2~30kg·25T 방진매트 포함. 3D 도면 무료." },
  gym50: { title: "50평 헬스장 핵심 패키지 (5초 불러오기)", amount: "3,920만 원", note: "웨이트 10종·파워랙 2대·유산소 6대·키오스크 일괄 납품. 48개월 리스 가능." },
  pilates20: { title: "20평 필라테스 4종 풀세트 (5초 불러오기)", amount: "1,980만 원", note: "하드메이플 리포머 5대 + 캐딜락·체어·바렐 1:1 세트. 시트 12컬러 선택." }
};

function openPartnerCenter() {
  const body = document.getElementById("partnerCenterBody");
  const visibleLeads = state.partnerMyCatOnly
    ? state.leads.filter((l) => ["new", "freeweight", "flooring"].includes(l.cat))
    : state.leads;

  body.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;">
      <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);">
        <div style="font-size:0.8125rem;color:var(--color-muted);">이번 달 브랜드관 조회 (예시)</div>
        <div class="mono" style="font-size:1.35rem;font-weight:800;margin-top:4px;">1,420회</div>
      </div>
      <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);">
        <div style="font-size:0.8125rem;color:var(--color-muted);">도착한 맞춤 요청</div>
        <div class="mono" style="font-size:1.35rem;font-weight:800;margin-top:4px;color:var(--color-accent);">${state.leads.length}건</div>
      </div>
      <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);">
        <div style="font-size:0.8125rem;color:var(--color-muted);">무료 크레딧 보호</div>
        <div style="font-size:0.95rem;font-weight:800;margin-top:6px;color:var(--color-verify);">48시간 미열람 시 100% 환불</div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <strong>실시간 고객 견적 요청 목록</strong>
      <label class="check-box" style="padding:6px 12px;">
        <input type="checkbox" id="pcMyCatToggle" ${state.partnerMyCatOnly ? "checked" : ""}>
        <span>내 취급 품목만 보기</span>
      </label>
    </div>

    <div style="display:grid;gap:12px;">
      ${visibleLeads.map((l) => `
        <div style="padding:16px;border:1px solid var(--color-rule);border-radius:var(--radius-md);display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div>
              <span class="meta-chip">${l.region}</span>
              <span class="meta-chip">${l.catLabel}</span>
              <span style="font-size:0.8rem;color:var(--color-muted);margin-left:6px;">${l.timeAgo}</span>
              <h4 style="font-size:1.05rem;margin-top:8px;">${l.title}</h4>
              <div style="font-size:0.875rem;color:var(--color-ink-2);margin-top:4px;">예산: <strong>${l.budget}</strong> · ${l.site}</div>
            </div>
            ${l.status === "발송완료"
              ? `<span class="meta-chip meta-chip--verify">발송 완료 (48시간 미열람 시 크레딧 자동 환불)</span>`
              : `<button type="button" class="btn btn--primary btn--sm" data-lead-reply="${l.id}">10초 만에 견적서 보내기</button>`
            }
          </div>
          <div id="composer_${l.id}" hidden style="padding:14px;background:var(--color-paper);border-radius:var(--radius-md);border:1px solid var(--color-rule-strong);display:grid;gap:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span style="font-size:0.8125rem;font-weight:700;">5초 템플릿 불러오기:</span>
              <button type="button" class="chip-btn" style="height:32px;font-size:0.8rem;" data-tpl="${l.id}:pt25">25평 PT샵</button>
              <button type="button" class="chip-btn" style="height:32px;font-size:0.8rem;" data-tpl="${l.id}:gym50">50평 헬스장</button>
              <button type="button" class="chip-btn" style="height:32px;font-size:0.8rem;" data-tpl="${l.id}:pilates20">20평 필라테스</button>
            </div>
            <div class="form-grid">
              <div class="field"><label>제안 총액 (자동 합계)</label><input type="text" id="compAmt_${l.id}" value="${QUOTE_TEMPLATES[l.preset].amount}"></div>
              <div class="field"><label>예상 납기</label><input type="text" id="compLead_${l.id}" value="계약 후 10일 이내 직배송·설치"></div>
              <div class="field field--full"><label>제안 한 줄 코멘트</label><input type="text" id="compNote_${l.id}" value="${QUOTE_TEMPLATES[l.preset].note}"></div>
            </div>
            <button type="button" class="btn btn--signal btn--sm" data-send-lead="${l.id}" style="justify-self:end;">자동 합계 견적서 즉시 발송</button>
          </div>
        </div>
      `).join("")}
    </div>
  `;

  document.getElementById("pcMyCatToggle").addEventListener("change", (e) => {
    state.partnerMyCatOnly = e.target.checked;
    openPartnerCenter();
  });

  body.querySelectorAll("[data-lead-reply]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = document.getElementById(`composer_${btn.dataset.leadReply}`);
      if (box) box.hidden = !box.hidden;
    });
  });

  body.querySelectorAll("[data-tpl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [lid, key] = btn.dataset.tpl.split(":");
      const tpl = QUOTE_TEMPLATES[key];
      document.getElementById(`compAmt_${lid}`).value = tpl.amount;
      document.getElementById(`compNote_${lid}`).value = tpl.note;
      showToast(`${tpl.title} 적용 완료`);
    });
  });

  body.querySelectorAll("[data-send-lead]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lead = state.leads.find((x) => x.id === btn.dataset.sendLead);
      if (lead) {
        lead.status = "발송완료";
        updateBadges();
        openPartnerCenter();
        showToast("견적서 발송 완료! 고객 48시간 미열람 시 크레딧이 자동 환불됩니다.");
      }
    });
  });

  openModal("partnerCenterModal");
}

// ==========================================================================
// PARTNER ONBOARDING MODAL (Turn 35: 전시장 체크 + 시공/바닥재 분리)
// ==========================================================================
function openPartnerJoinModal(defaultTier = "Pro") {
  document.getElementById("pjTier").value = defaultTier;
  document.getElementById("pjRegion").value = state.region;
  const catWrap = document.getElementById("partnerJoinCatChecks");
  catWrap.innerHTML = CATEGORIES.map((c) => `
    <label class="check-box">
      <input type="checkbox" name="pjCat" value="${c.id}" ${c.id === "new" ? "checked" : ""}>
      <span>${c.name}</span>
    </label>
  `).join("");
  openModal("partnerJoinModal");
}

// ==========================================================================
// REGION & ADDRESS MANAGER (Turn 23)
// ==========================================================================
function syncRegionUI() {
  document.getElementById("headerRegionLabel").textContent = state.region;
  document.getElementById("heroRegionLabel").textContent = state.region;
  document.getElementById("currentAddressText").textContent = state.addressLabel;
  renderPartners();
}

function renderAddressResults(query = "") {
  const listEl = document.getElementById("addressResultsList");
  const q = query.trim().toLowerCase();
  const matches = q
    ? ADDRESS_DIRECTORY.filter((a) => `${a.road} ${a.jibun} ${a.building} ${a.region}`.toLowerCase().includes(q))
    : ADDRESS_DIRECTORY.slice(0, 5);

  listEl.innerHTML = matches.length
    ? matches.map((a, idx) => `
        <button type="button" class="official-card" style="width:100%;" data-addr-idx="${ADDRESS_DIRECTORY.indexOf(a)}">
          <div style="text-align:left;">
            <div style="font-weight:700;font-size:0.9375rem;">${a.road}</div>
            <div style="font-size:0.8125rem;color:var(--color-muted);">${a.jibun} · ${a.building} (${a.region})</div>
          </div>
          <span class="meta-chip">${a.region}</span>
        </button>
      `).join("")
    : `<div style="font-size:0.875rem;color:var(--color-muted);padding:8px 0;">일치하는 예시 주소가 없습니다. 아래 전국 권역 버튼을 눌러 바로 선택할 수 있습니다.</div>`;

  listEl.querySelectorAll("[data-addr-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = ADDRESS_DIRECTORY[Number(btn.dataset.addrIdx)];
      state.region = a.region;
      state.addressLabel = `${a.road} (${a.building})`;
      syncRegionUI();
      closeAllModals();
      showToast(`활동 지역이 ${a.region} (${a.road})으로 설정되었습니다.`);
    });
  });
}

// ==========================================================================
// MODE SWITCHER (비교 견적 ↔ 중고 · 신품 장터)
// ==========================================================================
function setMode(mode) {
  state.mode = mode;
  const seg = document.getElementById("mainModeSegmented");
  seg.dataset.active = mode;
  seg.querySelectorAll("[data-mode]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.mode === mode));
  });

  const qPanel = document.getElementById("quoteWorkspace");
  const mPanel = document.getElementById("marketWorkspace");
  qPanel.hidden = mode !== "quote";
  mPanel.hidden = mode !== "market";

  if (window.fhRecalibrateHero) {
    if (mode === "market") {
      window.fhRecalibrateHero(
        0.64,
        0.52,
        "MARKETPLACE · VERIFIED SAFE TRADE",
        "10만 원 이하 홈짐 입문품부터 B2B 폐업 일괄까지 직거래",
        "ESCROW 3% · SAFE PAY"
      );
      renderMarket();
    } else {
      window.fhRecalibrateHero(
        0.56,
        0.46,
        "SPEC CALIBRATION · 9 CATEGORIES",
        "상업용 풀세팅부터 홈짐 1대까지 규격 기반 비교",
        `${state.region} · 38PY`
      );
    }
  }
}

// ==========================================================================
// ALL MENU DRAWER (3-line Comprehensive Navigation — Turn 12)
// ==========================================================================
function openAllMenuDrawer() {
  const html = `
    <div style="padding:14px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);display:flex;justify-content:space-between;align-items:center;gap:10px;">
      <div>
        <div style="font-size:0.78rem;color:var(--color-muted);">현재 설정 지역</div>
        <strong>${state.region}</strong>
      </div>
      <button type="button" class="btn btn--secondary btn--sm" id="drChangeRegion">주소 변경</button>
    </div>

    <div style="display:grid;gap:8px;">
      <strong style="font-size:0.9rem;">고객 바로가기</strong>
      <button type="button" class="btn btn--primary" id="drQuote">1분 맞춤 비교 견적 요청</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" class="btn btn--secondary btn--sm" id="drInbox">내 견적함 (${state.inboxQuotes.length})</button>
        <button type="button" class="btn btn--secondary btn--sm" id="drWish">찜목록 (${state.wishlist.size})</button>
        <button type="button" class="btn btn--secondary btn--sm" id="drSim">평수·예산 계산기</button>
        <button type="button" class="btn btn--secondary btn--sm" id="drMarket">중고·신품 장터</button>
      </div>
    </div>

    <div style="display:grid;gap:8px;">
      <strong style="font-size:0.9rem;">9대 품목 카테고리</strong>
      <div class="filter-pills">
        ${CATEGORIES.map((c) => `<button type="button" class="chip-btn" data-dr-cat="${c.id}">${c.name}</button>`).join("")}
      </div>
    </div>

    <div style="display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--color-rule);">
      <strong style="font-size:0.9rem;">파트너 전용 메뉴</strong>
      <button type="button" class="btn btn--secondary btn--sm" id="drPartnerJoin">파트너 무료 입점 · 혜택 안내</button>
      <button type="button" class="btn btn--secondary btn--sm" id="drPartnerLogin">판매자 3초 로그인 · 10초 자동 견적 체험</button>
    </div>
  `;
  openDrawer("피트니스허브 전체 메뉴", html);

  document.getElementById("drChangeRegion").addEventListener("click", () => { closeDrawer(); openModal("regionModal"); });
  document.getElementById("drQuote").addEventListener("click", () => { closeDrawer(); openQuoteWizard(); });
  document.getElementById("drInbox").addEventListener("click", () => { closeDrawer(); openInboxModal(); });
  document.getElementById("drWish").addEventListener("click", () => { openWishlistDrawer(); });
  document.getElementById("drSim").addEventListener("click", () => {
    closeDrawer();
    setMode("quote");
    document.getElementById("simulator").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("drMarket").addEventListener("click", () => {
    closeDrawer();
    setMode("market");
    document.getElementById("marketWorkspace").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("drPartnerJoin").addEventListener("click", () => { closeDrawer(); openPartnerJoinModal(); });
  document.getElementById("drPartnerLogin").addEventListener("click", () => {
    closeDrawer();
    setAuthRole("partner");
    openModal("authModal");
  });
  document.getElementById("drawerBody").querySelectorAll("[data-dr-cat]").forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.drCat;
      closeDrawer();
      if (id === "relocate") {
        openQuoteWizard({ presetCategories: ["relocate"] });
        return;
      }
      state.activeCategory = id;
      setMode("quote");
      renderCategories();
      renderCatalogCategoryPills();
      renderCatalog();
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setAuthRole(role) {
  const seg = document.getElementById("authRoleSegmented");
  seg.dataset.active = role === "partner" ? "market" : "customer";
  seg.querySelectorAll("[data-auth-role]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.authRole === role));
  });
  document.getElementById("authRoleDesc").textContent =
    role === "partner"
      ? "아이디·비밀번호 없이 3초 만에 파트너 모드로 로그인해 10초 자동 합계 견적 발송을 체험합니다."
      : "가입한 지역을 기준으로 주변 파트너와 장터 매물을 바로 매칭해 드립니다.";
  seg.dataset.role = role;
}

// ==========================================================================
// LEGAL / POLICY INFO MODALS
// ==========================================================================
const LEGAL_DOCS = {
  terms: {
    title: "피트니스허브 이용약관 (요약)",
    body: "피트니스허브는 피트니스 기구·자재·시공 비교 견적 및 중고 직거래를 중개하는 통신판매중개 플랫폼입니다. 모든 견적 및 거래 계약의 당사자는 고객과 입점 파트너이며, 허위 매물·낚시 견적 적발 시 경고 2회 누적 파트너는 즉시 이용이 제한됩니다."
  },
  privacy: {
    title: "개인정보처리방침 (요약)",
    body: "견적 매칭과 알림톡 발송을 위해 성함 및 연락처를 최소한으로 수집합니다. 고객이 직접 상담을 확정하기 전까지 실제 전화번호는 파트너에게 노출되지 않으며, 050 안심번호로 보호됩니다. 마케팅 수신 동의는 선택 항목으로 분리 운영합니다."
  },
  safepay: {
    title: "안전결제(에스크로) 및 050 안심번호 안내",
    body: "장터 거래 시 안전결제(수수료 3% 투명 표시)를 선택하면 구매자가 실물 수령 및 작동 확인을 완료한 뒤 판매자에게 대금이 정산됩니다. 비교 견적 단계에서는 상담 확정 파트너에게만 050 안심번호가 발급됩니다."
  },
  fairness: {
    title: "동화스포츠 공정 중개 원칙",
    body: "운영사 편향 우려를 원천 차단하기 위해 피트니스허브는 독립 플랫폼 기준을 준수합니다. ① 타 입점사의 견적 단가 및 고객 DB 비열람 원칙 ② 공식 파트너·유료 광고 구좌의 명확한 구분 표기 ③ 계약 성사 수수료 0% 원칙을 공개적으로 약속합니다."
  },
  contract: {
    title: "표준 기구 납품 · A/S 계약 가이드",
    body: "상업용 기구 거래 분쟁 예방을 위해 ① 납품 모델·연식·수량 명세 ② 설치 층수·엘리베이터·사다리차 비용 귀속 ③ 프레임 및 소모품 무상 A/S 기간 ④ 잔금 지급 시점(설치 검수 완료 후)을 명시한 표준 계약서 체크리스트를 무료로 안내합니다."
  }
};

// ==========================================================================
// INITIALIZATION & EVENT WIRING
// ==========================================================================
function init() {
  // Populate selects
  const regionHtml = REGIONS.map((r) => `<option value="${r}">${r}</option>`).join("");
  ["qRegion", "authRegionSelect", "pjRegion", "mcRegion"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = regionHtml;
  });

  document.getElementById("qBudget").innerHTML = BUDGET_TIERS.map((b) => `<option value="${b}">${b}</option>`).join("");

  document.getElementById("regionQuickPills").innerHTML = REGIONS.map(
    (r) => `<button type="button" class="chip-btn" data-qregion="${r}">${r}</button>`
  ).join("");
  document.querySelectorAll("[data-qregion]").forEach((b) => {
    b.addEventListener("click", () => {
      state.region = b.dataset.qregion;
      state.addressLabel = `${state.region} (직접 선택)`;
      syncRegionUI();
      closeAllModals();
      showToast(`활동 지역이 ${state.region}으로 변경되었습니다.`);
    });
  });

  // Initial Renders
  initHeroCadCanvas();
  renderCategories();
  renderOfficialStrip();
  updateSimulator();
  renderSampleQuotes();
  renderPartners();
  renderCatalogCategoryPills();
  renderCatalog();
  renderMarket();
  renderAddressResults("");
  syncAuthUI();
  updateBadges();

  // Header & Hero Triggers
  ["headerRegionBtn", "heroRegionBtn", "partnersChangeRegionBtn", "mobileRegionBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => openModal("regionModal"));
  });

  document.getElementById("addressSearchInput")?.addEventListener("input", (e) => renderAddressResults(e.target.value));
  document.getElementById("geoLocateBtn")?.addEventListener("click", () => {
    state.region = "부산 · 경남";
    state.addressLabel = "부산 강서구 가락대로 1397번길 197 (현재 위치 기준)";
    syncRegionUI();
    closeAllModals();
    showToast("현재 위치 기준으로 부산 · 경남 권역이 설정되었습니다.");
  });

  document.getElementById("heroQuoteBtn")?.addEventListener("click", () => openQuoteWizard());
  document.getElementById("heroPartnerJoinBtn")?.addEventListener("click", () => openPartnerJoinModal("Pro"));
  document.getElementById("memberPartnerJoinBtn")?.addEventListener("click", () => openPartnerJoinModal("Pro"));
  document.getElementById("memberPartnerDemoBtn")?.addEventListener("click", () => {
    setAuthRole("partner");
    openModal("authModal");
  });

  document.querySelectorAll("[data-open-partner]").forEach((btn) => {
    btn.addEventListener("click", () => openPartnerJoinModal(btn.dataset.openPartner));
  });

  // Global Search (works seamlessly in BOTH Quote & Market modes!)
  const searchInput = document.getElementById("globalSearchInput");
  searchInput?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    if (state.mode === "market") {
      renderMarket();
    } else {
      renderPartners();
      renderCatalog();
    }
  });
  document.getElementById("heroSearchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const targetId = state.mode === "market" ? "marketWorkspace" : "catalog";
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  });

  // Quick Search Hashtag Pills (TRATAC-style instant search)
  document.querySelectorAll("#heroQuickTags [data-qtag]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kw = btn.dataset.qtag;
      if (searchInput) searchInput.value = kw;
      state.searchQuery = kw;
      if (state.mode === "market") {
        renderMarket();
        document.getElementById("marketWorkspace")?.scrollIntoView({ behavior: "smooth" });
      } else {
        renderPartners();
        renderCatalog();
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      }
      showToast(`'${kw}' 기준으로 검색 결과를 필터링했습니다.`);
    });
  });

  // ServeQ-style B2B Deep Navy Quickbar Actions
  document.querySelectorAll("[data-qjump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.qjump;
      if (target === "relocate") {
        openQuoteWizard({ presetCategories: ["relocate"] });
        return;
      }
      if (state.mode !== "quote") setMode("quote");
      if (target === "simulator") document.getElementById("simulator")?.scrollIntoView({ behavior: "smooth" });
      if (target === "samples") document.getElementById("samples")?.scrollIntoView({ behavior: "smooth" });
      if (target === "flooring") {
        state.activeCategory = "flooring";
        renderCategories();
        renderCatalogCategoryPills();
        renderCatalog();
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      }
      if (target === "s2b") {
        state.partnerFilter = "s2b";
        document.querySelectorAll("#partnerFilterPills [data-pfilter]").forEach((b) => b.classList.toggle("is-active", b.dataset.pfilter === "s2b"));
        renderPartners();
        document.getElementById("partners")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Main Mode Switcher
  document.querySelectorAll("#mainModeSegmented [data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  // Simulator Controls
  document.querySelectorAll("#simModeSegmented [data-sim-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.simMode = btn.dataset.simMode;
      const seg = document.getElementById("simModeSegmented");
      seg.dataset.active = state.simMode;
      seg.querySelectorAll("[data-sim-mode]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.simMode === state.simMode)));
      document.getElementById("simAreaControl").hidden = state.simMode !== "area";
      document.getElementById("simBudgetControl").hidden = state.simMode !== "budget";
      updateSimulator();
    });
  });

  document.querySelectorAll("#simSpaceTypes [data-space]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.simSpace = btn.dataset.space;
      document.querySelectorAll("#simSpaceTypes [data-space]").forEach((b) => b.classList.toggle("is-active", b === btn));
      updateSimulator();
    });
  });

  document.getElementById("simAreaRange")?.addEventListener("input", (e) => {
    state.simArea = Number(e.target.value);
    updateSimulator();
  });
  document.getElementById("simBudgetRange")?.addEventListener("input", (e) => {
    state.simBudget = Number(e.target.value);
    updateSimulator();
  });

  document.getElementById("simApplyQuoteBtn")?.addEventListener("click", () => {
    const prof = SPACE_PROFILES[state.simSpace];
    const estMan = state.simMode === "area" ? state.simArea * prof.costPerPy : state.simBudget;
    const area = state.simMode === "area" ? state.simArea : Math.round(state.simBudget / prof.costPerPy);
    openQuoteWizard({
      budget: mapBudgetToTier(estMan),
      area: `${area}평`,
      detail: `[평수·예산 시뮬레이터 연동] ${area}평 ${prof.name} 기준 비교 견적 요청 (예상 ${fmtMan(estMan)})`
    });
  });

  // Partner & Market Filter Pills
  document.querySelectorAll("#partnerFilterPills [data-pfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.partnerFilter = btn.dataset.pfilter;
      document.querySelectorAll("#partnerFilterPills [data-pfilter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPartners();
    });
  });

  document.querySelectorAll("#marketFilterPills [data-mfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.marketFilter = btn.dataset.mfilter;
      document.querySelectorAll("#marketFilterPills [data-mfilter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderMarket();
    });
  });

  // Compare Tray Actions
  document.getElementById("compareClearBtn")?.addEventListener("click", () => {
    state.compareIds = [];
    renderCatalog();
    renderCompareTray();
  });
  document.getElementById("compareOpenModalBtn")?.addEventListener("click", openCompareModal);

  // Sample Quote Modal Actions
  document.getElementById("samplePrintBtn")?.addEventListener("click", () => window.print());
  document.getElementById("sampleApplyBtn")?.addEventListener("click", () => applySampleToQuote(state.activeSampleId));

  // Quote Wizard Navigation
  document.getElementById("quoteNextBtn")?.addEventListener("click", () => {
    saveQuoteDraft();
    state.quoteStep = Math.min(4, state.quoteStep + 1);
    syncQuoteStepUI();
  });
  document.getElementById("quotePrevBtn")?.addEventListener("click", () => {
    state.quoteStep = Math.max(1, state.quoteStep - 1);
    syncQuoteStepUI();
  });
  document.getElementById("quoteSubmitBtn")?.addEventListener("click", submitQuoteWizard);
  document.getElementById("qSiteFile")?.addEventListener("change", (e) => {
    const cnt = e.target.files?.length || 0;
    document.getElementById("qSiteFileStatus").textContent = cnt ? `첨부 완료: 파일 ${cnt}건 선택됨` : "도면이나 빈 상가 사진을 올리면 훨씬 정확한 견적이 도착합니다.";
  });

  // Inbox, Wishlist, All Menu, Auth
  document.getElementById("inboxOpenBtn")?.addEventListener("click", openInboxModal);
  document.getElementById("mobileInboxBtn")?.addEventListener("click", openInboxModal);
  document.getElementById("inboxPrintPdfBtn")?.addEventListener("click", () => window.print());
  document.getElementById("wishlistOpenBtn")?.addEventListener("click", openWishlistDrawer);
  document.getElementById("allMenuOpenBtn")?.addEventListener("click", openAllMenuDrawer);
  document.getElementById("drawerCloseBtn")?.addEventListener("click", closeDrawer);

  document.getElementById("mobilePrimaryBtn")?.addEventListener("click", () => {
    if (state.user?.role === "partner") openPartnerCenter();
    else openQuoteWizard();
  });

  document.getElementById("authTriggerBtn")?.addEventListener("click", () => {
    setAuthRole("customer");
    openModal("authModal");
  });
  document.getElementById("partnerCenterHeaderBtn")?.addEventListener("click", openPartnerCenter);
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    state.user = null;
    syncAuthUI();
    showToast("로그아웃되었습니다.");
  });

  document.querySelectorAll("#authRoleSegmented [data-auth-role]").forEach((b) => {
    b.addEventListener("click", () => setAuthRole(b.dataset.authRole));
  });
  document.getElementById("kakaoLoginBtn")?.addEventListener("click", () => {
    const role = document.getElementById("authRoleSegmented").dataset.role || "customer";
    loginAs(role, "카카오");
  });
  document.getElementById("googleLoginBtn")?.addEventListener("click", () => {
    const role = document.getElementById("authRoleSegmented").dataset.role || "customer";
    loginAs(role, "구글");
  });

  // Partner Join Form (Turn 35 exact details)
  document.getElementById("verifyBizBtn")?.addEventListener("click", () => {
    const val = document.getElementById("pjBizNo").value.trim();
    const out = document.getElementById("bizVerifyResult");
    if (val.length < 8) {
      out.textContent = "유효한 사업자등록번호 10자리를 입력해 주세요.";
      out.style.color = "var(--color-danger)";
    } else {
      out.textContent = "국세청 정상 영업 사업자 확인 완료 (체험 검증)";
      out.style.color = "var(--color-verify)";
    }
  });

  document.getElementById("pjShowroomCheck")?.addEventListener("change", (e) => {
    document.getElementById("pjShowroomFields").hidden = !e.target.checked;
  });

  document.getElementById("partnerJoinSubmitBtn")?.addEventListener("click", () => {
    const company = document.getElementById("pjCompany").value.trim();
    if (!company) {
      showToast("업체명을 입력해 주세요.");
      document.getElementById("pjCompany").focus();
      return;
    }
    const tierRaw = document.getElementById("pjTier").value;
    const region = document.getElementById("pjRegion").value;
    const cats = Array.from(document.querySelectorAll('#partnerJoinCatChecks input[name="pjCat"]:checked')).map((i) => i.value);
    const hasShowroom = document.getElementById("pjShowroomCheck").checked;
    const srAddr = document.getElementById("pjShowroomAddr").value.trim();
    const srHours = document.getElementById("pjShowroomHours").value.trim();
    const desc = document.getElementById("pjDesc").value.trim() || "피트니스허브 신규 입점 검증 파트너입니다.";

    state.partners.unshift({
      id: `p-new-${Date.now()}`,
      name: company,
      tier: tierRaw === "Premium" ? "official" : tierRaw === "Pro" ? "pro" : "basic",
      tierLabel: tierRaw === "Premium" ? "공식 파트너" : tierRaw === "Pro" ? "PRO 파트너" : "일반 파트너",
      region,
      nationwide: tierRaw !== "Basic",
      address: srAddr || `${region} 신규 등록 파트너`,
      categories: cats.length ? cats : ["new"],
      s2b: false,
      showroom: hasShowroom,
      showroomInfo: hasShowroom ? `${srHours || "운영시간 문의"} (${srAddr || region})` : "",
      desc,
      ratings: { price: "5.0", install: "5.0", as: "5.0" },
      tags: [
        ...cats.slice(0, 2).map((cid) => CATEGORIES.find((x) => x.id === cid)?.name || cid),
        ...(hasShowroom ? ["전시장 체험 가능"] : [])
      ]
    });

    closeAllModals();
    renderPartners();
    showToast(`${company} 파트너 입점이 완료되어 목록에 바로 반영되었습니다.`);
    document.getElementById("partners")?.scrollIntoView({ behavior: "smooth" });
  });

  // Marketplace Actions: Create, Price Guide, Multi-photo preview, My Sales, Keyword Alert
  document.getElementById("marketCreateOpenBtn")?.addEventListener("click", () => openModal("marketCreateModal"));
  document.getElementById("mySalesOpenBtn")?.addEventListener("click", () => {
    renderMySalesModal();
    openModal("mySalesModal");
  });
  document.getElementById("keywordAlertOpenBtn")?.addEventListener("click", () => {
    document.getElementById("infoModalTitle").textContent = "장터 키워드 알림 등록";
    document.getElementById("infoModalBody").innerHTML = `
      <p style="color:var(--color-ink-2);">원하시는 기구명(예: 컨셉2 로잉, 우레탄 덤벨, 필라테스 리포머)을 등록하면 조건에 맞는 매물이 올라올 때 바로 알려드립니다.</p>
      <div class="field"><label for="kwInput">알림 키워드</label><input type="text" id="kwInput" placeholder="예: 범퍼플레이트, 25T 고무매트"></div>
      <button type="button" class="btn btn--primary" id="kwSaveBtn">키워드 알림 저장</button>
    `;
    openModal("infoModal");
    document.getElementById("kwSaveBtn").addEventListener("click", () => {
      const kw = document.getElementById("kwInput").value.trim();
      if (!kw) return;
      closeAllModals();
      showToast(`'${kw}' 키워드 알림이 등록되었습니다.`);
    });
  });

  document.getElementById("mcTitle")?.addEventListener("input", (e) => {
    const val = e.target.value;
    const hit = MARKET_PRICE_GUIDES.find((g) => val.includes(g.keyword));
    document.getElementById("mcPriceGuide").textContent = hit ? `참고 중고 시세 안내: ${hit.range}` : "";
  });

  document.getElementById("mcPhotos")?.addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    const wrap = document.getElementById("mcPhotoPreview");
    wrap.innerHTML = "";
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement("img");
        img.src = reader.result;
        img.alt = "첨부 사진 미리보기";
        img.style.cssText = "width:68px;height:68px;object-fit:cover;border-radius:6px;border:1px solid var(--color-rule);";
        wrap.appendChild(img);
      };
      reader.readAsDataURL(f);
    });
  });

  document.getElementById("marketCreateSubmitBtn")?.addEventListener("click", () => {
    const title = document.getElementById("mcTitle").value.trim();
    const price = Number(document.getElementById("mcPrice").value || 0);
    if (!title || price < 1000) {
      showToast("상품명과 판매 희망가를 입력해 주세요.");
      return;
    }
    const id = `mk-user-${Date.now()}`;
    const previewImg = document.querySelector("#mcPhotoPreview img")?.src || "assets/equipment-detail.jpg";
    const newItem = {
      id,
      title,
      price,
      region: document.getElementById("mcRegion").value,
      filter: [price <= 100000 ? "under10" : "personal", "personal"],
      sellerType: "개인 중고",
      sellerName: state.user?.name || "신규 판매자",
      manner: "5.0",
      year: document.getElementById("mcYear").value.trim() || "연식 미기재",
      transport: document.getElementById("mcTransport").value,
      taxInvoice: document.getElementById("mcTax").checked,
      safePay: document.getElementById("mcSafe").checked,
      bulkDiscount: document.getElementById("mcBulk").checked,
      status: "판매중",
      img: previewImg,
      desc: document.getElementById("mcDesc").value.trim() || "상태 양호합니다. 채팅으로 편하게 문의 주세요."
    };
    state.marketItems.unshift(newItem);
    state.mySalesIds.unshift(id);
    closeAllModals();
    setMode("market");
    renderMarket();
    showToast("장터에 매물이 등록되었습니다. '내 판매 관리'에서 끌올·가격 수정이 가능합니다.");
  });

  // Footer & Legal Actions
  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.action;
      if (act === "open-quote") openQuoteWizard();
      if (act === "switch-market") {
        setMode("market");
        document.getElementById("marketWorkspace")?.scrollIntoView({ behavior: "smooth" });
      }
      if (act === "open-partner-join") openPartnerJoinModal("Pro");
      if (act === "open-auth-partner") {
        setAuthRole("partner");
        openModal("authModal");
      }
    });
  });

  document.querySelectorAll("[data-legal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const doc = LEGAL_DOCS[btn.dataset.legal];
      if (!doc) return;
      document.getElementById("infoModalTitle").textContent = doc.title;
      document.getElementById("infoModalBody").innerHTML = `<p style="line-height:1.7;color:var(--color-ink-2);">${doc.body}</p>`;
      openModal("infoModal");
    });
  });

  document.getElementById("footerPhoneBtn")?.addEventListener("click", () => {
    document.getElementById("infoModalTitle").textContent = "피트니스허브 전화 무료 상담 안내";
    document.getElementById("infoModalBody").innerHTML = `
      <p style="color:var(--color-ink-2);">창업 예산 설계, 파트너 입점, 관공서 S2B 납품 절차가 궁금하시면 운영 시간 내 편하게 문의해 주세요.</p>
      <div style="padding:14px;border-radius:var(--radius-md);background:var(--color-paper);border:1px solid var(--color-rule);">
        <div style="font-size:0.84rem;color:var(--color-muted);">동화스포츠 피트니스허브 운영팀</div>
        <div class="mono" style="font-size:1.25rem;font-weight:800;margin-top:4px;">평일 09:00 ~ 18:00</div>
        <div style="font-size:0.84rem;color:var(--color-ink-2);margin-top:4px;">부산광역시 강서구 가락대로 1397번길 197 (대표번호 연결 예정)</div>
      </div>
    `;
    openModal("infoModal");
  });

  document.getElementById("footerKakaoBtn")?.addEventListener("click", () => {
    showToast("카카오톡 1:1 공식 채널 연결 예정입니다. (실서버 연동 시 즉시 활성화)");
  });

  // Global Modal Close & Escape Key
  document.querySelectorAll("[data-close-modal]").forEach((btn) => btn.addEventListener("click", closeAllModals));
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m) closeAllModals();
    });
  });
  document.getElementById("rightDrawer")?.addEventListener("click", (e) => {
    if (e.target.id === "rightDrawer") closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });
}

document.addEventListener("DOMContentLoaded", init);
