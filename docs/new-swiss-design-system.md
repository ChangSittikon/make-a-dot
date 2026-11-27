# Make a Dot & BigBoss — New Swiss UX/UI Design System

This specification codifies the **New Swiss** design language across every module, workflow, and plugin in the Make a Dot + BigBoss Ecosystem. Reference implementations live in [PitchHeroCarousel.tsx](../src/components/pitch/PitchHeroCarousel.tsx) and [PitchHeroSlides.tsx](../src/components/pitch/PitchHeroSlides.tsx).

---

## Core Thesis
Think like a **Swiss precision instrument and poster designer**, not a generic SaaS dashboard builder. Replace scattered badges, nested boxes, and decorative stickers with a single living focal actor ("Nong Dot"), pure white surfaces divided by `1px` hairlines, fearless typographic scale contrast, and continuous physical motion tied directly to user gestures.

## Scope & Structural Preservation Rule
Existing functional pages (`/wallet`, `/board`, `/ecosystem`, `/admin`, and `BigBossEcosystem` studios) already have purpose-built page layouts, multi-pane structures, and task workflows tailored to their specific functions. **Never tear down or rewrite the overall layout structure of an existing functional page.** Apply full-canvas New Swiss composition strictly to brand-new modules and widgets (such as the `/pitch` Hero Carousel), and only apply non-intrusive surface, typography, or micro-interaction polish inside existing screens when explicitly requested per component.

---

## The 10 Design Dimensions

| Dimension | Do (New Swiss Standard) | Avoid (AI Slop / Box Clutter) |
|---|---|---|
| **1. Brand Identity (One Living Actor)** | Use **one** signature Brand Red (`#FF1A1A`) focal actor per screen/viewport that transforms role and scale by context (gauge core `100px` -> hub `64px` -> vault lock `78px` -> live beacon `14px` -> radar origin `32px`). | Scattering red spines, red pills, red borders, and competing red buttons inside every block. |
| **2. Spatial Structure (`1px` Hairlines)** | Use one clean outer card (`rounded-[22px] bg-white border border-slate-900/10`) and separate inner rows with `1px` hairlines (`border-slate-900/[0.07]`) and negative space. Graph strokes stay thin (`1px`–`3px`). | Nesting bordered boxes inside bordered cards (`box-in-box`) for ordinary data rows, or thick donut arcs. |
| **3. Typographic Scale (6x Contrast)** | Pair hero poster numbers (`28px`–`54px`, `font-black`, `leading-[0.85]`, `tracking-[-0.04em]`, `tabular-nums`) with quiet micro-labels (`8.5px`–`10px`, `tracking-[0.14em]` or `text-slate-500`) and baseline-aligned red two-digit indices (`01`, `02`). | Medium-weight text everywhere with boxy pill badges around index numbers. |
| **4. Color Discipline (70/20/5/5 & No Dimming)** | 70% pure white (`#FFFFFF` on `#FAFAFB`/`#F8FAFC`), 20% concentrated Brand Red (`#FF1A1A`), 5% deep ink (`#0F172A`/`#111111` text & `1px` strokes only), 5% semantic accents (`#059669` pass/unlock, `#0284C7` system/MCP, `#D97706` magnet/pending). Indicate focus by **thickening strokes (`3px`->`5px`) or expanding a `2px` underline**. | Heavy solid black blocks/slabs, pale muddy pink card washes (`#FFF5F5`), neon gradients, or dimming unselected items. |
| **5. Continuous Motion Physics** | Bind geometry to continuous scroll/interaction progress (`lerp`, surface tension stretch `dotW/dotH`), ease with `cubic-bezier(0.32, 0.72, 0, 1)`, and give semantic feedback (`squish` on valid tap, horizontal `shake` on locked/blocked). Always include `@media (prefers-reduced-motion: reduce)`. | Static jump cuts, decorative bounce loops with no state meaning, or CSS animations disconnected from touch physics. |
| **6. Instrument Controls** | Style pagination, progress, and steppers as **Swiss Hairline Rulers** (`1px` horizontal track, vertical ticks, numbered indices `01`–`05`, gliding red dot). Style live indicators as unboxed pulsing dots (`LIVE`) and detail triggers as `24px` circular `›` buttons. | Tall multi-pill carousels or thick rounded switcher chrome stacked in multiple layers. |
| **7. Information & Microcopy** | Write headings as direct human questions or clear outcomes (`ดีลนี้แบ่งเงินยังไง`). Drop decorative icons next to headings. Limit each card to **1 core idea + <=3 data points**, moving deep rules into bottom sheets. | Technical jargon headers (`วงแหวนซ้อน 3 ชั้น`), walls of helper text, or repeating icons on every header. |
| **8. Mobile Touch Ergonomics** | Put floating visual layers on `pointer-events-none` so swipe gestures never snag. Place decoupled `>=36px` invisible tap targets (`DotHit`) underneath, and split row interactions cleanly: **row body = live preview**, **`›` button = deep detail sheet**. | Small overlapping hit boxes that steal horizontal swipe gestures or ambiguous single-tap rows. |
| **9. Choreographed Layout Rhythm** | Alternate compositions across adjacent cards/sections (radial split gauge -> constellation hub -> tactile switch pad -> asymmetric poster typography -> blueprint dot-grid radar) while keeping the outer card frame consistent. | Repeating the same two-column box grid down the entire page. |
| **10. Engineering Precision** | Measure real container width with `ResizeObserver` so SVGs render `1:1` without distortion. Round calculated SVG coordinates (`r2`) to keep SSR/CSR hydration clean with zero warnings. | CSS-stretched SVGs (`preserveAspectRatio` distortion) or unrounded trig floats causing hydration mismatches. |

---

## Tokens, Motion & Geometry Helpers

### Color & Surface Tokens
```css
/* Base & Hierarchy (70% White / 20% Red / 5% Ink / 5% Semantic) */
--surface-canvas: #FAFAFB;
--surface-card: #FFFFFF;
--brand-red: #FF1A1A;
--ink-primary: #0F172A;      /* Text and 1px hairline borders only — never solid fills */
--ink-muted: #64748B;
--semantic-emerald: #059669; /* Unlocked / Verified / Payout */
--semantic-cobalt: #0284C7;  /* System / Open MCP / Tooling */
--semantic-amber: #D97706;   /* Magnet / Inbound / Pending */

/* Outer Card & Hairline Dividers */
/* Card: rounded-[22px] bg-white border border-slate-900/10 shadow-[0_16px_32px_-18px_rgba(15,23,42,0.24)] */
/* Divider: border-t border-slate-900/[0.07] */
/* Blueprint Grid: radial-gradient(rgba(15,23,42,0.07) 1px, transparent 1px) at 14px 14px */
```

### Typography Scale
- **Index Marker:** `text-[10px] font-extrabold tabular-nums text-brand-red` (`01`, `02`, ...)
- **Section Question Title:** `text-[12px] font-extrabold tracking-tight text-slate-950`
- **Poster Hero Metric:** `text-[34px]` to `text-[54px] font-black leading-[0.85] tracking-[-0.04em] tabular-nums`
- **Row Primary Value:** `text-[16px] font-extrabold tabular-nums leading-none tracking-tight`
- **Quiet Micro-Label / Telemetry:** `text-[8.5px]` to `text-[10px] font-semibold tracking-[0.14em]`

### Motion Curves, Feedback & SSR SVG Precision
```css
/* Standard Swiss Instrument Easing */
--ease-swiss: cubic-bezier(0.32, 0.72, 0, 1);

@keyframes madDotPing { 0% { transform: scale(1); opacity: .22 } 70%, 100% { transform: scale(1.3); opacity: 0 } }
@keyframes madDotSquish { 0% { transform: scale(1,1) } 30% { transform: scale(1.16,.84) } 55% { transform: scale(.93,1.07) } 80% { transform: scale(1.02,.98) } 100% { transform: scale(1,1) } }
@keyframes madDotShake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-6px) } 40% { transform: translateX(6px) } 60% { transform: translateX(-3px) } 80% { transform: translateX(3px) } }
```

```ts
// SSR-safe SVG coordinate rounding helper (prevents hydration float mismatches)
export const r2 = (n: number) => Math.round(n * 100) / 100;
```

---

## Reference Notes for Brand-New Widgets (Superseded for Full-Page Rewrites)
> Do **not** use this table to replace overall page layouts on existing `/wallet`, `/board`, `/ecosystem`, `/admin`, or `BigBossEcosystem` screens. Keep each page's established structural zones intact; only extract visual tokens or build isolated opt-in widgets from these patterns when requested.

| Product Area | Brand-New Sub-Widget Reference Only |
|---|---|
| **Wallet Sub-Widget** | Living status dot + `tabular-nums` balance display and `1px` hairline rules inside an isolated widget without replacing `/wallet` workflow zones. |
| **Quest Board Modals / Cards** | Clean `1px` hairline spacing and `tabular-nums` payout alignment inside existing tab slots without removing search, filters, or action workflows. |
| **Ecosystem Sub-Panels** | Isolated CAD/blueprint diagrams or calculators inside existing tab containers while keeping navigation & multi-step production/capital flows untouched. |
| **New Forms & Modals** | Section numbers (`01`, `02`), razor-thin focus borders (`#FF1A1A`), and subtle validation feedback (`shake` / `squish`) on new forms only. |
| **Standalone Plugin Widgets (`OmniBuild 5D Pro`)** | New standalone CAD/BOQ widgets (`ResizeObserver`-calibrated `1px–3px` vectors, unboxed `LIVE` dot) mounted inside existing plugin slots. |
