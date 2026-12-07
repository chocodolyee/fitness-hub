import {
  LEAD_DISPATCH_CONFIG,
  REGIONS,
  ADDRESS_DIRECTORY,
  BUDGET_TIERS,
  CATEGORIES,
  HERO_BANNERS,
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
  activeSampleId: null
};

const fmtWon = (n) => `${Number(n || 0).toLocaleString("ko-KR")}원`;
const fmtMan = (man) => (man >= 10000 ? `${(man / 10000).toFixed(1)}억 원` : `${Math.round(man).toLocaleString("ko-KR")}만 원`);

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeImgSrc = (src) => {
  const s = String(src || "");
  if (/^assets\/[a-zA-Z0-9._/-]+$/.test(s)) return s;
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s)) return s;
  return "assets/equipment-detail.jpg";
};

function copyPlainText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => showToast(successMsg));
  } else {
    showToast(successMsg);
  }
}

function printActiveModal() {
  document.body.classList.add("is-printing-modal");
  const cleanup = () => {
    document.body.classList.remove("is-printing-modal");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.print();
  setTimeout(cleanup, 1200);
}

// 1단계 관리자 실시간 알림 발송기 (Google Apps Script / Formspree / Webhook 자동 지원)
async function dispatchAdminLead(leadType, payload) {
  const envelope = {
    leadType,
    submittedAt: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    pageUrl: window.location.href,
    ...payload
  };

  // Always keep a local audit log for demo/testing visibility
  const prevLog = safeStorage.get("fh_admin_lead_log", []);
  safeStorage.set("fh_admin_lead_log", [envelope, ...prevLog].slice(0, 50));

  const url = (LEAD_DISPATCH_CONFIG?.webhookUrl || "").trim();
  if (!url) return { sent: false, mode: "demo" };

  try {
    const isAppsScript = url.includes("script.google.com");
    await fetch(url, {
      method: "POST",
      mode: isAppsScript ? "no-cors" : "cors",
      headers: { "Content-Type": isAppsScript ? "text/plain;charset=utf-8" : "application/json" },
      body: JSON.stringify(envelope)
    });
    return { sent: true, mode: "live" };
  } catch (err) {
    console.warn("Admin lead webhook dispatch failed:", err);
    return { sent: false, mode: "error" };
  }
}

function openSimpleInquiryModal() {
  document.getElementById("infoModalTitle").textContent = "1:1 간편 문의 남기기";
  document.getElementById("infoModalBody").innerHTML = `
    <p style="color:var(--color-ink-2);line-height:1.6;">전화 부담 없이 궁금한 점을 편하게 남겨주세요. 피트니스허브 운영팀이 확인 후 원하시는 연락처(카톡·문자·이메일)로 회신드립니다.</p>
    <form id="simpleInquiryForm" style="display:grid;gap:12px;">
      <div class="field">
        <label for="inqName">성함 또는 업체명 *</label>
        <input type="text" id="inqName" placeholder="예: 김대표 / 강남 PT샵 준비중" required maxlength="40">
      </div>
      <div class="field">
        <label for="inqContact">회신받을 연락처 또는 이메일 *</label>
        <input type="text" id="inqContact" placeholder="예: 010-0000-0000 또는 카톡 ID / 이메일" required maxlength="60">
      </div>
      <div class="field">
        <label for="inqType">문의 분류</label>
        <select id="inqType">
          <option value="창업·기구 견적 문의">창업·기구 견적 문의</option>
          <option value="파트너 입점·멤버십 문의">파트너 입점·멤버십 문의</option>
          <option value="관공서·학교 S2B 납품 문의">관공서·학교 S2B 납품 문의</option>
          <option value="기타 일반 문의">기타 일반 문의</option>
        </select>
      </div>
      <div class="field">
        <label for="inqMsg">문의 내용 *</label>
        <textarea id="inqMsg" rows="4" placeholder="궁금하신 내용을 자유롭게 적어주세요. (예: 40평 PT샵 바닥재+기구 예산, 파트너 입점 절차 등)" required maxlength="800"></textarea>
      </div>
      <button type="submit" class="btn btn--primary" id="simpleInquirySubmitBtn">문의 남기기 (무료)</button>
    </form>
  `;
  openModal("infoModal");
  document.getElementById("simpleInquiryForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("inqName").value.trim();
    const contact = document.getElementById("inqContact").value.trim();
    const type = document.getElementById("inqType").value;
    const msg = document.getElementById("inqMsg").value.trim();
    if (!name || !contact || !msg) {
      showToast("성함, 회신받을 연락처, 문의 내용을 모두 입력해 주세요.");
      return;
    }
    const btn = document.getElementById("simpleInquirySubmitBtn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "접수 중...";
    }
    await dispatchAdminLead("1:1 간편 문의", {
      customerName: name,
      contact,
      inquiryType: type,
      message: msg
    });
    closeAllModals();
    showToast("1:1 문의가 정상 접수되었습니다! 운영팀 확인 후 빠르게 회신드리겠습니다.");
  });
}

function openKakaoConsultModal() {
  const kakaoUrl = (LEAD_DISPATCH_CONFIG?.kakaoOpenChatUrl || "").trim();
  if (kakaoUrl) {
    window.open(kakaoUrl, "_blank", "noopener,noreferrer");
    return;
  }
  document.getElementById("infoModalTitle").textContent = "카카오톡 1:1 간편 문의 안내";
  document.getElementById("infoModalBody").innerHTML = `
    <p style="color:var(--color-ink-2);line-height:1.65;">처음 창업하거나 기구 고르기 막막할 때 편하게 채팅으로 물어보세요. 운영팀 카카오 오픈채팅/채널 연결 전에는 아래 1분 무료 비교 견적으로 바로 접수하실 수 있습니다.</p>
    <div style="padding:14px;border-radius:var(--radius-md);background:var(--color-paper-2);border:1px solid var(--color-rule);">
      <div style="font-size:0.84rem;color:var(--color-muted);">빠른 상담 안내</div>
      <div style="font-weight:800;margin-top:4px;">${esc(LEAD_DISPATCH_CONFIG?.supportHours || "평일 09:00 ~ 18:00 · 점심 12:00 ~ 13:00")}</div>
      <div style="font-size:0.85rem;color:var(--color-ink-2);margin-top:4px;">지금 바로 비교 견적이 필요하시면 아래 1분 무료 견적을 이용하세요.</div>
    </div>
    <button type="button" class="btn btn--primary" id="floatKakaoToQuote">1분 무료 비교 견적 바로 작성하기</button>
  `;
  openModal("infoModal");
  document.getElementById("floatKakaoToQuote")?.addEventListener("click", () => {
    closeAllModals();
    openQuoteWizard();
  });
}

function openContractChecklistModal() {
  const doc = LEGAL_DOCS.contract;
  document.getElementById("infoModalTitle").textContent = doc.title;
  document.getElementById("infoModalBody").innerHTML = doc.html || `<p style="line-height:1.7;color:var(--color-ink-2);">${doc.body}</p>`;
  openModal("infoModal");
}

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
// MODAL & DRAWER MANAGEMENT (With Inert Isolation & Focus Trap/Restore)
// ==========================================================================
let lastFocusedEl = null;

function getFocusableElements(container) {
  return Array.from(
    container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.closest("[hidden]") && el.offsetParent !== null);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (!document.querySelector(".modal-backdrop.is-open, .drawer-backdrop.is-open")) {
    lastFocusedEl = document.activeElement;
  }
  el.inert = false;
  el.setAttribute("aria-hidden", "false");
  el.classList.add("is-open");
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => {
    const focusables = getFocusableElements(el);
    (focusables[0] || el.querySelector(".modal-close"))?.focus();
  });
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => {
    m.classList.remove("is-open");
    m.inert = true;
    m.setAttribute("aria-hidden", "true");
  });
  closeDrawer(false);
  document.body.style.overflow = "";
  if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
    const toFocus = lastFocusedEl;
    lastFocusedEl = null;
    toFocus.focus();
  }
}

function openDrawer(title, html) {
  const bd = document.getElementById("rightDrawer");
  if (!bd) return;
  if (!document.querySelector(".modal-backdrop.is-open, .drawer-backdrop.is-open")) {
    lastFocusedEl = document.activeElement;
  }
  document.getElementById("drawerTitle").textContent = title;
  document.getElementById("drawerBody").innerHTML = html;
  bd.inert = false;
  bd.classList.add("is-open");
  bd.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => {
    const focusables = getFocusableElements(bd);
    (focusables[0] || document.getElementById("drawerCloseBtn"))?.focus();
  });
}

function closeDrawer(restoreFocus = true) {
  const bd = document.getElementById("rightDrawer");
  if (!bd) return;
  bd.classList.remove("is-open");
  bd.inert = true;
  bd.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal-backdrop.is-open")) {
    document.body.style.overflow = "";
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      const toFocus = lastFocusedEl;
      lastFocusedEl = null;
      toFocus.focus();
    }
  }
}

// ==========================================================================
// PREMIUM BRAND ROLLING BANNER + UNIVERSAL ACCESSIBILITY + MOTION SYSTEM
// ==========================================================================
function renderPartnerIdentityHtml(p, context = "card") {
  if (!p) return "";
  const canLogo = p.tier !== "basic";
  const useLogo = canLogo && p.logoMode === "logo" && (p.logoImg || p.logoSvg);
  const logoInner = p.logoImg
    ? `<img src="${safeImgSrc(p.logoImg)}" alt="${esc(p.name)} 로고">`
    : (p.logoSvg || "");

  if (context === "quote") {
    if (useLogo) {
      return `<div class="quote-partner-logo" title="${esc(p.name)}">${logoInner}</div><div style="font-size:0.78rem;color:var(--color-muted);">${esc(p.name)} · ${esc(p.tierLabel)}</div>`;
    }
    return `<strong>${esc(p.name)}</strong><div style="font-size:0.78rem;color:var(--color-muted);margin-top:2px;">${esc(p.tierLabel)}</div>`;
  }

  if (useLogo) {
    return `<div class="partner-brand-logo" title="${esc(p.name)}">${logoInner}<span class="sr-only">${esc(p.name)}</span></div>`;
  }
  const mono = esc(p.monogram || p.name.replace(/\s+/g, "").slice(0, 2));
  return `<div class="partner-identity"><span class="partner-monogram" aria-hidden="true">${mono}</span><h3 class="partner-card__name">${esc(p.name)}</h3></div>`;
}

function openPartnerShowroomModal(partnerId) {
  const partner = state.partners.find((p) => p.id === partnerId);
  if (!partner) return;
  document.getElementById("infoModalTitle").textContent = `${partner.name} — 전시장 방문 체험 예약`;
  document.getElementById("infoModalBody").innerHTML = `
    <div style="padding:14px;background:var(--color-paper-2);border-radius:var(--radius-md);border:1px solid var(--color-rule);">
      <strong>전시장 위치</strong><p style="margin-top:4px;color:var(--color-ink-2);">${esc(partner.address)}</p>
      <strong style="display:block;margin-top:10px;">운영 안내</strong><p style="margin-top:4px;color:var(--color-ink-2);">${esc(partner.showroomInfo || "사전 예약 후 방문 가능")}</p>
    </div>
    <div class="form-grid">
      <div class="field"><label for="bsSrDate">방문 희망일</label><input type="date" id="bsSrDate"></div>
      <div class="field"><label for="bsSrPhone">예약 확인 연락처</label><input type="tel" id="bsSrPhone" placeholder="010-0000-0000"></div>
    </div>
    <button type="button" class="btn btn--primary" id="bsSrConfirm">전시장 방문 예약 신청</button>
  `;
  openModal("infoModal");
  document.getElementById("bsSrConfirm")?.addEventListener("click", () => {
    closeAllModals();
    showToast(`${partner.name} 전시장 방문 예약 요청이 접수되었습니다.`);
  });
}

function openPartnerDossierModal(partnerId) {
  const partner = state.partners.find((p) => p.id === partnerId);
  if (!partner) return;
  const matchedProducts = PRODUCTS.filter((prd) => prd.brand === partner.name).slice(0, 3);
  const docs = partner.docs || ["세금계산서 발행 가능"];
  document.getElementById("infoModalTitle").textContent = `${partner.name} — 사업자 검증 프로필`;
  document.getElementById("infoModalBody").innerHTML = `
    <div class="partner-creds">
      <span>✓ ${esc(partner.bizYears || "사업자 검수 완료")}</span>
      <span>✓ ${esc(partner.installMode || "전문 배송·설치")}</span>
      <span>✓ ${esc(partner.asSla || "A/S 지원")}</span>
    </div>
    <p style="color:var(--color-ink-2);line-height:1.65;">${esc(partner.desc)}</p>
    <div style="padding:14px;border-radius:var(--radius-md);background:var(--color-paper-2);border:1px solid var(--color-rule);display:grid;gap:8px;">
      <div><strong>활동 권역 · 주소:</strong> <span style="color:var(--color-ink-2);">${esc(partner.region)} · ${esc(partner.address)}</span></div>
      ${partner.showroom ? `<div><strong>오프라인 전시장:</strong> <span style="color:var(--color-ink-2);">${esc(partner.showroomInfo)}</span></div>` : ""}
      <div><strong>지원 서류 · 혜택:</strong> <div class="partner-badges" style="margin-top:6px;">${docs.map((d) => `<span class="meta-chip meta-chip--verify">${esc(d)}</span>`).join("")}</div></div>
    </div>
    ${matchedProducts.length ? `
      <div>
        <strong style="display:block;margin-bottom:8px;">대표 취급 모델</strong>
        <div style="display:grid;gap:8px;">
          ${matchedProducts.map((m) => `
            <div style="padding:10px 12px;border:1px solid var(--color-rule);border-radius:var(--radius-sm);display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span>${esc(m.name)}</span>
              <strong class="mono">${fmtWon(m.price)}</strong>
            </div>
          `).join("")}
        </div>
      </div>
    ` : ""}
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn btn--primary" style="flex:1;" id="dossierQuoteBtn">이 파트너에게 1:1 견적 요청</button>
      ${partner.showroom ? `<button type="button" class="btn btn--secondary" id="dossierShowroomBtn">전시장 방문 예약</button>` : ""}
    </div>
  `;
  openModal("infoModal");
  document.getElementById("dossierQuoteBtn")?.addEventListener("click", () => {
    closeAllModals();
    openQuoteWizard({ targetPartner: partner.name, presetCategories: partner.categories.slice(0, 2) });
  });
  document.getElementById("dossierShowroomBtn")?.addEventListener("click", () => {
    openPartnerShowroomModal(partner.id);
  });
}

function initHeroBanner() {
  const root = document.getElementById("heroBannerCarousel");
  const viewport = document.getElementById("heroBannerViewport");
  const track = document.getElementById("heroBannerTrack");
  const tabsWrap = document.getElementById("heroBannerTabs");
  const counterEl = document.getElementById("heroBannerCounter");
  const prevBtn = document.getElementById("heroBannerPrev");
  const nextBtn = document.getElementById("heroBannerNext");
  const pauseBtn = document.getElementById("heroBannerPauseBtn");
  const pauseLabel = document.getElementById("heroBannerPauseLabel");
  if (!root || !viewport || !track || !tabsWrap || !HERO_BANNERS.length) return;

  const total = HERO_BANNERS.length;
  const DURATION = 6000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.style.setProperty("--banner-dur", `${DURATION}ms`);
  tabsWrap.style.setProperty("--banner-count", String(total));

  track.innerHTML = HERO_BANNERS.map((bn, idx) => {
    const titleHtml = esc(bn.title).replace(/\n/g, "<br>");
    const chipsHtml = bn.highlights.map((h) => `<span class="hero-slide__chip">${esc(h)}</span>`).join("");
    return `
      <article class="hero-slide${idx === 0 ? " is-active" : ""}" data-theme="${esc(bn.theme)}" data-slide-idx="${idx}" aria-roledescription="slide" aria-label="${idx + 1} / ${total} ${esc(bn.tabLabel)}">
        <div class="hero-slide__media">
          <img src="${safeImgSrc(bn.img)}" alt="${esc(bn.imgAlt)}" width="1376" height="768" draggable="false" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
          <div class="hero-slide__scrim" aria-hidden="true"></div>
        </div>
        <div class="hero-slide__content">
          <div class="hero-slide__meta">
            <span class="hero-slide__badge">${esc(bn.badge)}</span>
            <span class="hero-slide__hint">화살표나 아래 버튼으로 넘겨보세요</span>
          </div>
          <p class="hero-slide__title">${titleHtml}</p>
          <p class="hero-slide__desc">${esc(bn.desc)}</p>
          <div class="hero-slide__chips">${chipsHtml}</div>
          <div class="hero-slide__actions">
            <button type="button" class="btn btn--signal" data-banner-act="${esc(bn.primaryAction)}" data-banner-idx="${idx}">${esc(bn.primaryLabel)}</button>
            <button type="button" class="btn hero-slide__ghost-btn" data-banner-act="${esc(bn.secondaryAction)}" data-banner-idx="${idx}">${esc(bn.secondaryLabel)}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  tabsWrap.innerHTML = HERO_BANNERS.map((bn, idx) => `
    <button type="button" class="hero-banner__tab${idx === 0 ? " is-active" : ""}" role="tab" aria-selected="${idx === 0}" data-banner-tab="${idx}">
      <span class="hero-banner__tab-num">${String(idx + 1).padStart(2, "0")}</span>
      <span class="hero-banner__tab-name">${esc(bn.tabLabel)}</span>
      <span class="hero-banner__progress" aria-hidden="true"><span class="hero-banner__progress-fill"></span></span>
    </button>
  `).join("");

  let current = 0;
  let userPaused = reducedMotion;
  let hoverPaused = false;
  let offscreenPaused = false;
  let timerId = null;
  let remainingMs = DURATION;
  let timerStartedAt = 0;

  const isEffectivePaused = () => userPaused || hoverPaused || offscreenPaused || document.hidden;

  const syncPauseUI = () => {
    const paused = isEffectivePaused();
    root.classList.toggle("is-paused", paused);
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(userPaused));
      pauseBtn.setAttribute("aria-label", userPaused ? "자동 넘김 다시 시작" : "자동 넘김 일시정지");
      const iconPause = pauseBtn.querySelector(".icon-pause");
      const iconPlay = pauseBtn.querySelector(".icon-play");
      if (iconPause) iconPause.hidden = userPaused;
      if (iconPlay) iconPlay.hidden = !userPaused;
    }
    if (pauseLabel) pauseLabel.textContent = userPaused ? "자동 넘김" : "잠시 멈춤";
  };

  const pauseCountdown = () => {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
      const elapsed = performance.now() - timerStartedAt;
      remainingMs = Math.max(200, remainingMs - elapsed);
    }
  };

  const resumeCountdown = () => {
    if (isEffectivePaused()) {
      pauseCountdown();
      return;
    }
    if (timerId) return;
    timerStartedAt = performance.now();
    timerId = setTimeout(() => {
      timerId = null;
      goTo(current + 1);
    }, remainingMs);
  };

  const goTo = (nextIdx) => {
    clearTimeout(timerId);
    timerId = null;
    remainingMs = DURATION;
    current = ((nextIdx % total) + total) % total;
    track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;

    track.querySelectorAll(".hero-slide").forEach((el, idx) => {
      const active = idx === current;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", String(!active));
    });

    tabsWrap.querySelectorAll(".hero-banner__tab").forEach((tab, idx) => {
      const active = idx === current;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      const fill = tab.querySelector(".hero-banner__progress-fill");
      if (fill && active) {
        fill.style.animation = "none";
        void fill.offsetWidth;
        fill.style.animation = "";
      }
    });

    if (counterEl) counterEl.textContent = `${current + 1} / ${total}`;
    syncPauseUI();
    resumeCountdown();
  };

  prevBtn?.addEventListener("click", () => goTo(current - 1));
  nextBtn?.addEventListener("click", () => goTo(current + 1));

  tabsWrap.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-banner-tab]");
    if (!tab) return;
    goTo(Number(tab.dataset.bannerTab));
  });

  pauseBtn?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncPauseUI();
    resumeCountdown();
    showToast(userPaused ? "배너 자동 넘김을 멈췄습니다. 천천히 살펴보세요." : "배너 자동 넘김을 다시 시작합니다.");
  });

  // Pause gently while hovering or focusing inside carousel
  root.addEventListener("mouseenter", () => {
    hoverPaused = true;
    syncPauseUI();
    resumeCountdown();
  });
  root.addEventListener("mouseleave", () => {
    hoverPaused = false;
    syncPauseUI();
    resumeCountdown();
  });
  root.addEventListener("focusin", () => {
    hoverPaused = true;
    syncPauseUI();
    resumeCountdown();
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) {
      hoverPaused = false;
      syncPauseUI();
      resumeCountdown();
    }
  });

  // Keyboard navigation
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(current + 1);
    }
  });

  // Smooth Touch Swipe & Pointer Drag (without interfering with CTA button clicks)
  let dragStartX = 0;
  let dragDeltaX = 0;
  let isDragging = false;

  viewport.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a")) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragDeltaX = 0;
    track.classList.add("is-dragging");
    clearTimeout(timerId);
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    dragDeltaX = e.clientX - dragStartX;
    const width = viewport.clientWidth || 1;
    const pct = (dragDeltaX / width) * 100;
    track.style.transform = `translate3d(calc(-${current * 100}% + ${pct}%), 0, 0)`;
  });

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove("is-dragging");
    if (dragDeltaX < -45) goTo(current + 1);
    else if (dragDeltaX > 45) goTo(current - 1);
    else goTo(current);
  };
  const cancelDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    dragDeltaX = 0;
    track.classList.remove("is-dragging");
    goTo(current);
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", cancelDrag);

  // Banner CTA button delegation
  track.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-banner-act]");
    if (!btn) return;
    const bn = HERO_BANNERS[Number(btn.dataset.bannerIdx)];
    if (!bn) return;
    const act = btn.dataset.bannerAct;
    if (act === "quote") {
      openQuoteWizard({ targetPartner: bn.partnerName });
    } else if (act === "showroom" && bn.partnerId) {
      openPartnerShowroomModal(bn.partnerId);
    } else if (act === "simulator") {
      if (state.mode !== "quote") setMode("quote");
      document.getElementById("simulator")?.scrollIntoView({ behavior: "smooth" });
    } else if (act === "partner-join") {
      openPartnerJoinModal("Premium");
    } else if (act === "membership") {
      document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" });
    }
  });

  // Pause when browser tab hidden or scrolled offscreen
  document.addEventListener("visibilitychange", () => {
    syncPauseUI();
    resumeCountdown();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        offscreenPaused = !entries[0]?.isIntersecting;
        syncPauseUI();
        resumeCountdown();
      },
      { threshold: 0.15 }
    );
    io.observe(root);
  }

  goTo(0);
}

function initEasyGuideBar() {
  const wrap = document.getElementById("easyGuideBar");
  if (!wrap) return;
  const steps = Array.from(wrap.querySelectorAll("[data-guide-step]"));
  if (!steps.length) return;

  let activeIdx = 0;
  let paused = false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setStep = (idx) => {
    activeIdx = idx % steps.length;
    steps.forEach((btn, i) => btn.classList.toggle("is-active", i === activeIdx));
  };

  steps.forEach((btn, idx) => {
    btn.addEventListener("mouseenter", () => {
      paused = true;
      setStep(idx);
    });
    btn.addEventListener("focus", () => {
      paused = true;
      setStep(idx);
    });
    btn.addEventListener("click", () => {
      setStep(idx);
      if (idx === 0) {
        document.querySelector(".categories-band")?.scrollIntoView({ behavior: "smooth" });
        showToast("아래 9가지 분야 중 필요한 항목을 눌러보세요.");
      } else if (idx === 1) {
        openQuoteWizard();
      } else if (idx === 2) {
        openInboxModal();
      }
    });
  });

  wrap.addEventListener("mouseleave", () => {
    paused = false;
  });

  if (!reduced) {
    setInterval(() => {
      if (!paused && !document.hidden && !wrap.classList.contains("motion-paused")) {
        setStep(activeIdx + 1);
      }
    }, 3400);
  }
}

function initLargeTextToggle() {
  const btn = document.getElementById("largeTextToggleBtn");
  const label = document.getElementById("largeTextLabel");
  if (!btn) return;

  const apply = (on, notify = false) => {
    document.documentElement.classList.toggle("is-large-text", on);
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
    if (label) label.textContent = on ? "글자 보통" : "글자 크게";
    safeStorage.set("fh_large_text", on);
    if (notify) {
      showToast(on ? "큰 글씨 모드가 켜졌습니다. 편안하게 둘러보세요." : "기본 글자 크기로 돌아왔습니다.");
    }
  };

  apply(Boolean(safeStorage.get("fh_large_text", false)), false);
  btn.addEventListener("click", () => {
    const next = !document.documentElement.classList.contains("is-large-text");
    apply(next, true);
  });
}

function initFloatingConsultDock() {
  const dock = document.getElementById("floatingHelpDock");
  const trigger = document.getElementById("floatingHelpTrigger");
  const panel = document.getElementById("floatingHelpPanel");
  const closeBtn = document.getElementById("floatingHelpClose");
  const topBtn = document.getElementById("scrollTopBtn");
  if (!dock || !trigger || !panel) return;

  const setOpen = (open) => {
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  };

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });
  closeBtn?.addEventListener("click", () => setOpen(false));

  document.addEventListener("click", (e) => {
    if (!panel.hidden && !dock.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      setOpen(false);
      trigger.focus();
    }
  });

  panel.addEventListener("click", (e) => {
    const item = e.target.closest("[data-float-act]");
    if (!item) return;
    const act = item.dataset.floatAct;
    setOpen(false);
    if (act === "quote") {
      openQuoteWizard();
    } else if (act === "inquiry") {
      openSimpleInquiryModal();
    } else if (act === "kakao") {
      openKakaoConsultModal();
    }
  });

  if (topBtn) {
    const ringCircle = document.getElementById("scrollRingCircle");
    const CIRC = 125.66;
    const header = document.querySelector(".site-header");
    const navLinks = Array.from(document.querySelectorAll(".main-nav__link"));
    const spyTargets = navLinks
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.el);

    let scrollTicking = false;
    const syncScrollUI = () => {
      scrollTicking = false;
      const y = window.scrollY;
      topBtn.hidden = y < 420;
      if (header) header.classList.toggle("is-scrolled", y > 16);

      if (ringCircle) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, y / docH));
        ringCircle.style.strokeDashoffset = String(CIRC * (1 - pct));
      }

      if (spyTargets.length) {
        let activeLink = null;
        const probeY = y + 160;
        for (const item of spyTargets) {
          if (item.el.offsetParent !== null && item.el.offsetTop <= probeY) {
            activeLink = item.link;
          }
        }
        navLinks.forEach((a) => a.classList.toggle("is-active", a === activeLink));
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(syncScrollUI);
        }
      },
      { passive: true }
    );
    syncScrollUI();
    topBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function initBillingToggle() {
  const seg = document.getElementById("billingSegmented");
  if (!seg) return;
  const proNum = document.getElementById("proPriceNum");
  const premNum = document.getElementById("premPriceNum");
  const proUnit = document.getElementById("proPriceUnit");
  const premUnit = document.getElementById("premPriceUnit");

  let curPro = 4.9;
  let curPrem = 14.9;

  seg.querySelectorAll("[data-billing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.billing;
      seg.dataset.active = mode;
      seg.querySelectorAll("[data-billing]").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));

      const nextPro = mode === "annual" ? 4.1 : 4.9;
      const nextPrem = mode === "annual" ? 12.4 : 14.9;
      animateValue(proNum, curPro, nextPro, (v) => `${v.toFixed(1)}만 원`);
      animateValue(premNum, curPrem, nextPrem, (v) => `${v.toFixed(1)}만 원`);
      curPro = nextPro;
      curPrem = nextPrem;

      const unitTxt = mode === "annual" ? "/ 월 (연간 · 2개월 무료)" : "/ 월 (런칭 특가)";
      if (proUnit) proUnit.textContent = unitTxt;
      if (premUnit) premUnit.textContent = unitTxt;
    });
  });
}

function initMotionSystem() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window)) return;
  if (reduced) return;

  // Subtle architectural pointer sheen on dark focal surfaces (fine pointers only)
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".hero-deck__main, .brand-stage, .spotlight-card").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  // Progressive scroll-triggered reveal + tight staggered cascades (always visible without JS)
  const revealTargets = document.querySelectorAll(
    "[data-reveal], [data-stagger], .brand-showcase-section .brand-stage, .sim-grid, .samples-sheet"
  );
  if (!revealTargets.length) return;

  revealTargets.forEach((el) => {
    if (!el.hasAttribute("data-stagger")) el.setAttribute("data-reveal", "");
  });
  document.documentElement.classList.add("js-motion-ready");

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px -10px 0px" }
  );

  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add("is-revealed");
    } else {
      revealObserver.observe(el);
    }
  });
}

// Smooth number transition for simulator readouts
const simNumberAnims = new WeakMap();
function animateValue(el, fromVal, toVal, formatter) {
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || fromVal === toVal || !Number.isFinite(fromVal)) {
    el.textContent = formatter(toVal);
    return;
  }
  const prevRaf = simNumberAnims.get(el);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const start = performance.now();
  const dur = 260;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = fromVal + (toVal - fromVal) * eased;
    el.textContent = formatter(cur);
    if (t < 1) {
      simNumberAnims.set(el, requestAnimationFrame(step));
    } else {
      el.textContent = formatter(toVal);
      simNumberAnims.delete(el);
    }
  };
  simNumberAnims.set(el, requestAnimationFrame(step));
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
      syncUrlState();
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
    stage.classList.remove("is-switching");
    void stage.offsetWidth;
    stage.classList.add("is-switching");
    document.getElementById("bsTitle").textContent = data.title;
    const bsLogo = document.getElementById("bsLogo");
    if (bsLogo) {
      const pObj = data.partnerId ? state.partners.find((p) => p.id === data.partnerId) : null;
      if (pObj && pObj.logoMode === "logo" && (pObj.logoImg || pObj.logoSvg)) {
        bsLogo.hidden = false;
        bsLogo.innerHTML = pObj.logoImg
          ? `<img src="${safeImgSrc(pObj.logoImg)}" alt="${esc(pObj.name)} 공식 로고">`
          : pObj.logoSvg;
      } else {
        bsLogo.hidden = true;
        bsLogo.innerHTML = "";
      }
    }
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
    if (data.partnerId) {
      openPartnerShowroomModal(data.partnerId);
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

const CAD_CENTER_X = 384;
const CAD_WALL_Y = 40;
const CAD_BOUNDS = { minW: 240, maxW: 672, minH: 180, maxH: 360 };
const CAD_WALL_PRESETS = {
  wide:   { x: CAD_CENTER_X - 336, y: CAD_WALL_Y, w: 672, h: 348 },
  square: { x: CAD_CENTER_X - 180, y: CAD_WALL_Y, w: 360, h: 360 },
  tall:   { x: CAD_CENTER_X - 132, y: CAD_WALL_Y, w: 264, h: 360 }
};
const CAD_SNAP = 12;
const CAD_ZONE_STYLES = [
  { fill: "rgba(200, 64, 23, 0.22)", stroke: "#FF7A4D" },
  { fill: "rgba(240, 242, 245, 0.09)", stroke: "rgba(240, 242, 245, 0.50)" },
  { fill: "rgba(58, 123, 213, 0.18)", stroke: "#7CB3FF" },
  { fill: "rgba(13, 122, 88, 0.22)", stroke: "#2AE39F" }
];
const CAD_STAMP_DEFS = {
  // 웨이트 · 랙
  rack:       { cat: "weight",     label: "파워랙",       w: 58, h: 48, costMan: 260 },
  smith:      { cat: "weight",     label: "스미스머신",   w: 62, h: 46, costMan: 340 },
  cable:      { cat: "weight",     label: "듀얼 케이블",  w: 70, h: 40, costMan: 290 },
  legpress:   { cat: "weight",     label: "레그프레스",   w: 64, h: 40, costMan: 310 },
  chestpress: { cat: "weight",     label: "체스트프레스", w: 54, h: 42, costMan: 240 },
  latpull:    { cat: "weight",     label: "랫풀다운",     w: 56, h: 40, costMan: 220 },
  bench:      { cat: "weight",     label: "조절 벤치",    w: 48, h: 28, costMan: 45 },
  // 프리웨이트
  dumbbell:   { cat: "freeweight", label: "덤벨존",       w: 84, h: 32, costMan: 320 },
  barbell:    { cat: "freeweight", label: "바벨·원판대",  w: 56, h: 36, costMan: 150 },
  platform:   { cat: "freeweight", label: "데드리프트존", w: 80, h: 52, costMan: 180 },
  kettlebell: { cat: "freeweight", label: "케틀벨 랙",    w: 58, h: 28, costMan: 95 },
  // 유산소
  treadmill:  { cat: "cardio",     label: "트레드밀",     w: 66, h: 36, costMan: 320 },
  stepmill:   { cat: "cardio",     label: "스텝밀",       w: 54, h: 38, costMan: 450 },
  cycle:      { cat: "cardio",     label: "실내 사이클",  w: 48, h: 30, costMan: 110 },
  rowing:     { cat: "cardio",     label: "로잉머신",     w: 72, h: 26, costMan: 165 },
  // 필라테스 · 소도구
  reformer:   { cat: "pilates",    label: "리포머",       w: 68, h: 34, costMan: 230 },
  cadillac:   { cat: "pilates",    label: "캐딜락",       w: 70, h: 42, costMan: 320 },
  chair:      { cat: "pilates",    label: "체어·바렐",    w: 52, h: 34, costMan: 140 },
  yogamat:    { cat: "pilates",    label: "요가·매트존",  w: 64, h: 36, costMan: 40 },
  smallrack:  { cat: "pilates",    label: "소도구 정리대", w: 56, h: 28, costMan: 60 },
  // 공간 · 부대시설
  desk:       { cat: "space",      label: "인포·상담",    w: 66, h: 38, costMan: 120 },
  door:       { cat: "space",      label: "출입구",       w: 46, h: 46, costMan: 0 },
  locker:     { cat: "space",      label: "락카·탈의",    w: 76, h: 34, costMan: 160 },
  shower:     { cat: "space",      label: "샤워실",       w: 60, h: 48, costMan: 250 },
  kiosk:      { cat: "space",      label: "인바디·키오스크", w: 46, h: 36, costMan: 220 },
  mirror:     { cat: "space",      label: "거울 벽",      w: 88, h: 16, costMan: 70 },
  custom:     { cat: "space",      label: "맞춤 블록",    w: 64, h: 38, costMan: 100 }
};

const cadState = {
  wall: { ...CAD_WALL_PRESETS.wide },
  wallShape: "wide",
  zones: [],
  stamps: [],
  activeCat: "weight",
  customized: false,
  selected: null // { kind: 'zone'|'stamp', id }
};

const snapCad = (val, base = cadState.wall.x) => base + Math.round((val - base) / CAD_SNAP) * CAD_SNAP;
const clampNum = (v, min, max) => Math.max(min, Math.min(max, v));

function getWallShapeMeta(wall = cadState.wall) {
  const aspect = wall.w / wall.h;
  if (aspect > 1.2) return { key: "wide", label: "가로 직사각형", aspect };
  if (aspect < 0.85) return { key: "tall", label: "세로 직사각형", aspect };
  return { key: "square", label: "정사각형", aspect };
}

function syncCadShapeButtons() {
  const { key } = getWallShapeMeta();
  cadState.wallShape = key;
  document.querySelectorAll("#cadShapeGroup [data-wall-shape]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.wallShape === key);
  });
}

function clampAllInsideWall(deltaX = 0) {
  const wall = cadState.wall;
  const minX = wall.x + 4;
  const minY = wall.y + 4;
  const maxRight = wall.x + wall.w - 4;
  const maxBottom = wall.y + wall.h - 4;
  const availW = Math.max(72, wall.w - 8);
  const availH = Math.max(54, wall.h - 8);

  cadState.zones.forEach((z) => {
    z.w = clampNum(z.w, 72, availW);
    z.h = clampNum(z.h, 54, availH);
    z.x = clampNum(z.x + deltaX, minX, Math.max(minX, maxRight - z.w));
    z.y = clampNum(z.y, minY, Math.max(minY, maxBottom - z.h));
  });

  cadState.stamps.forEach((s) => {
    s.x = clampNum(s.x + deltaX, minX, Math.max(minX, maxRight - s.w));
    s.y = clampNum(s.y, minY, Math.max(minY, maxBottom - s.h - 10));
  });
}

function buildDefaultCadZones(spaceKey) {
  const prof = SPACE_PROFILES[spaceKey] || SPACE_PROFILES.gym;
  const wall = cadState.wall;
  const pad = 8;
  const gap = 8;
  const innerX = wall.x + pad;
  const innerY = wall.y + pad;
  const innerW = wall.w - pad * 2;
  const innerH = wall.h - pad * 2;
  const aspect = wall.w / wall.h;

  // Tall storefront: Top main zone, 2-col middle, bottom support zone
  if (aspect < 0.85) {
    const z0H = Math.max(72, Math.round((innerH * 0.38) / CAD_SNAP) * CAD_SNAP);
    const z3H = Math.max(60, Math.round((innerH * 0.22) / CAD_SNAP) * CAD_SNAP);
    const midH = Math.max(66, innerH - z0H - z3H - gap * 2);
    const col1W = Math.max(84, Math.round(((innerW - gap) * 0.52) / CAD_SNAP) * CAD_SNAP);
    const col2W = Math.max(78, innerW - gap - col1W);
    return [
      { id: "z0", name: prof.zones[0].name, x: innerX, y: innerY, w: innerW, h: z0H, styleIdx: 0 },
      { id: "z1", name: prof.zones[1].name, x: innerX, y: innerY + z0H + gap, w: col1W, h: midH, styleIdx: 1 },
      { id: "z2", name: prof.zones[2].name, x: innerX + col1W + gap, y: innerY + z0H + gap, w: col2W, h: midH, styleIdx: 2 },
      { id: "z3", name: prof.zones[3].name, x: innerX, y: innerY + z0H + gap + midH + gap, w: innerW, h: Math.max(54, innerH - z0H - midH - gap * 2), styleIdx: 3 }
    ];
  }

  // Square storefront: Clean 2x2 architectural grid
  if (aspect < 1.22) {
    const topH = Math.max(84, Math.round(((innerH - gap) * 0.56) / CAD_SNAP) * CAD_SNAP);
    const botH = Math.max(72, innerH - gap - topH);
    const topLeftW = Math.max(108, Math.round(((innerW - gap) * 0.58) / CAD_SNAP) * CAD_SNAP);
    const topRightW = Math.max(96, innerW - gap - topLeftW);
    const botLeftW = Math.max(108, Math.round(((innerW - gap) * 0.54) / CAD_SNAP) * CAD_SNAP);
    const botRightW = Math.max(96, innerW - gap - botLeftW);
    return [
      { id: "z0", name: prof.zones[0].name, x: innerX, y: innerY, w: topLeftW, h: topH, styleIdx: 0 },
      { id: "z1", name: prof.zones[1].name, x: innerX + topLeftW + gap, y: innerY, w: topRightW, h: topH, styleIdx: 1 },
      { id: "z2", name: prof.zones[2].name, x: innerX, y: innerY + topH + gap, w: botLeftW, h: botH, styleIdx: 2 },
      { id: "z3", name: prof.zones[3].name, x: innerX + botLeftW + gap, y: innerY + topH + gap, w: botRightW, h: botH, styleIdx: 3 }
    ];
  }

  // Wide storefront: Classic 3-column floorplan
  const z1W = Math.max(108, Math.round((innerW * prof.zones[0].ratio) / CAD_SNAP) * CAD_SNAP);
  const z4W = Math.max(96, Math.round((innerW * (prof.zones[3].ratio + 0.08)) / CAD_SNAP) * CAD_SNAP);
  const midW = Math.max(108, innerW - z1W - z4W - gap * 2);
  const midSplit = prof.zones[1].ratio / (prof.zones[1].ratio + prof.zones[2].ratio);
  const z2H = Math.max(72, Math.round(((innerH - gap) * midSplit) / CAD_SNAP) * CAD_SNAP);
  const z3H = Math.max(60, innerH - gap - z2H);
  const z3X = innerX + z1W + gap + midW + gap;
  const safeZ3W = Math.max(78, wall.x + wall.w - pad - z3X);

  return [
    { id: "z0", name: prof.zones[0].name, x: innerX, y: innerY, w: z1W, h: innerH, styleIdx: 0 },
    { id: "z1", name: prof.zones[1].name, x: innerX + z1W + gap, y: innerY, w: midW, h: z2H, styleIdx: 1 },
    { id: "z2", name: prof.zones[2].name, x: innerX + z1W + gap, y: innerY + z2H + gap, w: midW, h: z3H, styleIdx: 2 },
    { id: "z3", name: prof.zones[3].name, x: z3X, y: innerY, w: Math.min(z4W, safeZ3W), h: innerH, styleIdx: 3 }
  ];
}

function getCadOverlapIds() {
  const overlapping = new Set();
  for (let i = 0; i < cadState.zones.length; i++) {
    for (let j = i + 1; j < cadState.zones.length; j++) {
      const a = cadState.zones[i];
      const b = cadState.zones[j];
      const hit = a.x < b.x + b.w - 4 && a.x + a.w > b.x + 4 && a.y < b.y + b.h - 4 && a.y + a.h > b.y + 4;
      if (hit) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }
  return overlapping;
}

function getStampSchematicSvg(type, w, h) {
  if (type === "rack" || type === "smith") {
    return `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="2" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.2"/>
      <line x1="2" y1="${h / 2}" x2="${w - 2}" y2="${h / 2}" stroke="#FF8A65" stroke-width="2.2"/>
      <circle cx="8" cy="8" r="2.2" fill="#fff"/><circle cx="${w - 8}" cy="8" r="2.2" fill="#fff"/>
      <circle cx="8" cy="${h - 8}" r="2.2" fill="#fff"/><circle cx="${w - 8}" cy="${h - 8}" r="2.2" fill="#fff"/>`;
  }
  if (type === "cable") {
    return `<rect x="5" y="7" width="12" height="${h - 14}" rx="2" fill="#FF8A65" opacity="0.65"/>
      <rect x="${w - 17}" y="7" width="12" height="${h - 14}" rx="2" fill="#FF8A65" opacity="0.65"/>
      <line x1="17" y1="${h / 2}" x2="${w - 17}" y2="${h / 2}" stroke="rgba(255,255,255,0.6)" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  }
  if (type === "legpress" || type === "chestpress" || type === "latpull") {
    return `<rect x="7" y="8" width="${w - 14}" height="${h - 16}" rx="3" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.6)" stroke-width="1.1"/>
      <rect x="12" y="${h / 2 - 5}" width="16" height="10" rx="2" fill="#FF8A65"/>
      <line x1="30" y1="${h / 2}" x2="${w - 10}" y2="${h / 2}" stroke="#fff" stroke-width="1.6"/>`;
  }
  if (type === "bench") {
    return `<rect x="6" y="7" width="${w - 12}" height="${h - 14}" rx="3" fill="rgba(255,138,101,0.32)" stroke="#FF8A65" stroke-width="1.2"/>
      <line x1="${w * 0.62}" y1="7" x2="${w * 0.62}" y2="${h - 7}" stroke="#fff" stroke-width="1.2"/>`;
  }
  if (type === "dumbbell" || type === "kettlebell" || type === "smallrack") {
    return `<rect x="5" y="6" width="${w - 10}" height="${h - 12}" rx="2" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
      <circle cx="${w * 0.2}" cy="${h / 2}" r="3.5" fill="#FF8A65"/><circle cx="${w * 0.4}" cy="${h / 2}" r="4" fill="#fff"/>
      <circle cx="${w * 0.6}" cy="${h / 2}" r="4" fill="#fff"/><circle cx="${w * 0.8}" cy="${h / 2}" r="3.5" fill="#FF8A65"/>`;
  }
  if (type === "barbell" || type === "platform") {
    return `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="2" fill="rgba(255,138,101,0.16)" stroke="#FF8A65" stroke-width="1.2"/>
      <line x1="10" y1="${h / 2}" x2="${w - 10}" y2="${h / 2}" stroke="#fff" stroke-width="2"/>
      <rect x="13" y="${h / 2 - 8}" width="5" height="16" rx="1" fill="#FF8A65"/>
      <rect x="${w - 18}" y="${h / 2 - 8}" width="5" height="16" rx="1" fill="#FF8A65"/>`;
  }
  if (type === "treadmill" || type === "stepmill") {
    return `<rect x="6" y="6" width="${w - 20}" height="${h - 12}" rx="2" fill="rgba(124,179,255,0.22)" stroke="#7CB3FF" stroke-width="1.1"/>
      <rect x="${w - 13}" y="5" width="7" height="${h - 10}" rx="2" fill="#7CB3FF"/>`;
  }
  if (type === "cycle" || type === "rowing") {
    return `<line x1="8" y1="${h / 2}" x2="${w - 8}" y2="${h / 2}" stroke="#7CB3FF" stroke-width="2.2"/>
      <circle cx="${w - 13}" cy="${h / 2}" r="5.5" fill="rgba(124,179,255,0.32)" stroke="#7CB3FF" stroke-width="1.3"/>
      <rect x="12" y="${h / 2 - 4}" width="10" height="8" rx="2" fill="#fff"/>`;
  }
  if (type === "reformer" || type === "cadillac") {
    return `<line x1="6" y1="9" x2="${w - 6}" y2="9" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>
      <line x1="6" y1="${h - 9}" x2="${w - 6}" y2="${h - 9}" stroke="rgba(255,255,255,0.55)" stroke-width="1.2"/>
      <rect x="14" y="6" width="24" height="${h - 12}" rx="2" fill="rgba(255,138,101,0.34)" stroke="#FF8A65" stroke-width="1.2"/>`;
  }
  if (type === "chair" || type === "yogamat") {
    return `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="3" fill="rgba(121,240,195,0.18)" stroke="#79F0C3" stroke-width="1.2"/>
      <line x1="12" y1="${h / 2}" x2="${w - 12}" y2="${h / 2}" stroke="rgba(255,255,255,0.55)" stroke-width="1" stroke-dasharray="3 3"/>`;
  }
  if (type === "desk" || type === "kiosk") {
    return `<rect x="6" y="8" width="${w - 12}" height="12" rx="3" fill="rgba(42,227,159,0.28)" stroke="#2AE39F" stroke-width="1.2"/>
      <circle cx="${w / 2 - 10}" cy="${h - 8}" r="3.5" fill="none" stroke="#2AE39F" stroke-width="1.2"/>
      <circle cx="${w / 2 + 10}" cy="${h - 8}" r="3.5" fill="none" stroke="#2AE39F" stroke-width="1.2"/>`;
  }
  if (type === "locker") {
    return `<rect x="5" y="6" width="${w - 10}" height="${h - 12}" rx="2" fill="rgba(42,227,159,0.18)" stroke="#2AE39F" stroke-width="1.2"/>
      <line x1="${w * 0.28}" y1="6" x2="${w * 0.28}" y2="${h - 6}" stroke="#2AE39F" stroke-width="1"/>
      <line x1="${w * 0.52}" y1="6" x2="${w * 0.52}" y2="${h - 6}" stroke="#2AE39F" stroke-width="1"/>
      <line x1="${w * 0.76}" y1="6" x2="${w * 0.76}" y2="${h - 6}" stroke="#2AE39F" stroke-width="1"/>`;
  }
  if (type === "shower") {
    return `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="3" fill="rgba(124,179,255,0.18)" stroke="#7CB3FF" stroke-width="1.2"/>
      <circle cx="${w / 2}" cy="${h / 2}" r="6" fill="none" stroke="#7CB3FF" stroke-width="1.2" stroke-dasharray="2 2"/>
      <circle cx="${w / 2}" cy="${h / 2}" r="2" fill="#fff"/>`;
  }
  if (type === "mirror") {
    return `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="2" fill="rgba(180,220,255,0.35)" stroke="#9FD4FF" stroke-width="1.4"/>`;
  }
  if (type === "door") {
    return `<line x1="6" y1="${h - 6}" x2="6" y2="8" stroke="#2AE39F" stroke-width="2.2"/>
      <path d="M 6 8 A ${w - 12} ${h - 14} 0 0 1 ${w - 6} ${h - 6}" fill="rgba(42,227,159,0.14)" stroke="#2AE39F" stroke-width="1.4" stroke-dasharray="4 3"/>`;
  }
  return `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="3" fill="rgba(255,138,101,0.2)" stroke="#FF8A65" stroke-width="1.2" stroke-dasharray="4 2"/>`;
}

function renderCadCanvas(area, widthM, depthM) {
  const wallLayer = document.getElementById("cadWallLayer");
  const handlesLayer = document.getElementById("cadWallHandlesLayer");
  const zonesLayer = document.getElementById("cadZonesLayer");
  const stampsLayer = document.getElementById("cadStampsLayer");
  const statusPill = document.getElementById("bpStatusPill");
  const editControls = document.getElementById("cadStampEditControls");
  if (!zonesLayer || !stampsLayer) return;

  const wall = cadState.wall;
  const totalWallArea = wall.w * wall.h;
  const overlapIds = getCadOverlapIds();
  let usedArea = 0;

  if (wallLayer) {
    const midX = wall.x + wall.w / 2;
    const midY = wall.y + wall.h / 2;
    wallLayer.innerHTML = `
      <rect x="${wall.x}" y="${wall.y}" width="${wall.w}" height="${wall.h}" rx="3" fill="rgba(255,255,255,0.03)" stroke="#F0F2F5" stroke-width="2.2"/>
      <line class="cad-scanline" x1="${wall.x + 2}" y1="${wall.y + 6}" x2="${wall.x + wall.w - 2}" y2="${wall.y + 6}" stroke="rgba(217,75,32,0.52)" stroke-width="1.5"/>
      <g pointer-events="none">
        <line x1="${wall.x}" y1="${wall.y - 12}" x2="${wall.x + wall.w}" y2="${wall.y - 12}" stroke="rgba(240,242,245,0.34)" stroke-width="1"/>
        <line x1="${wall.x}" y1="${wall.y - 17}" x2="${wall.x}" y2="${wall.y - 7}" stroke="rgba(240,242,245,0.55)" stroke-width="1.2"/>
        <line x1="${wall.x + wall.w}" y1="${wall.y - 17}" x2="${wall.x + wall.w}" y2="${wall.y - 7}" stroke="rgba(240,242,245,0.55)" stroke-width="1.2"/>
        <rect x="${midX - 46}" y="${wall.y - 24}" width="92" height="18" rx="4" fill="#12151B"/>
        <text x="${midX}" y="${wall.y - 11}" text-anchor="middle" fill="#FF9F7A" font-size="11" font-weight="700" font-family="IBM Plex Mono, Pretendard Variable, sans-serif">가로 ${widthM}m</text>

        <line x1="${wall.x - 14}" y1="${wall.y}" x2="${wall.x - 14}" y2="${wall.y + wall.h}" stroke="rgba(240,242,245,0.34)" stroke-width="1"/>
        <line x1="${wall.x - 19}" y1="${wall.y}" x2="${wall.x - 9}" y2="${wall.y}" stroke="rgba(240,242,245,0.55)" stroke-width="1.2"/>
        <line x1="${wall.x - 19}" y1="${wall.y + wall.h}" x2="${wall.x - 9}" y2="${wall.y + wall.h}" stroke="rgba(240,242,245,0.55)" stroke-width="1.2"/>
        <g transform="rotate(-90 ${wall.x - 22} ${midY})">
          <rect x="${wall.x - 68}" y="${midY - 9}" width="92" height="18" rx="4" fill="#12151B"/>
          <text x="${wall.x - 22}" y="${midY + 4}" text-anchor="middle" fill="#FF9F7A" font-size="11" font-weight="700" font-family="IBM Plex Mono, Pretendard Variable, sans-serif">세로 ${depthM}m</text>
        </g>
      </g>
    `;
  }

  zonesLayer.innerHTML = cadState.zones.map((z) => {
    const st = CAD_ZONE_STYLES[z.styleIdx % CAD_ZONE_STYLES.length];
    const areaShare = (z.w * z.h) / totalWallArea;
    usedArea += z.w * z.h;
    const pct = Math.max(1, Math.round(areaShare * 100));
    const py = Math.max(1, Math.round(area * areaShare));
    const zmW = ((z.w / wall.w) * widthM).toFixed(1);
    const zmD = ((z.h / wall.h) * depthM).toFixed(1);
    const isSel = cadState.selected?.kind === "zone" && cadState.selected.id === z.id;
    const isOv = overlapIds.has(z.id);
    const showDims = z.h >= 78 && z.w >= 96;

    return `
      <g class="cad-zone-group${isSel ? " is-selected" : ""}${isOv ? " is-overlap" : ""}" data-cad-zone="${z.id}">
        <rect class="cad-zone-rect" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="5" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.5"/>
        <text x="${z.x + 11}" y="${z.y + 23}" fill="#F7F8FA" font-size="13" font-weight="800" font-family="Paperlogy, sans-serif" pointer-events="none">${esc(z.name)}</text>
        <text x="${z.x + 11}" y="${z.y + 41}" fill="rgba(240,242,245,0.82)" font-size="11" font-family="IBM Plex Mono, monospace" pointer-events="none">${pct}% · 약 ${py}평</text>
        ${showDims ? `<text x="${z.x + 11}" y="${z.y + 57}" fill="rgba(240,242,245,0.58)" font-size="10" font-family="IBM Plex Mono, monospace" pointer-events="none">${zmW}m × ${zmD}m</text>` : ""}
        <g class="cad-resize-handle" data-cad-resize="${z.id}">
          <rect x="${z.x + z.w - 20}" y="${z.y + z.h - 20}" width="20" height="20" fill="transparent"/>
          <path class="cad-resize-grip" d="M ${z.x + z.w - 13} ${z.y + z.h - 4} L ${z.x + z.w - 4} ${z.y + z.h - 13} L ${z.x + z.w - 4} ${z.y + z.h - 4} Z" fill="rgba(255,255,255,0.72)"/>
        </g>
      </g>
    `;
  }).join("");

  stampsLayer.innerHTML = cadState.stamps.map((s) => {
    const isSel = cadState.selected?.kind === "stamp" && cadState.selected.id === s.id;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const tf = s.rot ? `transform="rotate(${s.rot} ${cx} ${cy})"` : "";
    return `
      <g class="cad-stamp-group${isSel ? " is-selected" : ""}" data-cad-stamp="${s.id}" ${tf}>
        <g transform="translate(${s.x}, ${s.y})">
          <rect class="cad-stamp-box" x="0" y="0" width="${s.w}" height="${s.h}" rx="5" fill="rgba(13,15,18,0.84)" stroke="rgba(255,255,255,0.58)" stroke-width="1.3"/>
          ${getStampSchematicSvg(s.type, s.w, s.h)}
          <text x="${s.w / 2}" y="${s.h + 12}" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="700" font-family="Pretendard Variable, sans-serif" pointer-events="none">${esc(s.label)}</text>
        </g>
      </g>
    `;
  }).join("");

  if (handlesLayer) {
    const rx = wall.x + wall.w;
    const by = wall.y + wall.h;
    const cy = wall.y + wall.h / 2;
    const cx = wall.x + wall.w / 2;
    handlesLayer.innerHTML = `
      <g class="cad-wall-handle-e" data-wall-resize="e">
        <title>좌우로 끌어 가로 비율 조절</title>
        <rect x="${rx - 20}" y="${cy - 36}" width="40" height="72" fill="transparent"/>
        <rect class="cad-wall-handle-pill" x="${rx - 9}" y="${cy - 24}" width="18" height="48" rx="9" fill="#1D232F" stroke="#FF8A65" stroke-width="1.8"/>
        <text x="${rx}" y="${cy + 4}" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800" pointer-events="none">↔</text>
      </g>
      <g class="cad-wall-handle-s" data-wall-resize="s">
        <title>위아래로 끌어 세로 비율 조절</title>
        <rect x="${cx - 36}" y="${by - 20}" width="72" height="40" fill="transparent"/>
        <rect class="cad-wall-handle-pill" x="${cx - 24}" y="${by - 9}" width="48" height="18" rx="9" fill="#1D232F" stroke="#FF8A65" stroke-width="1.8"/>
        <text x="${cx}" y="${by + 4}" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800" pointer-events="none">↕</text>
      </g>
      <g class="cad-wall-handle-se" data-wall-resize="se">
        <title>대각선으로 끌어 매장 비율 자유 조절</title>
        <rect x="${rx - 22}" y="${by - 22}" width="44" height="44" fill="transparent"/>
        <rect class="cad-wall-handle-pill" x="${rx - 12}" y="${by - 12}" width="24" height="24" rx="7" fill="#C84017" stroke="#FFFFFF" stroke-width="1.8"/>
        <text x="${rx}" y="${by + 4}" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800" pointer-events="none">↘</text>
      </g>
    `;
  }

  const utilPct = Math.min(100, Math.round((usedArea / totalWallArea) * 100));
  if (statusPill) {
    if (overlapIds.size > 0) {
      statusPill.classList.add("is-warn");
      statusPill.textContent = "일부 구역이 겹쳤어요 — 살짝 옮겨보세요";
    } else {
      statusPill.classList.remove("is-warn");
      statusPill.textContent = `공간 활용률 ${utilPct}%${cadState.stamps.length ? ` · 추가 블록 ${cadState.stamps.length}개` : " · 외벽·도형 자유 조절"}`;
    }
  }
  if (editControls) {
    editControls.hidden = cadState.selected?.kind !== "stamp";
  }
}

function getCurrentSimNumbers() {
  const prof = SPACE_PROFILES[state.simSpace];
  let area = state.simArea;
  let baseBudgetMan = 0;

  if (state.simMode === "area") {
    baseBudgetMan = Math.round((area * prof.costPerPy) / 10) * 10;
  } else {
    baseBudgetMan = state.simBudget;
    area = Math.max(8, Math.min(180, Math.round(baseBudgetMan / prof.costPerPy)));
  }

  // Adjust budget dynamically based on custom equipment stamps & training zone share
  const stampBonus = cadState.stamps.reduce((sum, s) => sum + (CAD_STAMP_DEFS[s.type]?.costMan || 0), 0);
  let zoneFactor = 1;
  if (cadState.customized && cadState.zones.length === 4) {
    const wallArea = cadState.wall.w * cadState.wall.h;
    const eqShare = ((cadState.zones[0].w * cadState.zones[0].h) + (cadState.zones[1].w * cadState.zones[1].h) + (cadState.zones[2].w * cadState.zones[2].h)) / wallArea;
    zoneFactor = clampNum(0.82 + eqShare * 0.25, 0.85, 1.12);
  }
  const estBudgetMan = Math.round((baseBudgetMan * zoneFactor + stampBonus) / 10) * 10;
  return { prof, area, estBudgetMan };
}

function updateSimulator(resetLayout = false) {
  if (resetLayout || !cadState.zones.length) {
    cadState.zones = buildDefaultCadZones(state.simSpace);
    if (resetLayout) {
      cadState.customized = false;
      cadState.selected = null;
    }
  } else if (!cadState.customized) {
    cadState.zones = buildDefaultCadZones(state.simSpace);
  }

  const { prof, area, estBudgetMan } = getCurrentSimNumbers();
  const sqm = Math.round(area * 3.3058);
  const leaseMan = Math.max(12, Math.round((estBudgetMan * 1.16) / 48));
  const extraStamps = cadState.stamps.filter((s) => s.type !== "door" && s.type !== "desk").length;
  const machines =
    state.simSpace === "pilates"
      ? `리포머 ${Math.max(3, Math.round(area / 4.2)) + extraStamps}대 + 1:1 풀세트`
      : state.simSpace === "home"
        ? `랙 ${1 + cadState.stamps.filter((s) => s.type === "rack").length}대 + 덤벨·원판 세트`
        : `${Math.max(4, Math.round(area * 0.36)) + extraStamps}대 + 프리웨이트`;

  // Update readout texts with smooth value counting
  document.getElementById("simAreaVal").textContent = `${area}평`;
  document.getElementById("simAreaSqm").textContent = `${sqm} m²`;
  document.getElementById("simBudgetVal").textContent = fmtMan(state.simBudget);
  document.getElementById("simBudgetArea").textContent = `추천 약 ${area}평`;
  const budgetEl = document.getElementById("simEstBudget");
  const leaseEl = document.getElementById("simEstLease");
  const prevBudget = Number(budgetEl?.dataset.val ?? estBudgetMan);
  const prevLease = Number(leaseEl?.dataset.val ?? leaseMan);
  if (budgetEl) {
    budgetEl.dataset.val = String(estBudgetMan);
    animateValue(budgetEl, prevBudget, estBudgetMan, (v) => `약 ${fmtMan(Math.round(v / 10) * 10)}`);
  }
  if (leaseEl) {
    leaseEl.dataset.val = String(leaseMan);
    animateValue(leaseEl, prevLease, leaseMan, (v) => `월 ${Math.round(v).toLocaleString("ko-KR")}만 원`);
  }
  document.getElementById("simEstMachines").textContent = machines;

  document.getElementById("bpTitle").textContent = `${area}평 ${prof.name} ${cadState.customized || cadState.stamps.length ? "내 맞춤 배치 도면" : "자유 배치 도면 스튜디오"}`;
  document.getElementById("bpScale").textContent = `SCALE 1:100 · ${sqm} m²`;

  const shapeMeta = getWallShapeMeta();
  const widthM = Number(Math.sqrt(sqm * shapeMeta.aspect).toFixed(1));
  const depthM = Number((sqm / widthM).toFixed(1));
  document.getElementById("cadDimText").textContent = `가로 ${widthM}m × 세로 ${depthM}m · ${shapeMeta.label} (약 ${sqm} m²)`;

  syncCadShapeButtons();
  renderCadCanvas(area, widthM, depthM);

  const breakdownEl = document.getElementById("simBreakdown");
  const totalWallArea = cadState.wall.w * cadState.wall.h;
  const breakdownItems = cadState.zones.map((z) => {
    const share = (z.w * z.h) / totalWallArea;
    return {
      n: z.name,
      q: `약 ${Math.max(1, Math.round(area * share))}평 (${Math.max(1, Math.round(share * 100))}%)`
    };
  });

  breakdownEl.innerHTML = breakdownItems
    .map((b) => `<div class="bp-item"><span class="bp-item__name">${esc(b.n)}</span><span class="bp-item__qty">${esc(b.q)}</span></div>`)
    .join("");
}

function initInteractiveCadStudio() {
  const svg = document.getElementById("cadFloorSvg");
  if (!svg) return;

  const clientToSvg = (e) => {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      return pt.matrixTransform(ctm.inverse());
    }
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 760, y: ((e.clientY - r.top) / r.height) * 450 };
  };

  let drag = null;

  // Prevent mobile WebViews (KakaoTalk / iOS Safari) from scrolling page while dragging CAD floorplan
  svg.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest("[data-wall-resize], [data-cad-resize], [data-cad-stamp], [data-cad-zone]")) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  svg.addEventListener(
    "touchmove",
    (e) => {
      if (drag) e.preventDefault();
    },
    { passive: false }
  );

  svg.addEventListener("pointerdown", (e) => {
    const wallResizeEl = e.target.closest("[data-wall-resize]");
    const resizeEl = e.target.closest("[data-cad-resize]");
    const zoneEl = e.target.closest("[data-cad-zone]");
    const stampEl = e.target.closest("[data-cad-stamp]");
    const pt = clientToSvg(e);

    if (wallResizeEl) {
      e.preventDefault();
      drag = {
        mode: "resize-wall",
        edge: wallResizeEl.dataset.wallResize,
        startX: pt.x,
        startY: pt.y,
        origW: cadState.wall.w,
        origH: cadState.wall.h
      };
      svg.setPointerCapture?.(e.pointerId);
      return;
    }

    if (resizeEl) {
      const z = cadState.zones.find((item) => item.id === resizeEl.dataset.cadResize);
      if (!z) return;
      e.preventDefault();
      cadState.selected = { kind: "zone", id: z.id };
      drag = { mode: "resize", item: z, startX: pt.x, startY: pt.y, origW: z.w, origH: z.h };
      svg.setPointerCapture?.(e.pointerId);
      updateSimulator(false);
      return;
    }

    if (stampEl) {
      const s = cadState.stamps.find((item) => item.id === stampEl.dataset.cadStamp);
      if (!s) return;
      e.preventDefault();
      cadState.selected = { kind: "stamp", id: s.id };
      drag = { mode: "move-stamp", item: s, startX: pt.x, startY: pt.y, origX: s.x, origY: s.y };
      svg.setPointerCapture?.(e.pointerId);
      updateSimulator(false);
      return;
    }

    if (zoneEl) {
      const z = cadState.zones.find((item) => item.id === zoneEl.dataset.cadZone);
      if (!z) return;
      e.preventDefault();
      cadState.selected = { kind: "zone", id: z.id };
      drag = { mode: "move-zone", item: z, startX: pt.x, startY: pt.y, origX: z.x, origY: z.y };
      svg.setPointerCapture?.(e.pointerId);
      updateSimulator(false);
      return;
    }

    if (cadState.selected) {
      cadState.selected = null;
      updateSimulator(false);
    }
  });

  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    e.preventDefault();
    const pt = clientToSvg(e);
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    const wall = cadState.wall;

    if (drag.mode === "resize-wall") {
      const prevX = wall.x;
      if (drag.edge === "e" || drag.edge === "se") {
        // Expand/shrink symmetrically around center so right handle tracks cursor 1:1
        const stepW = CAD_SNAP * 2;
        const nw = clampNum(Math.round((drag.origW + dx * 2) / stepW) * stepW, CAD_BOUNDS.minW, CAD_BOUNDS.maxW);
        wall.w = nw;
        wall.x = CAD_CENTER_X - nw / 2;
      }
      if (drag.edge === "s" || drag.edge === "se") {
        const nh = clampNum(Math.round((drag.origH + dy) / CAD_SNAP) * CAD_SNAP, CAD_BOUNDS.minH, CAD_BOUNDS.maxH);
        wall.h = nh;
      }
      const deltaX = wall.x - prevX;
      if (!cadState.customized) {
        cadState.zones = buildDefaultCadZones(state.simSpace);
      }
      clampAllInsideWall(cadState.customized ? deltaX : 0);
      updateSimulator(false);
      return;
    }

    const maxRight = wall.x + wall.w - 4;
    const maxBottom = wall.y + wall.h - 4;

    if (drag.mode === "move-zone") {
      const nx = snapCad(drag.origX + dx, wall.x + 4);
      const ny = snapCad(drag.origY + dy, wall.y + 4);
      drag.item.x = clampNum(nx, wall.x + 4, maxRight - drag.item.w);
      drag.item.y = clampNum(ny, wall.y + 4, maxBottom - drag.item.h);
      cadState.customized = true;
    } else if (drag.mode === "resize") {
      const nw = Math.round((drag.origW + dx) / CAD_SNAP) * CAD_SNAP;
      const nh = Math.round((drag.origH + dy) / CAD_SNAP) * CAD_SNAP;
      drag.item.w = clampNum(nw, 72, maxRight - drag.item.x);
      drag.item.h = clampNum(nh, 54, maxBottom - drag.item.y);
      cadState.customized = true;
    } else if (drag.mode === "move-stamp") {
      const nx = snapCad(drag.origX + dx, wall.x + 4);
      const ny = snapCad(drag.origY + dy, wall.y + 4);
      drag.item.x = clampNum(nx, wall.x + 4, maxRight - drag.item.w);
      drag.item.y = clampNum(ny, wall.y + 4, maxBottom - drag.item.h);
    }
    updateSimulator(false);
  });

  const endPointer = () => {
    drag = null;
  };
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);

  // Quick storefront shape presets (가로형 / 정사각형 / 세로형)
  document.querySelectorAll("#cadShapeGroup [data-wall-shape]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = CAD_WALL_PRESETS[btn.dataset.wallShape];
      if (!preset) return;
      const prevX = cadState.wall.x;
      cadState.wall = { ...preset };
      const deltaX = cadState.wall.x - prevX;
      if (!cadState.customized) {
        cadState.zones = buildDefaultCadZones(state.simSpace);
      }
      clampAllInsideWall(cadState.customized ? deltaX : 0);
      updateSimulator(false);
      showToast(`매장 구조를 '${btn.textContent}'으로 변경했습니다. 하얀 외벽 손잡이로 더 세밀하게 조절할 수 있어요.`);
    });
  });

  // Keyboard nudge & delete support for accessibility
  svg.addEventListener("keydown", (e) => {
    if (!cadState.selected) return;
    const step = e.shiftKey ? CAD_SNAP * 2 : CAD_SNAP;
    const item = cadState.selected.kind === "zone"
      ? cadState.zones.find((z) => z.id === cadState.selected.id)
      : cadState.stamps.find((s) => s.id === cadState.selected.id);
    if (!item) return;

    const wall = cadState.wall;
    const maxRight = wall.x + wall.w - 4;
    const maxBottom = wall.y + wall.h - 4;
    if (e.key === "ArrowLeft") { e.preventDefault(); item.x = clampNum(item.x - step, wall.x + 4, maxRight - item.w); cadState.customized = true; updateSimulator(false); }
    if (e.key === "ArrowRight") { e.preventDefault(); item.x = clampNum(item.x + step, wall.x + 4, maxRight - item.w); cadState.customized = true; updateSimulator(false); }
    if (e.key === "ArrowUp") { e.preventDefault(); item.y = clampNum(item.y - step, wall.y + 4, maxBottom - item.h); cadState.customized = true; updateSimulator(false); }
    if (e.key === "ArrowDown") { e.preventDefault(); item.y = clampNum(item.y + step, wall.y + 4, maxBottom - item.h); cadState.customized = true; updateSimulator(false); }
    if ((e.key === "Delete" || e.key === "Backspace") && cadState.selected.kind === "stamp") {
      e.preventDefault();
      cadState.stamps = cadState.stamps.filter((s) => s.id !== cadState.selected.id);
      cadState.selected = null;
      updateSimulator(false);
      showToast("선택한 블록을 삭제했습니다.");
    }
  });

  // Render 5-Tab Equipment & Facility Stamp Palette
  const paletteEl = document.getElementById("cadStampPalette");
  const spawnStamp = (type, customLabel = null) => {
    const def = CAD_STAMP_DEFS[type] || CAD_STAMP_DEFS.custom;
    if (cadState.stamps.length >= 28) {
      showToast("추가 블록은 최대 28개까지 배치할 수 있습니다.");
      return;
    }
    const wall = cadState.wall;
    const label = customLabel || def.label;
    const offset = (cadState.stamps.length % 7) * 24;
    const id = `st-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    cadState.stamps.push({
      id,
      type,
      label,
      x: clampNum(wall.x + 64 + offset, wall.x + 8, Math.max(wall.x + 8, wall.x + wall.w - def.w - 8)),
      y: clampNum(wall.y + 64 + ((cadState.stamps.length % 4) * 24), wall.y + 8, Math.max(wall.y + 8, wall.y + wall.h - def.h - 16)),
      w: def.w,
      h: def.h,
      rot: 0
    });
    cadState.selected = { kind: "stamp", id };
    updateSimulator(false);
    showToast(`'${label}' 블록이 추가되었습니다. 마우스로 옮기거나 '+1 복제'로 여러 대 배치해 보세요.`);
  };

  const renderCadPalette = () => {
    if (!paletteEl) return;
    const entries = Object.entries(CAD_STAMP_DEFS).filter(([k, d]) => k !== "custom" && d.cat === cadState.activeCat);
    paletteEl.innerHTML =
      entries.map(([k, d]) => `<button type="button" class="cad-stamp-btn" data-add-stamp="${k}">+ ${esc(d.label)}</button>`).join("") +
      `<button type="button" class="cad-stamp-btn cad-stamp-btn--custom" data-add-custom>+ 직접 입력</button>`;
  };

  document.querySelectorAll("#cadCatTabs [data-cad-cat]").forEach((tab) => {
    tab.addEventListener("click", () => {
      cadState.activeCat = tab.dataset.cadCat;
      document.querySelectorAll("#cadCatTabs [data-cad-cat]").forEach((b) => {
        const on = b === tab;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      renderCadPalette();
    });
  });

  paletteEl?.addEventListener("click", (e) => {
    const customBtn = e.target.closest("[data-add-custom]");
    if (customBtn) {
      document.getElementById("infoModalTitle").textContent = "원하는 기구·공간 블록 직접 만들기";
      document.getElementById("infoModalBody").innerHTML = `
        <p style="color:var(--color-ink-2);">목록에 없는 특수 머신이나 공간(예: 핵스쿼트, 글루트 드라이브, PT 상담실, 사우나) 이름을 입력하면 바로 도면에 배치됩니다.</p>
        <div class="field"><label for="cadCustomName">기구 · 공간 이름</label><input type="text" id="cadCustomName" placeholder="예: 핵스쿼트, 스트레칭존, 사우나" maxlength="14"></div>
        <button type="button" class="btn btn--primary" id="cadCustomConfirmBtn">도면에 블록 추가</button>
      `;
      openModal("infoModal");
      document.getElementById("cadCustomConfirmBtn")?.addEventListener("click", () => {
        const val = document.getElementById("cadCustomName").value.trim();
        if (!val) {
          showToast("블록 이름을 입력해 주세요.");
          return;
        }
        closeAllModals();
        spawnStamp("custom", val);
      });
      return;
    }
    const btn = e.target.closest("[data-add-stamp]");
    if (btn) spawnStamp(btn.dataset.addStamp);
  });

  renderCadPalette();

  document.getElementById("cadCloneStampBtn")?.addEventListener("click", () => {
    if (cadState.selected?.kind !== "stamp") return;
    const orig = cadState.stamps.find((x) => x.id === cadState.selected.id);
    if (!orig) return;
    if (cadState.stamps.length >= 28) {
      showToast("추가 블록은 최대 28개까지 배치할 수 있습니다.");
      return;
    }
    const id = `st-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    const wall = cadState.wall;
    const maxR = Math.max(wall.x + 4, wall.x + wall.w - orig.w - 4);
    const maxB = Math.max(wall.y + 4, wall.y + wall.h - orig.h - 10);
    cadState.stamps.push({
      ...orig,
      id,
      x: clampNum(orig.x + 24, wall.x + 4, maxR),
      y: clampNum(orig.y + 12, wall.y + 4, maxB)
    });
    cadState.selected = { kind: "stamp", id };
    updateSimulator(false);
    showToast(`'${orig.label}' 블록을 1개 더 복제했습니다.`);
  });

  document.getElementById("cadRotateStampBtn")?.addEventListener("click", () => {
    if (cadState.selected?.kind !== "stamp") return;
    const s = cadState.stamps.find((x) => x.id === cadState.selected.id);
    if (!s) return;
    s.rot = (s.rot + 90) % 360;
    updateSimulator(false);
  });

  document.getElementById("cadDelStampBtn")?.addEventListener("click", () => {
    if (cadState.selected?.kind !== "stamp") return;
    cadState.stamps = cadState.stamps.filter((x) => x.id !== cadState.selected.id);
    cadState.selected = null;
    updateSimulator(false);
    showToast("선택한 블록을 삭제했습니다.");
  });

  document.getElementById("cadResetLayoutBtn")?.addEventListener("click", () => {
    cadState.wall = { ...CAD_WALL_PRESETS.wide };
    cadState.stamps = [];
    cadState.customized = false;
    cadState.selected = null;
    updateSimulator(true);
    showToast("기본 가로형 도면 및 권장 자동 배치로 초기화했습니다.");
  });

  // High-Res 2x PNG Blueprint Exporter
  document.getElementById("cadExportPngBtn")?.addEventListener("click", () => {
    const { prof, area, estBudgetMan } = getCurrentSimNumbers();
    const prevSel = cadState.selected;
    cadState.selected = null;
    updateSimulator(false);

    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.querySelector(".cad-scanline")?.remove();
    clone.querySelector("#cadWallHandlesLayer")?.remove();
    const svgStr = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1520;
      canvas.height = 1004;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#0D0F12";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const shapeMeta = getWallShapeMeta();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '800 32px "Malgun Gothic", sans-serif';
      ctx.fillText(`피트니스허브(FITNESS HUB) · ${area}평 ${prof.name} 맞춤 공간 배치도 (${shapeMeta.label})`, 52, 54);
      ctx.fillStyle = "#A9B2C2";
      ctx.font = '600 20px "Malgun Gothic", sans-serif';
      ctx.fillText(`참고 예상 견적: 약 ${fmtMan(estBudgetMan)}  |  https://fitness-hub-mu-ashen.vercel.app/`, 52, 88);

      ctx.drawImage(img, 0, 104, 1520, 900);
      URL.revokeObjectURL(url);

      const link = document.createElement("a");
      link.download = `피트니스허브_${area}평_${prof.name}_배치도.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      cadState.selected = prevSel;
      updateSimulator(false);
      showToast("맞춤 도면 PNG 이미지가 저장되었습니다. 카톡으로 편하게 공유해 보세요!");
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      cadState.selected = prevSel;
      updateSimulator(false);
      showToast("도면 저장 중 일시 오류가 발생했습니다. 다시 시도해 주세요.");
    };
    img.src = url;
  });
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
              ${sq.items.map((it) => `<tr><td>${esc(it.name)}</td><td class="mono">${esc(it.qty)}</td><td class="mono">${esc(it.price)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="cost-boundary-note">
          <span>${esc(sq.vatNote || "부가세(VAT 10%) 별도")} · ${esc(sq.extraCostNote || "1층·화물EV 기준 · 사다리차/계단 양중 실비 별도")}</span>
          <button type="button" class="inline-link-btn" data-open-checklist>계약 전 필수 확인 5가지</button>
        </div>
      `;
      document.querySelector("#sampleDetailBody [data-open-checklist]")?.addEventListener("click", openContractChecklistModal);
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
    spaceType: sq.spaceType,
    presetCategories: sq.presetCategories,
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
  const isNew = p.ratings?.price === "집계중";
  return `
    <article class="partner-card">
      <div>
        <div class="partner-card__head">
          <div>
            ${renderPartnerIdentityHtml(p, "card")}
            <div class="partner-card__loc">${esc(p.region)} · ${esc(p.address)}</div>
          </div>
          <span class="tier-tag ${tierClass}">${esc(p.tierLabel)}</span>
        </div>

        <div class="partner-creds" style="margin-top:12px;">
          <span>✓ ${esc(p.bizYears || "사업자 검수 완료")}</span>
          <span>✓ ${esc(p.asSla || "A/S 지원")}</span>
        </div>

        <div class="partner-badges" style="margin-top:10px;">
          ${p.s2b ? `<span class="meta-chip meta-chip--verify">관공서·학교(S2B)</span>` : ""}
          ${p.showroom ? `<span class="meta-chip meta-chip--verify">전시장 체험 가능</span>` : ""}
          ${p.tags.filter((t) => !t.includes("S2B") && !t.includes("전시장")).slice(0, 2).map((t) => `<span class="meta-chip">${esc(t)}</span>`).join("")}
        </div>

        <p class="partner-card__desc" style="margin-top:12px;">${esc(p.desc)}</p>
      </div>

      <div>
        <div class="partner-ratings">
          <div class="rating-cell"><span class="rating-cell__k">가격 투명도</span><span class="rating-cell__v">${esc(p.ratings.price)}</span></div>
          <div class="rating-cell"><span class="rating-cell__k">설치 · 배송</span><span class="rating-cell__v">${esc(p.ratings.install)}</span></div>
          <div class="rating-cell"><span class="rating-cell__k">${isNew ? "신규 등록" : "사후 A/S"}</span><span class="rating-cell__v">${esc(p.ratings.as)}</span></div>
        </div>

        <div class="partner-card__actions" style="margin-top:14px;">
          <button type="button" class="btn btn--primary btn--sm" data-p-quote="${esc(p.id)}">1:1 견적 요청</button>
          <button type="button" class="btn btn--secondary btn--sm" data-p-dossier="${esc(p.id)}">검증 정보</button>
          ${p.showroom ? `<button type="button" class="btn btn--secondary btn--sm" data-p-showroom="${esc(p.id)}">전시장 예약</button>` : ""}
          <button type="button" class="btn btn--ghost btn--sm" data-p-copy="${esc(p.id)}">홍보 링크</button>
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
    : `<div style="grid-column:1/-1;padding:24px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>현재 조건에 해당하는 ${esc(state.region)} 권역 파트너가 없습니다. 아래 전국 추천 파트너를 확인하거나 필터를 초기화해 보세요.</span><button type="button" class="btn btn--secondary btn--sm" data-reset-partners>전체 파트너 보기</button></div>`;

  natEl.innerHTML = nationalList.length
    ? nationalList.map(renderPartnerCard).join("")
    : `<div style="grid-column:1/-1;padding:24px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>검색 조건에 맞는 전국 추천 파트너가 없습니다.</span><button type="button" class="btn btn--secondary btn--sm" data-reset-partners>검색·필터 초기화</button></div>`;

  [localEl, natEl].forEach((container) => {
    container.querySelectorAll("[data-reset-partners]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.partnerFilter = "all";
        state.searchQuery = "";
        const si = document.getElementById("globalSearchInput");
        if (si) si.value = "";
        document.querySelectorAll("#partnerFilterPills [data-pfilter]").forEach((b) => b.classList.toggle("is-active", b.dataset.pfilter === "all"));
        renderPartners();
        renderCatalog();
        syncUrlState();
      });
    });

    container.querySelectorAll("[data-p-quote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.partners.find((x) => x.id === btn.dataset.pQuote);
        if (p) openQuoteWizard({ targetPartner: p.name, presetCategories: p.categories.slice(0, 2) });
      });
    });

    container.querySelectorAll("[data-p-dossier]").forEach((btn) => {
      btn.addEventListener("click", () => openPartnerDossierModal(btn.dataset.pDossier));
    });

    container.querySelectorAll("[data-p-showroom]").forEach((btn) => {
      btn.addEventListener("click", () => openPartnerShowroomModal(btn.dataset.pShowroom));
    });

    container.querySelectorAll("[data-p-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = state.partners.find((x) => x.id === btn.dataset.pCopy);
        if (!p) return;
        const url = `${location.origin}${location.pathname}?partner=${encodeURIComponent(p.id)}`;
        copyPlainText(url, `${p.name} 전용 홍보 링크가 복사되었습니다.`);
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
  const pills = [{ id: "all", name: "전체 분야" }, ...CATEGORIES.filter((c) => c.id !== "relocate")];
  el.innerHTML = pills
    .map((c) => `<button type="button" class="chip-btn ${state.activeCategory === c.id ? "is-active" : ""}" data-ccat="${c.id}">${c.name}</button>`)
    .join("");
  el.querySelectorAll("[data-ccat]").forEach((b) => {
    b.addEventListener("click", () => {
      state.activeCategory = b.dataset.ccat;
      renderCategories();
      renderCatalogCategoryPills();
      renderCatalog();
      syncUrlState();
    });
  });
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return;

  const q = state.searchQuery.trim().toLowerCase();
  const list = PRODUCTS.filter((prd) => {
    if (state.activeCategory === "lease") {
      if (!prd.leaseMonthly) return false;
    } else if (state.activeCategory !== "all" && prd.cat !== state.activeCategory) {
      return false;
    }
    if (q) {
      const hay = `${prd.name} ${prd.brand} ${prd.catLabel} ${Object.values(prd.specs).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:28px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>해당 조건의 기구·자재가 없습니다. 전체 분야로 보거나 1분 맞춤 견적으로 직접 요청해 보세요.</span><button type="button" class="btn btn--secondary btn--sm" data-reset-catalog>전체 분야 보기</button></div>`;
    grid.querySelector("[data-reset-catalog]")?.addEventListener("click", () => {
      state.activeCategory = "all";
      state.searchQuery = "";
      const si = document.getElementById("globalSearchInput");
      if (si) si.value = "";
      renderCategories();
      renderCatalogCategoryPills();
      renderCatalog();
      renderPartners();
      syncUrlState();
    });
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
              <div class="product-card__cat">${esc(prd.catLabel)}</div>
              <h3 class="product-card__title" style="margin-top:4px;">${esc(prd.name)}</h3>
              <div class="product-card__brand">${esc(prd.brand)}</div>
            </div>
            <button type="button" class="heart-btn ${liked ? "is-liked" : ""}" data-wish-id="${esc(prd.id)}" aria-label="찜하기 토글" aria-pressed="${liked}">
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
              ${Object.entries(prd.specs).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}
              <dt>배송 · 설치</dt><dd>${esc(prd.shipping)}</dd>
              <dt>보증 기간</dt><dd>${esc(prd.warranty)}</dd>
              <dt>비용 기준</dt><dd>VAT 별도 · 사다리차/양중 별도</dd>
            </dl>
          </details>
        </div>

        <div class="product-card__actions">
          <button type="button" class="btn ${compared ? "btn--signal" : "btn--secondary"} btn--sm" data-compare-id="${esc(prd.id)}">
            ${compared ? "비교함 담김 ✓" : "비교함 담기"}
          </button>
          <button type="button" class="btn btn--primary btn--sm" data-prd-quote="${esc(prd.id)}">견적 요청</button>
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

  const shouldOpen = state.compareIds.length > 0 && state.mode === "quote";
  document.body.classList.toggle("has-compare-tray", shouldOpen);
  if (!shouldOpen) {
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
          ? `<span class="compare-pill">${esc(p.name.slice(0, 14))}… <button type="button" data-rm-cmp="${esc(id)}" aria-label="${esc(p.name)} 제거">✕</button></span>`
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
            ${list.map((p) => `<th>${esc(p.name)}<div style="font-size:0.78rem;font-weight:500;color:var(--color-muted);">${esc(p.brand)}</div></th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr><th>기준 단가 (VAT 별도)</th>${list.map((p) => `<td class="mono" style="font-weight:800;">${fmtWon(p.price)}</td>`).join("")}</tr>
          <tr><th>48개월 리스 월 예상</th>${list.map((p) => `<td class="mono" style="color:var(--color-verify);font-weight:700;">${p.leaseMonthly ? `월 ${fmtWon(p.leaseMonthly)}` : "일시불·시공"}</td>`).join("")}</tr>
          <tr><th>배송 · 설치비 조건</th>${list.map((p) => `<td>${esc(p.shipping)}</td>`).join("")}</tr>
          <tr><th>보증 · A/S</th>${list.map((p) => `<td>${esc(p.warranty)}</td>`).join("")}</tr>
          <tr><th>핵심 규격</th>${list.map((p) => `<td>${Object.entries(p.specs).map(([k, v]) => `<div><strong>${esc(k)}:</strong> ${esc(v)}</div>`).join("")}</td>`).join("")}</tr>
        </tbody>
      </table>
    </div>
  `;
  const bundleBtn = document.getElementById("compareBundleQuoteBtn");
  if (bundleBtn) bundleBtn.textContent = `비교한 ${list.length}개 모델 일괄 견적 요청`;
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
    if (state.marketFilter === "under10") {
      if (item.price > 100000) return false;
    } else if (state.marketFilter !== "all" && !item.filter.includes(state.marketFilter)) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.region} ${item.sellerName} ${item.desc} ${item.transport}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById("marketResultCount").textContent = `${list.length}건 표시 중`;

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:28px;border:1px dashed var(--color-rule-strong);border-radius:var(--radius-md);color:var(--color-ink-2);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span>조건에 맞는 장터 매물이 없습니다. 키워드 알림을 등록하거나 전체 매물을 확인해 보세요.</span><button type="button" class="btn btn--secondary btn--sm" data-reset-market>전체 매물 보기</button></div>`;
    grid.querySelector("[data-reset-market]")?.addEventListener("click", () => {
      state.marketFilter = "all";
      state.searchQuery = "";
      const si = document.getElementById("globalSearchInput");
      if (si) si.value = "";
      document.querySelectorAll("#marketFilterPills [data-mfilter]").forEach((b) => b.classList.toggle("is-active", b.dataset.mfilter === "all"));
      renderMarket();
    });
    return;
  }

  grid.innerHTML = list.map((item) => {
    const liked = state.wishlist.has(item.id);
    const statusCls = item.status === "예약중" ? "market-status--reserved" : item.status === "거래완료" ? "market-status--sold" : "";
    return `
      <article class="market-card">
        <div>
          <div class="market-card__thumb">
            <img src="${safeImgSrc(item.img)}" alt="${esc(item.title)}" loading="lazy">
            <span class="market-status ${statusCls}">${esc(item.status)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-top:12px;">
            <div>
              <div style="font-size:0.78rem;font-weight:700;color:var(--color-muted);">${esc(item.region)} · ${esc(item.sellerType)}</div>
              <h3 style="font-size:1rem;line-height:1.35;margin-top:2px;">${esc(item.title)}</h3>
            </div>
            <button type="button" class="heart-btn ${liked ? "is-liked" : ""}" data-wish-id="${esc(item.id)}" aria-label="찜하기 토글" aria-pressed="${liked}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${liked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5s-7.5-4.8-9.3-9.2C1.2 7.7 3.7 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.7 1.1-1.6 2.8-2.7 4.8-2.7 3.5 0 6 3.2 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2Z"/></svg>
            </button>
          </div>
          <div class="market-card__price" style="margin-top:8px;">${fmtWon(item.price)}</div>
          <div class="market-card__tags" style="margin-top:8px;">
            <span class="meta-chip">${esc(item.transport)}</span>
            ${item.safePay ? `<span class="meta-chip meta-chip--verify">안전결제</span>` : ""}
            ${item.taxInvoice ? `<span class="meta-chip">세금계산서</span>` : ""}
          </div>
        </div>
        <button type="button" class="btn btn--secondary btn--sm" data-mk-detail="${esc(item.id)}" style="width:100%;">상세 · 안전결제 계산</button>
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
      <img src="${safeImgSrc(item.img)}" alt="${esc(item.title)}" style="width:100%;height:100%;object-fit:cover;">
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
      <div style="font-family:var(--font-display);font-size:1.6rem;font-weight:800;">${fmtWon(item.price)}</div>
      <div style="font-size:0.875rem;color:var(--color-ink-2);">${esc(item.sellerName)} · 매너 ${esc(item.manner)} · ${esc(item.region)}</div>
    </div>
    <div class="market-card__tags">
      <span class="meta-chip">${esc(item.year)}</span>
      <span class="meta-chip">${esc(item.transport)}</span>
      ${item.taxInvoice ? `<span class="meta-chip meta-chip--verify">세금계산서 가능</span>` : ""}
      ${item.bulkDiscount ? `<span class="meta-chip">일괄 구매 할인</span>` : ""}
    </div>
    <p style="font-size:0.95rem;color:var(--color-ink-2);line-height:1.6;">${esc(item.desc)}</p>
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
          <span class="meta-chip" style="margin-right:6px;">${esc(item.status)}</span>
          <strong>${esc(item.title)}</strong>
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
      state.wishlist.delete(id);
      updateBadges();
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
  const mib = document.getElementById("mobileInboxBadge");
  if (mib) mib.textContent = String(state.inboxQuotes.length);
  const pl = document.getElementById("partnerLeadBadge");
  if (pl) pl.textContent = String(state.leads.filter((l) => l.status === "대기중").length);
}

function openWishlistDrawer() {
  const items = [];
  state.wishlist.forEach((id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (p) items.push({ id: p.id, cat: p.cat, rawPrice: p.price, kind: "기구 스펙", title: p.name, price: fmtWon(p.price), sub: p.brand });
    const m = state.marketItems.find((x) => x.id === id);
    if (m) items.push({ id: m.id, cat: "used", rawPrice: m.price, kind: "장터 매물", title: m.title, price: fmtWon(m.price), sub: `${m.region} · ${m.status}` });
  });

  const html = items.length
    ? `
      <div style="display:grid;gap:12px;">
        ${items.map((it) => `
          <div style="padding:14px;border:1px solid var(--color-rule);border-radius:var(--radius-md);display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="meta-chip">${esc(it.kind)}</span>
              <button type="button" class="nav-text-btn" style="height:32px;font-size:0.82rem;" data-rm-wish="${esc(it.id)}">삭제</button>
            </div>
            <strong>${esc(it.title)}</strong>
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span style="font-size:0.84rem;color:var(--color-muted);">${esc(it.sub)}</span>
              <strong class="mono">${esc(it.price)}</strong>
            </div>
          </div>
        `).join("")}
      </div>
      <button type="button" class="btn btn--primary" id="wishBundleQuoteBtn" style="width:100%;margin-top:8px;">찜한 ${items.length}건 일괄 비교 견적 요청</button>
    `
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
  document.getElementById("wishBundleQuoteBtn")?.addEventListener("click", () => {
    const cats = Array.from(new Set(items.map((x) => x.cat).filter(Boolean)));
    const sumMan = Math.round(items.reduce((acc, x) => acc + (x.rawPrice || 0), 0) / 10000);
    closeDrawer(false);
    openQuoteWizard({
      presetCategories: cats.length ? cats : ["new"],
      budget: sumMan > 0 ? mapBudgetToTier(sumMan) : undefined,
      detail: `[찜목록 ${items.length}건 일괄 견적 요청]\n` + items.map((x) => `- ${x.title} (${x.price})`).join("\n")
    });
  });
}

// ==========================================================================
// 4-STEP 1-MINUTE QUOTE WIZARD + QUOTE INBOX
// ==========================================================================
function updateQuoteMatchCounter() {
  const el = document.getElementById("quoteMatchCounter");
  if (!el) return;
  const region = document.getElementById("qRegion")?.value || state.region;
  const space = document.getElementById("qSpaceType")?.value || "";
  const cats = Array.from(document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked')).map((i) => i.value);
  const needS2b = space.includes("관공서") || Array.from(document.querySelectorAll('#quoteWizardForm input[name="qOpt"]:checked')).some((i) => i.value.includes("S2B"));

  const matched = state.partners.filter((p) => {
    if (needS2b && !p.s2b) return false;
    if (cats.length && !cats.some((c) => p.categories.includes(c))) return false;
    return p.region === region || p.nationwide;
  });
  const localN = matched.filter((p) => p.region === region).length;
  const natN = matched.filter((p) => p.region !== region).length;
  el.textContent = `현재 조건 매칭 가능: ${region} ${localN}곳 + 전국 추천 ${natN}곳`;
}

function toggleQuoteBranches() {
  const checked = Array.from(document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked')).map((i) => i.value);
  const relocBox = document.getElementById("relocateBranchBox");
  if (relocBox) relocBox.hidden = !checked.includes("relocate");

  const space = document.getElementById("qSpaceType")?.value || "";
  const s2bOpt = Array.from(document.querySelectorAll('#quoteWizardForm input[name="qOpt"]:checked')).some((i) => i.value.includes("S2B"));
  const s2bBox = document.getElementById("s2bBranchBox");
  if (s2bBox) s2bBox.hidden = !(space.includes("관공서") || s2bOpt);
  updateQuoteMatchCounter();
}

function openQuoteWizard(opts = {}) {
  state.quoteStep = opts.startStep || 1;
  const saved = safeStorage.get("fh_quote_draft", {});

  const catWrap = document.getElementById("quoteCategoryChecks");
  const presetCats = opts.presetCategories || saved.categories || ["new"];
  catWrap.innerHTML = CATEGORIES.map((c) => `
    <label class="check-box">
      <input type="checkbox" name="qCat" value="${c.id}" ${presetCats.includes(c.id) ? "checked" : ""}>
      <span>${c.name}</span>
    </label>
  `).join("");

  catWrap.querySelectorAll('input[name="qCat"]').forEach((cb) => cb.addEventListener("change", () => {
    toggleQuoteBranches();
    saveQuoteDraft();
  }));

  document.getElementById("qRegion").value = opts.region || saved.region || state.region;
  if (opts.spaceType) document.getElementById("qSpaceType").value = opts.spaceType;
  else if (saved.spaceType) document.getElementById("qSpaceType").value = saved.spaceType;
  if (opts.budget) document.getElementById("qBudget").value = opts.budget;
  else if (saved.budget) document.getElementById("qBudget").value = saved.budget;

  document.getElementById("qArea").value = opts.area || saved.area || "";
  document.getElementById("qTargetPartner").value = opts.targetPartner || "";
  if (saved.floor) document.getElementById("qFloor").value = saved.floor;
  if (saved.elevator) document.getElementById("qElevator").value = saved.elevator;
  document.getElementById("qDetail").value = opts.detail || saved.detail || "";
  if (saved.name) document.getElementById("qName").value = saved.name;
  if (saved.phone) document.getElementById("qPhone").value = saved.phone;

  toggleQuoteBranches();
  syncQuoteStepUI();
  openModal("quoteModal");
}

function saveQuoteDraft() {
  const categories = Array.from(document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked')).map((i) => i.value);
  safeStorage.set("fh_quote_draft", {
    categories,
    region: document.getElementById("qRegion")?.value || state.region,
    spaceType: document.getElementById("qSpaceType")?.value || "",
    budget: document.getElementById("qBudget")?.value || "",
    area: document.getElementById("qArea")?.value || "",
    floor: document.getElementById("qFloor")?.value || "",
    elevator: document.getElementById("qElevator")?.value || "",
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
    const stepNum = i + 1;
    b.className = "wizard-step" + (stepNum < s ? " is-done" : stepNum === s ? " is-current" : "");
    if (stepNum === s) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
  document.getElementById("quotePrevBtn").hidden = s === 1;
  document.getElementById("quoteNextBtn").hidden = s === 4;
  document.getElementById("quoteNextBtn").textContent = `다음 단계 (${s}/4)`;
  document.getElementById("quoteSubmitBtn").hidden = s !== 4;
}

function submitQuoteWizard() {
  const cats = Array.from(document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked')).map((i) => i.value);
  if (!cats.length) {
    state.quoteStep = 1;
    syncQuoteStepUI();
    showToast("필요한 분야를 최소 1개 이상 선택해 주세요.");
    return;
  }

  const name = document.getElementById("qName").value.trim();
  const phone = document.getElementById("qPhone").value.trim();
  const consent = document.getElementById("qConsent").checked;

  if (!name) {
    showToast("담당자 성함 또는 닉네임을 입력해 주세요.");
    document.getElementById("qName").focus();
    return;
  }
  if (!/^01[0-9]-?\d{3,4}-?\d{4}$/.test(phone)) {
    showToast("휴대폰 번호 형식을 확인해 주세요. (예: 010-1234-5678)");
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
  const floor = document.getElementById("qFloor").value.trim();
  const elevator = document.getElementById("qElevator").value;
  const opts = Array.from(document.querySelectorAll('#quoteWizardForm input[name="qOpt"]:checked')).map((i) => i.value);
  const s2bDocs = Array.from(document.querySelectorAll('#quoteWizardForm input[name="qS2bDoc"]:checked')).map((i) => i.value);
  const needS2b = space.includes("관공서") || opts.some((o) => o.includes("S2B")) || s2bDocs.length > 0;

  // Match real partners from state.partners
  const pool = state.partners.filter((p) => {
    if (needS2b && !p.s2b) return false;
    return (p.region === region || p.nationwide) && cats.some((c) => p.categories.includes(c));
  });
  const picked = (pool.length >= 2 ? pool : state.partners).slice(0, 3);
  const siteNote = [floor ? `${floor}` : null, elevator, opts.length ? opts.join("·") : null, s2bDocs.length ? s2bDocs.join("·") : null]
    .filter(Boolean)
    .join(" / ");

  const responses = picked.map((p, idx) => ({
    partner: idx === 0 && target ? target : p.name,
    tier: p.tierLabel,
    price: idx === 0
      ? (budget === "1,000만원 미만" ? "840만 원 (예시)" : budget === "1억원 이상" ? "1억 1,400만 원 (예시)" : "표준 비교가 산출 완료")
      : idx === 1 ? "맞춤 제안가 도착 (상세 협의)" : "예산 절감 혼합 제안가",
    lease: p.categories.includes("lease") ? "48개월 리스 분납 가능" : "세금계산서·카드/이체",
    leadTime: p.installMode || "계약 후 7~14일 이내 설치",
    warranty: p.asSla || "프레임 5년 · 소모품 1년",
    note: `${siteNote ? `[현장 반영: ${siteNote}] ` : ""}${p.desc.slice(0, 56)}…`,
    revealed: false,
    safePhone: `0507-1${380 + idx * 47}-${2201 + idx * 319}`
  }));

  const detailNote = document.getElementById("qDetail")?.value.trim() || "";
  const catNames = cats.map((cid) => CATEGORIES.find((c) => c.id === cid)?.name || cid).join(", ");
  const hasLiveWebhook = Boolean((LEAD_DISPATCH_CONFIG?.webhookUrl || "").trim());

  // 1단계 관리자 실시간 알림 전송 (구글시트 / 이메일 웹훅)
  dispatchAdminLead("비교견적 신청", {
    customerName: name,
    customerPhone: phone,
    region,
    spaceType: space,
    area,
    budget,
    categories: catNames,
    targetPartner: target || "전체 매칭",
    siteCondition: siteNote || "현장 조건 협의",
    detailNote: detailNote || "-"
  });

  state.inboxQuotes.unshift({
    id: `qt-${Date.now()}`,
    createdAt: hasLiveWebhook ? "방금 운영팀 실시간 접수 · 비교 견적 매칭 완료" : "방금 도착 · 조건 맞춤 매칭 완료",
    summary: `${region} · ${area} ${space} · ${budget}${target ? ` · 지정: ${target}` : ""}`,
    siteMeta: siteNote || "현장 조건 협의",
    responses
  });

  safeStorage.set("fh_quote_draft", {});
  document.getElementById("quoteWizardForm")?.reset();
  const fStatus = document.getElementById("qSiteFileStatus");
  if (fStatus) fStatus.textContent = "도면이나 빈 상가 사진을 올리면 훨씬 정확한 견적이 도착합니다.";
  updateBadges(true);
  closeAllModals();
  showToast(
    hasLiveWebhook
      ? `운영팀에 실시간 접수되었으며, 조건 맞춤 비교 견적 ${responses.length}건이 견적함에 도착했습니다.`
      : `조건에 맞는 비교 견적 ${responses.length}건이 내 견적함에 도착했습니다.`
  );
  openInboxModal();
}

function openInboxModal() {
  const body = document.getElementById("inboxModalBody");
  const todayStr = new Date().toISOString().slice(0, 10);
  body.innerHTML =
    `<div style="font-size:0.82rem;color:var(--color-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
      <span>피트니스허브 표준 비교 견적서 · 발행일 ${todayStr}</span>
      <span>모든 금액은 부가세(VAT 10%) 별도 참고 기준입니다.</span>
    </div>` +
    state.inboxQuotes.map((q, qIdx) => `
      <div style="border:1px solid var(--color-rule);border-radius:var(--radius-md);padding:18px;display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
          <div>
            <strong>${esc(q.summary)}</strong>
            ${q.siteMeta ? `<div style="font-size:0.8rem;color:var(--color-muted);margin-top:3px;">현장·서류 조건: ${esc(q.siteMeta)}</div>` : ""}
          </div>
          <span class="meta-chip meta-chip--verify">${esc(q.createdAt)}</span>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>파트너</th><th>제안 금액 / 리스</th><th>납기 · 보증</th><th>050 안심 연결</th></tr>
            </thead>
            <tbody>
              ${q.responses.map((r, rIdx) => {
                const matchedPartner = state.partners.find((p) => p.name === r.partner);
                const partnerCell = matchedPartner
                  ? renderPartnerIdentityHtml(matchedPartner, "quote")
                  : `<strong>${esc(r.partner)}</strong><div style="font-size:0.78rem;color:var(--color-muted);margin-top:2px;">${esc(r.tier)}</div>`;
                return `
                <tr>
                  <td>${partnerCell}</td>
                  <td>
                    <strong class="mono">${esc(r.price)}</strong>
                    <div style="font-size:0.8rem;color:var(--color-verify);">${esc(r.lease)}</div>
                  </td>
                  <td>
                    <div style="font-size:0.85rem;">${esc(r.leadTime)}</div>
                    <div style="font-size:0.8rem;color:var(--color-muted);margin-top:2px;">${esc(r.note)}</div>
                  </td>
                  <td>
                    ${r.revealed
                      ? `<div class="mono" style="font-weight:800;color:var(--color-verify);">${esc(r.safePhone)}</div><div style="font-size:0.75rem;color:var(--color-muted);">안심번호 연결됨</div>`
                      : `<button type="button" class="btn btn--primary btn--sm" data-reveal-safe="${qIdx}:${rIdx}">050 번호 공개</button>`
                    }
                  </td>
                </tr>
              `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `).join("") +
    `<div class="cost-boundary-note">
      <span>1층·화물EV 기준 참고가이며, 사다리차·계단 양중비는 현장 실측 후 별도 안내됩니다.</span>
      <button type="button" class="inline-link-btn" data-open-checklist>계약 전 필수 확인 5가지</button>
    </div>`;

  body.querySelectorAll("[data-reveal-safe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [qi, ri] = btn.dataset.revealSafe.split(":").map(Number);
      state.inboxQuotes[qi].responses[ri].revealed = true;
      showToast("선택하신 파트너에게만 050 안심번호가 안전하게 연결되었습니다.");
      openInboxModal();
    });
  });
  body.querySelector("[data-open-checklist]")?.addEventListener("click", openContractChecklistModal);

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
  const myPartner = state.partners.find((p) => p.id === "p-dh") || state.partners[0];
  const curLogoMode = myPartner?.logoMode === "logo" ? "logo" : "text";
  const visibleLeads = state.partnerMyCatOnly
    ? state.leads.filter((l) => ["new", "freeweight", "flooring"].includes(l.cat))
    : state.leads;

  body.innerHTML = `
    <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--color-paper-2);border:1px solid var(--color-rule-strong);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
      <div>
        <strong style="font-size:0.95rem;">홈페이지 · 결재용 견적서 브랜드 표시 설정 (Pro · Premium 혜택)</strong>
        <div style="font-size:0.82rem;color:var(--color-ink-2);margin-top:2px;">선택 즉시 파트너 목록, 공식 브랜드관, 고객 결재용 PDF 견적서에 실시간 반영됩니다.</div>
      </div>
      <div class="segmented" id="pcLogoModeSeg" data-active="${curLogoMode}" role="tablist" aria-label="파트너 로고 표시 전환">
        <span class="segmented__thumb" aria-hidden="true"></span>
        <button type="button" class="segmented__btn" role="tab" aria-selected="${curLogoMode === "text"}" data-pc-logo="text">상호명 표시</button>
        <button type="button" class="segmented__btn" role="tab" aria-selected="${curLogoMode === "logo"}" data-pc-logo="logo">브랜드 로고</button>
      </div>
    </div>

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

  document.querySelectorAll("#pcLogoModeSeg [data-pc-logo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!myPartner) return;
      myPartner.logoMode = btn.dataset.pcLogo;
      renderPartners();
      renderOfficialStrip();
      openPartnerCenter();
      showToast(myPartner.logoMode === "logo"
        ? "홈페이지와 결재용 견적서에 브랜드 로고가 표시되도록 변경했습니다."
        : "홈페이지와 견적서에 텍스트 상호명으로 표시되도록 변경했습니다.");
    });
  });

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
let pendingPartnerLogoDataUrl = "";

function syncPartnerJoinLogoUI() {
  const tier = document.getElementById("pjTier")?.value || "Pro";
  const isBasic = tier === "Basic";
  const basicNote = document.getElementById("pjLogoBasicNote");
  const controls = document.getElementById("pjLogoControls");
  const badge = document.getElementById("pjLogoTierBadge");
  const seg = document.getElementById("pjDisplayModeSegmented");
  const uploadWrap = document.getElementById("pjLogoUploadWrap");

  if (basicNote) basicNote.hidden = !isBasic;
  if (controls) controls.hidden = isBasic;
  if (badge) badge.textContent = isBasic ? "Pro · Premium 전용" : `${tier} 혜택 활성화`;
  if (!isBasic && seg && uploadWrap) {
    uploadWrap.hidden = seg.dataset.active !== "logo";
  }
}

function openPartnerJoinModal(defaultTier = "Pro") {
  document.getElementById("pjTier").value = defaultTier;
  document.getElementById("pjRegion").value = state.region;
  pendingPartnerLogoDataUrl = "";
  const seg = document.getElementById("pjDisplayModeSegmented");
  if (seg) {
    seg.dataset.active = "text";
    seg.querySelectorAll("[data-pj-logo-mode]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pjLogoMode === "text")));
  }
  const prev = document.getElementById("pjLogoPreview");
  if (prev) prev.innerHTML = `<span style="font-size:0.82rem;color:var(--color-muted);">투명 배경 PNG/WEBP/JPG 로고를 올리면 파트너 카드·결재용 PDF 견적서에 고정 규격으로 깔끔하게 들어갑니다.</span>`;
  syncPartnerJoinLogoUI();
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
  const mobileReg = document.getElementById("mobileRegionLabel");
  if (mobileReg) mobileReg.textContent = state.region.split(" · ")[0];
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
// URL QUERY ROUTING & MODE SWITCHER (비교 견적 ↔ 중고 · 신품 장터)
// ==========================================================================
function syncUrlState() {
  try {
    const params = new URLSearchParams();
    if (state.mode === "market") params.set("mode", "market");
    if (state.activeCategory !== "all") params.set("cat", state.activeCategory);
    if (state.partnerFilter !== "all") params.set("pfilter", state.partnerFilter);
    if (state.searchQuery.trim()) params.set("q", state.searchQuery.trim());
    const qs = params.toString();
    const nextUrl = qs ? `${location.pathname}?${qs}` : location.pathname;
    history.replaceState(null, "", nextUrl);

    if (state.mode === "market") {
      document.title = "중고 · 신품 직거래 장터 — 피트니스허브 (FITNESS HUB)";
    } else if (state.activeCategory !== "all") {
      const cName = CATEGORIES.find((c) => c.id === state.activeCategory)?.name || "기구";
      document.title = `${cName} 비교 견적 — 피트니스허브 (FITNESS HUB)`;
    } else {
      document.title = "피트니스허브 (FITNESS HUB) — 헬스장·PT샵 기구·바닥재·시공 비교 견적 & 중고 장터";
    }
  } catch {
    /* ignore history restrictions */
  }
}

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

  if (mode === "market") {
    renderMarket();
  } else {
    renderPartners();
    renderCatalog();
  }
  renderCompareTray();
  syncUrlState();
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
    title: "계약 전 필수 확인 5가지 (B2B 표준 체크리스트)",
    body: "상업용 기구 거래 분쟁 예방을 위한 5가지 필수 확인 사항입니다.",
    html: `
      <ol style="margin:0;padding-left:20px;display:grid;gap:10px;color:var(--color-ink-2);line-height:1.65;">
        <li><strong style="color:var(--color-ink);">VAT·운송·양중비 귀속 확인:</strong> 부가세(10%) 포함 여부와 1층·화물EV 외 사다리차/계단 양중 실비 부담 주체를 견적서에 명시하세요.</li>
        <li><strong style="color:var(--color-ink);">신품/리퍼 구분 및 제조연식:</strong> 중고·리퍼 혼합 구성일 경우 모델별 연식과 케이블·베어링 교체 이력을 서면으로 확인하세요.</li>
        <li><strong style="color:var(--color-ink);">설치 검수 후 잔금 지급:</strong> 계약금·중도금·잔금 비율을 나누고, 최종 잔금은 현장 설치 및 작동 검수 완료 후 지급하는 것이 안전합니다.</li>
        <li><strong style="color:var(--color-ink);">프레임 vs 소모품 보증기간 분리:</strong> 철제 프레임(통상 3~5년)과 케이블·벨트·시트 등 소모품(통상 6개월~1년)의 무상 A/S 기준을 확인하세요.</li>
        <li><strong style="color:var(--color-ink);">세금계산서·관공서 S2B 서류:</strong> 학교·관공서·기업은 납품 전 세금계산서 발행일, 직인 견적서, 후불 결제 가능 여부를 미리 확정하세요.</li>
      </ol>
    `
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

  // Isolate all closed modals & drawer from Tab order on load
  document.querySelectorAll(".modal-backdrop, #rightDrawer").forEach((el) => {
    el.inert = true;
    el.setAttribute("aria-hidden", "true");
  });

  // Initial Renders
  initHeroBanner();
  initEasyGuideBar();
  initLargeTextToggle();
  initFloatingConsultDock();
  initBillingToggle();
  renderCategories();
  renderOfficialStrip();
  initInteractiveCadStudio();
  updateSimulator(true);
  renderSampleQuotes();
  renderPartners();
  renderCatalogCategoryPills();
  renderCatalog();
  renderMarket();
  renderAddressResults("");
  syncRegionUI();
  syncAuthUI();
  updateBadges();
  initMotionSystem();

  // Apply URL Query Params (Deep-links: ?partner=, ?mode=, ?cat=, ?pfilter=, ?q=)
  const urlParams = new URLSearchParams(location.search);
  const qParam = urlParams.get("q");
  if (qParam) {
    state.searchQuery = qParam;
    const si = document.getElementById("globalSearchInput");
    if (si) si.value = qParam;
  }
  const catParam = urlParams.get("cat");
  if (catParam && CATEGORIES.some((c) => c.id === catParam)) {
    state.activeCategory = catParam;
    renderCategories();
    renderCatalogCategoryPills();
    renderCatalog();
  }
  const pfParam = urlParams.get("pfilter");
  if (pfParam) {
    state.partnerFilter = pfParam;
    document.querySelectorAll("#partnerFilterPills [data-pfilter]").forEach((b) => b.classList.toggle("is-active", b.dataset.pfilter === pfParam));
    renderPartners();
  }
  if (urlParams.get("mode") === "market") {
    setMode("market");
  } else if (qParam) {
    renderPartners();
    renderCatalog();
  }
  const partnerParam = urlParams.get("partner");
  if (partnerParam && state.partners.some((p) => p.id === partnerParam)) {
    setTimeout(() => openPartnerDossierModal(partnerParam), 120);
  }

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

  // Global Search (debounced, works seamlessly in BOTH Quote & Market modes!)
  const searchInput = document.getElementById("globalSearchInput");
  let searchTimer = null;
  searchInput?.addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.searchQuery = e.target.value;
      if (state.mode === "market") {
        renderMarket();
      } else {
        renderPartners();
        renderCatalog();
      }
      syncUrlState();
    }, 130);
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
      updateSimulator(true);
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
    const { prof, area, estBudgetMan } = getCurrentSimNumbers();
    const spaceMap = {
      gym: { spaceType: "상업용 헬스장", cats: ["new", "freeweight", "flooring"] },
      pt: { spaceType: "PT샵 · 개인 스튜디오", cats: ["new", "freeweight", "flooring"] },
      pilates: { spaceType: "필라테스 · 요가", cats: ["new", "small", "interior"] },
      home: { spaceType: "개인 홈짐", cats: ["new", "freeweight", "flooring"] }
    };
    const mapped = spaceMap[state.simSpace] || spaceMap.gym;
    const wall = cadState.wall;
    const totalWall = wall.w * wall.h;
    const shapeMeta = getWallShapeMeta(wall);
    const sqm = Math.round(area * 3.3058);
    const widthM = Number(Math.sqrt(sqm * shapeMeta.aspect).toFixed(1));
    const depthM = Number((sqm / widthM).toFixed(1));
    const zoneLines = cadState.zones
      .map((z) => {
        const share = (z.w * z.h) / totalWall;
        return `${z.name} 약 ${Math.max(1, Math.round(area * share))}평(${Math.max(1, Math.round(share * 100))}%)`;
      })
      .join(", ");
    const stampCounts = {};
    cadState.stamps.forEach((s) => { stampCounts[s.label] = (stampCounts[s.label] || 0) + 1; });
    const stampSummary = Object.entries(stampCounts).map(([k, v]) => `${k} ${v}개`).join(", ");

    openQuoteWizard({
      spaceType: mapped.spaceType,
      presetCategories: mapped.cats,
      budget: mapBudgetToTier(estBudgetMan),
      area: `${area}평`,
      detail:
        `[도면 스튜디오 맞춤 배치 연동] ${area}평 ${prof.name} · ${shapeMeta.label}(가로 ${widthM}m × 세로 ${depthM}m / 예상 ${fmtMan(estBudgetMan)})\n` +
        `- 구역 배분: ${zoneLines}` +
        (stampSummary ? `\n- 추가 배치 블록: ${stampSummary}` : "")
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
  document.getElementById("compareBundleQuoteBtn")?.addEventListener("click", () => {
    const list = state.compareIds.map((id) => PRODUCTS.find((x) => x.id === id)).filter(Boolean);
    if (!list.length) return;
    const cats = Array.from(new Set(list.map((p) => p.cat)));
    const sumMan = Math.round(list.reduce((acc, p) => acc + p.price, 0) / 10000);
    closeAllModals();
    openQuoteWizard({
      presetCategories: cats,
      budget: mapBudgetToTier(sumMan),
      detail: `[스펙 비교함 ${list.length}개 모델 일괄 견적 요청]\n` + list.map((p) => `- ${p.name} (${p.brand} · ${fmtWon(p.price)})`).join("\n")
    });
  });

  // Sample Quote Modal Actions
  document.getElementById("samplePrintBtn")?.addEventListener("click", printActiveModal);
  document.getElementById("sampleCopySummaryBtn")?.addEventListener("click", () => {
    const sq = SAMPLE_QUOTES.find((x) => x.id === state.activeSampleId);
    if (!sq) return;
    const text = `[피트니스허브 표준 시세표] ${sq.area} ${sq.type}\n예상 총액: ${sq.totalLabel} (${sq.leaseLabel})\n` +
      sq.items.map((i) => `- ${i.name} (${i.qty}): ${i.price}`).join("\n") +
      `\n* ${sq.vatNote} · ${sq.extraCostNote}`;
    copyPlainText(text, "시세표 요약이 복사되었습니다. 카카오톡이나 사내 메신저에 바로 붙여넣으세요.");
  });
  document.getElementById("sampleApplyBtn")?.addEventListener("click", () => applySampleToQuote(state.activeSampleId));

  // Quote Wizard Navigation + Clickable Steps + Live S2B/Partner Match Updates
  document.querySelectorAll("#quoteStepBar [data-jump-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveQuoteDraft();
      state.quoteStep = Number(btn.dataset.jumpStep);
      syncQuoteStepUI();
    });
  });
  document.getElementById("qRegion")?.addEventListener("change", () => { updateQuoteMatchCounter(); saveQuoteDraft(); });
  document.getElementById("qSpaceType")?.addEventListener("change", () => { toggleQuoteBranches(); saveQuoteDraft(); });
  document.querySelectorAll('#quoteWizardForm input[name="qOpt"]').forEach((cb) => {
    cb.addEventListener("change", toggleQuoteBranches);
  });
  document.getElementById("quoteNextBtn")?.addEventListener("click", () => {
    if (state.quoteStep === 1) {
      const cnt = document.querySelectorAll('#quoteCategoryChecks input[name="qCat"]:checked').length;
      if (!cnt) {
        showToast("필요한 분야를 최소 1개 이상 선택해 주세요.");
        return;
      }
    }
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
  document.getElementById("inboxPrintPdfBtn")?.addEventListener("click", printActiveModal);
  document.getElementById("inboxCopySummaryBtn")?.addEventListener("click", () => {
    const q = state.inboxQuotes[0];
    if (!q) return;
    const text = `[피트니스허브 비교 견적 요약]\n조건: ${q.summary}\n` +
      q.responses.map((r, i) => `${i + 1}. ${r.partner} (${r.tier}) — ${r.price} / ${r.lease} / ${r.leadTime}`).join("\n") +
      `\n* 부가세 별도 참고 기준 · 상담 확정 시 050 안심번호 연결`;
    copyPlainText(text, "비교 견적 요약이 복사되었습니다. 팀원이나 대표님께 바로 공유하세요.");
  });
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

  document.getElementById("pjTier")?.addEventListener("change", syncPartnerJoinLogoUI);
  document.querySelectorAll("#pjDisplayModeSegmented [data-pj-logo-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.pjLogoMode;
      const seg = document.getElementById("pjDisplayModeSegmented");
      if (seg) {
        seg.dataset.active = mode;
        seg.querySelectorAll("[data-pj-logo-mode]").forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      }
      syncPartnerJoinLogoUI();
    });
  });
  document.getElementById("pjLogoFile")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!/^image\/(png|webp|jpeg|gif)$/.test(f.type) || f.size > 2 * 1024 * 1024) {
      showToast("PNG, WEBP, JPG 형식의 2MB 이하 로고 파일만 업로드할 수 있습니다.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      pendingPartnerLogoDataUrl = safeImgSrc(reader.result);
      const prev = document.getElementById("pjLogoPreview");
      if (prev) {
        prev.innerHTML = `<img src="${pendingPartnerLogoDataUrl}" alt="업로드된 브랜드 로고 미리보기"><span style="font-size:0.82rem;color:var(--color-verify);font-weight:700;">로고 적용 준비 완료</span>`;
      }
    };
    reader.readAsDataURL(f);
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
    const wantLogo = tierRaw !== "Basic" && document.getElementById("pjDisplayModeSegmented")?.dataset.active === "logo" && Boolean(pendingPartnerLogoDataUrl);

    state.partners.unshift({
      id: `p-new-${Date.now()}`,
      name: company,
      tier: tierRaw === "Premium" ? "official" : tierRaw === "Pro" ? "pro" : "basic",
      tierLabel: tierRaw === "Premium" ? "공식 파트너" : tierRaw === "Pro" ? "PRO 파트너" : "일반 파트너",
      monogram: company.replace(/\s+/g, "").slice(0, 2),
      logoMode: wantLogo ? "logo" : "text",
      logoImg: wantLogo ? pendingPartnerLogoDataUrl : "",
      region,
      nationwide: tierRaw !== "Basic",
      address: srAddr || `${region} 신규 등록 파트너`,
      categories: cats.length ? cats : ["new"],
      s2b: false,
      showroom: hasShowroom,
      showroomInfo: hasShowroom ? `${srHours || "운영시간 문의"} (${srAddr || region})` : "",
      desc,
      ratings: { price: "집계중", install: "집계중", as: "신규" },
      bizVerified: true,
      bizYears: "신규 사업자 검수 완료",
      asSla: "A/S 정책 협의",
      installMode: `${region} 배송·설치`,
      docs: ["세금계산서 발행 가능"],
      tags: [
        ...cats.slice(0, 2).map((cid) => CATEGORIES.find((x) => x.id === cid)?.name || cid),
        ...(hasShowroom ? ["전시장 체험 가능"] : [])
      ]
    });

    // 1단계 관리자 실시간 입점 알림 전송
    const hasLiveWebhook = Boolean((LEAD_DISPATCH_CONFIG?.webhookUrl || "").trim());
    dispatchAdminLead("파트너 입점 신청", {
      company,
      tier: tierRaw,
      region,
      categories: cats.map((cid) => CATEGORIES.find((x) => x.id === cid)?.name || cid).join(", "),
      showroom: hasShowroom ? `${srAddr || region} (${srHours || "운영시간 문의"})` : "없음",
      logoMode: wantLogo ? "브랜드 로고 사용" : "상호명 표기",
      description: desc
    });

    document.getElementById("partnerJoinForm")?.reset();
    document.getElementById("pjShowroomFields").hidden = true;
    closeAllModals();
    renderPartners();
    showToast(
      hasLiveWebhook
        ? `${company} 파트너 입점 신청이 운영팀에 실시간 접수되었으며 목록에 반영되었습니다.`
        : `${company} 파트너 입점이 완료되어 목록에 바로 반영되었습니다.`
    );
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
    const files = Array.from(e.target.files || [])
      .filter((f) => /^image\/(jpeg|png|webp|gif)$/.test(f.type) && f.size <= 5 * 1024 * 1024)
      .slice(0, 5);
    const wrap = document.getElementById("mcPhotoPreview");
    wrap.innerHTML = "";
    if ((e.target.files?.length || 0) > 0 && files.length === 0) {
      showToast("JPG, PNG, WEBP, GIF 형식의 5MB 이하 이미지만 첨부할 수 있습니다.");
      return;
    }
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement("img");
        img.src = safeImgSrc(reader.result);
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
    const previewImg = safeImgSrc(document.querySelector("#mcPhotoPreview img")?.src || "assets/equipment-detail.jpg");
    const newItem = {
      id,
      title,
      price,
      region: document.getElementById("mcRegion").value,
      filter: Array.from(new Set(price <= 100000 ? ["under10", "personal"] : ["personal"])),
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
    document.getElementById("marketCreateForm")?.reset();
    document.getElementById("mcPhotoPreview").innerHTML = "";
    document.getElementById("mcPriceGuide").textContent = "";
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
      document.getElementById("infoModalBody").innerHTML = doc.html || `<p style="line-height:1.7;color:var(--color-ink-2);">${doc.body}</p>`;
      openModal("infoModal");
    });
  });

  document.getElementById("footerInquiryBtn")?.addEventListener("click", openSimpleInquiryModal);

  document.getElementById("footerKakaoBtn")?.addEventListener("click", openKakaoConsultModal);

  // Global Modal Close, Focus Trap & Unified Escape Key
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
    const activeDialog = document.querySelector(".modal-backdrop.is-open, .drawer-backdrop.is-open");
    if (e.key === "Escape") {
      if (activeDialog) closeAllModals();
      return;
    }
    if (e.key === "Tab" && activeDialog) {
      const focusables = getFocusableElements(activeDialog);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
