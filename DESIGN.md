# FITNESS HUB — Design & Motion System Specification

- **Client**: 피트니스허브 (FITNESS HUB · 동화스포츠 공정 중개 플랫폼)
- **Design Standard**: Impeccable v4.13.1 Craft Floor + Hallmark v2.0.0 Custom Direction
- **Theme Posture**: Custom · *Architectural Calibration Studio* (Light Mineral Ground / Deep Obsidian Anchor / Calibrated Signal Vermilion)
- **Container Max Width**: `1400px` (Desktop full-bleed clarity per user preference)

## 1. Visual World & Color Tokens (OKLCH)
- `--color-paper`: `oklch(97.4% 0.004 245)` (Cool-warm mineral stone white — welcoming, never sterile `#FFFFFF`)
- `--color-paper-2`: `oklch(94.6% 0.006 245)` (Architectural limestone well surface)
- `--color-surface`: `oklch(99.2% 0.002 245)` (Crisp elevated specification sheet)
- `--color-obsidian`: `oklch(17.5% 0.010 245)` (Forged iron anchor surface for authority bands & primary action)
- `--color-obsidian-2`: `oklch(23.0% 0.012 245)` (Secondary iron elevation)
- `--color-ink`: `oklch(18.5% 0.010 245)` (Primary copy, >12:1 contrast on paper)
- `--color-ink-2`: `oklch(42.0% 0.012 245)` (Secondary copy, >6.5:1 contrast)
- `--color-muted`: `oklch(54.0% 0.010 245)` (Metadata & captions, ≥4.5:1 contrast)
- `--color-rule`: `oklch(87.5% 0.008 245)` (1px architectural hairline)
- `--color-accent`: `oklch(56.5% 0.175 34)` (Calibrated Signal Vermilion-Copper — <5% viewport footprint, precision signal only)
- `--color-accent-ink`: `oklch(98.5% 0.004 34)`
- `--color-verify`: `oklch(43.5% 0.105 158)` (Deep Mineral Forest — verified partner / safe trade indicator)

## 2. Typography (2 Families + 1 Calibrated Outlier)
- **Primary Korean & UI Sans**: `SUIT Variable`, `Pretendard`, `Apple SD Gothic Neo`, `Malgun Gothic`, sans-serif (Weights: `400`, `600`, `800`)
- **Wordmark & Display Figures**: `Archivo`, sans-serif (Weight: `800`, tight tracking `-0.03em`)
- **Calibrated Measurements Outlier**: `IBM Plex Mono`, monospace (Strictly for CAD dimensions, area `평/m²`, and tabular currency comparisons)
- **Rules**: `tabular-nums` on every price/area/spec metric, `text-wrap: balance` on headings, `word-break: keep-all` across all Korean headings & prose, zero eyebrows/kickers above headings.

## 3. Calm, High-Trust Motion Grammar
1. **Hero Architectural Blueprint Overlay**: Precision CAD gridlines & dimension ticks subtly draw in once over the sunlit architectural studio photograph and softly recalibrate when switching modes (`비교 견적` ↔ `중고 · 신품 장터`) or hovering categories.
2. **Interactive CAD Floorplan Morph**: Dragging the 평수 (15~150평) or 예산 역산 (1,000만~1.5억) slider smoothly morphs SVG zone proportions (프리웨이트 / 머신 / 유산소 / 락카·인포) and transitions tabular numbers in real time.
3. **Scroll Progress Spine + Sticky Trust Diptych**: Subtle 2px vertical architectural progress hairline on desktop (`>= 60rem`) plus a sticky manifesto paired with smoothly entering proof chapters for the 3-party win-win architecture.
4. **Tactile Micro-Interactions**: Sliding segmented tab indicator, monochrome 1.5px-stroke SVG hover lift, crisp wishlist heart pulse, and smooth modal/drawer transitions (`cubic-bezier(0.22, 1, 0.36, 1)`).
5. **Accessibility**: Full `@media (prefers-reduced-motion: reduce)` fallback; base static layout is always 100% readable without JS.

## 4. Complete Product Scope (Grounded in Gemini 38-Turn Spec)
- Region Address Manager Modal (도로명·지번·건물명 검색 + 현재 위치 설정 + 전국 8대 권역)
- Hero Search + 2-Mode Switcher (`비교 견적` ↔ `중고 · 신품 장터`)
- 9 Detailed Categories (`새 기구`, `중고·리퍼`, `덤벨·원판·바벨`, `소도구`, `인테리어 시공`, `바닥재·매트 판매`, `ACC·부대장비`, `리스·렌탈`, `이전·A/S·매입`)
- Official Partner Strip (`동화스포츠 직영 공식관` + 공식 파트너 + PREMIUM 입점 자리)
- Interactive Floorplan & Reverse-Budget Simulator + 4 Sample Delivery Quotes (20평 필라테스, 25평 PT샵, 50평 헬스장, 80평 풀세팅 + PDF 인쇄)
- 12 Regional & National Partners (large readable typography, 3-way split ratings, S2B·후불 badge, 전시장 방문 예약, 홍보 링크 복사, 1:1 견적)
- Danawa-style Equipment Spec Directory + Expandable Pro Specs/Custom Colors + 48개월 리스 월 예상액 + 3-Model Side-by-Side Comparison Tray
- Full Used/New Marketplace (6 filters, 안전결제 3% 투명 계산기, 허위매물 신고, 무료 매물 등록 w/ 다중 사진 미리보기 & 참고 시세 안내, 내 판매 관리 w/ 끌올·가격-10%·직접수정·상태전환·삭제, 키워드 알림)
- 4-Step 1-Minute Quote Wizard (localStorage auto-save, 5 exact budget tiers `1,000만원 미만` ~ `1억원 이상`, 폐업 매입·철거 전용 분기, 현장 조건·행정서류 옵션, 050 안심번호 보호 안내) → Instant Quote Inbox (`내 견적함`)
- Partner Membership (Basic / Pro / Premium) + Partner Onboarding Modal (사업자 조회, 시공/바닥재 분리, 전시장 오픈 여부 체크) + 3-Second Partner Login → 10-Second Auto-Quote Partner Center
