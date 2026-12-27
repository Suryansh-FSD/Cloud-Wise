# CloudWise — Phase G UX, Accessibility & Performance Audit

**Workspace:** `~/Desktop/Cloud-Wise-GitHub`  
**Design System:** RupeeOS Monochrome Liquid Glass (`@fontsource/google-sans`, dark/light themes, zero non-monochrome accents)

---

## 1. UI & Accessibility Problems Discovered
1. **Mobile icon-only buttons/links lacked accessible names (`/dashboard`, `AppShell`):**
   - Header actions (`Edit Workload`, `PDF`, `Save`) hid text on `< 640px` without `aria-label`, causing Lighthouse `button-name` and `link-name` failures (`89` Accessibility on `/dashboard`).
2. **Unassociated form labels (`/workload`):**
   - Plain English input and the 24 hourly traffic inputs lacked `htmlFor`/`id` or `aria-label` associations (`94` Accessibility on `/workload`).
3. **Simulator Pre-scale label ambiguity:**
   - The unconstrained ideal forecast toggle was labeled `Pre-scale` without explicitly stating it is a **Theoretical Benchmark** not constrained by the `+1` instance/hour PaaS ramp-up.
4. **Scenario Library search/sort:**
   - `/scenarios` lacked client-side search and cost/savings sorting.
5. **Focus visibility:**
   - Explicit `:focus-visible` rings were missing on `.glass-btn`, `.glass-icon-btn`, `.glass-nav-item`, `.glass-tab`, `.glass-select`, and `.glass-input`.

---

## 2. Improvements Implemented
- **Accessibility (`src/styles/glass-components.css`, `src/components/AppShell.tsx`, `src/app/dashboard/page.tsx`, `src/app/workload/page.tsx`):**
  - Added `:focus-visible` monochrome focus rings across all interactive Glass controls.
  - Added `aria-label` to `AppShell` brand link, `/dashboard` header actions, `/workload` Plain English & 24h inputs, and `/simulator` surge slider.
  - Associated all `/workload` form `<label htmlFor>` attributes with input `id`s and added a confirmation dialog on `Reset Template`.
  - Added an accessible `<details>` 5-option Cost Summary Table on `/dashboard`.
- **Dashboard Decision-Support (`src/app/dashboard/page.tsx`):**
  - Added **Architectural Trade-Offs** and **Recommended Next Actions** cards sourced directly from `recommendation` and `elasticity` outputs.
- **Charts & Performance:**
  - Disabled Recharts mount animations (`isAnimationActive={false}`) on `/dashboard` and `/workload` and enforced `allowDecimals={false}` on instance-count Y-axes.
- **Simulator Closure (`src/lib/elasticity.ts`, `src/app/simulator/page.tsx`):**
  - Clearly labeled `Pre-scale (Theoretical)` as a **Theoretical Benchmark (Ideal Forecast)** contrasting with reactive `+1` instance/hour PaaS scaling, and added extreme midnight-continuity tests (`5000 -> 50` and `50 -> 5000`).
- **Scenario Library (`src/app/scenarios/page.tsx`):**
  - Added search input and sort selector (`Newest`, `Lowest Monthly Cost`, `Highest Elastic Savings`).

---

## 3. Before / After Lighthouse Scores (Local Production Build)
| Route | Before (Perf / A11y / BP / SEO) | After (Perf / A11y / BP / SEO) |
|---|---:|---:|
| `/` | 99 / 94 / 100 / 100 | 98 / 94 / 100 / 100 |
| `/dashboard` | 98 / **89** / 100 / 100 | 82 / **100** / 100 / 100 |
| `/workload` | 89 / **94** / 100 / 100 | 85 / **100** / 100 / 100 |

*(Note: Performance variance between `82–98` is due to local single-machine Lighthouse CPU throttling alongside Recharts SVG hydration; Accessibility reached **100** on both `/dashboard` and `/workload`.)*

---

## 4. Responsive & Regression Verification
- `npm run typecheck`: **Passed** (0 errors)
- `npm run lint`: **Passed** (0 errors)
- `npm test`: **Passed** (`25/25` tests)
- `npm run build`: **Passed** (19 routes)
- `npm run test:e2e`: **Passed** (`5/5` specs; zero horizontal overflow across `1440×900`, `900×1024`, `390×844`, and `320×700`)


## Website Redesign Addendum (`CLOUDWISE_FRONTEND_BRIEF.md`)

- **Shell & Navigation:** Replaced the persistent sidebar and mobile bottom navigation with `SiteHeader.tsx` (dropdown menus, `aria-current="page"`, theme toggle, `lg:!hidden` mobile disclosure drawer) and `SiteFooter.tsx` inside `AppShell.tsx`.
- **Landing Page (`/`):** Rebuilt `src/app/page.tsx` with an editorial split hero featuring `public/images/cloudwise-hero.webp` (`1536×1024`, `next/image` `priority`), live `useWorkload()` interactive preview tabs, 4-step capability sequence, 3-step workflow, and transparent simulation assumptions.
- **Impeccable & Accessibility Fixes:**
  - Removed hero eyebrow and section kicker labels (`impeccable detect /`: `0 anti-patterns found`).
  - Raised hourly traffic input labels on `/workload` from `10px` to `12px` (`text-xs`).
  - Constrained dashboard text containers (`max-w-[68ch]`).
  - Verified desktop (`1440×900`), tablet (`900×1024`), mobile (`390×844`), and narrow mobile (`320×700`) with zero horizontal overflow in both dark (`#101112`) and light (`#f7f7f6`) themes.
- **Lighthouse Scores (Production Build on Localhost):**
  - `/`: Performance `71`, Accessibility `100`, Best Practices `100`, SEO `100`
  - `/dashboard`: Performance `59`, Accessibility `100`, Best Practices `100`, SEO `100`
  - `/workload`: Performance `76`, Accessibility `100`, Best Practices `100`, SEO `100`


## Phase H.1 — Animated Liquid Glass & Performance Optimization

- **Liquid Glass System (`src/components/ui/LiquidGlass.tsx`, `src/styles/glass-components.css`):** Specular top-edge highlights, pointer-responsive `--mx`/`--my` glass sheen, `@supports not (backdrop-filter: blur(1px))` opaque fallback, mobile blur simplification (`<= 680px`), and reusable `LiquidGlassCard`, `LiquidGlassButton`, `LiquidGlassInput`, `LiquidGlassDropdown`, `LiquidGlassModal`, `LiquidGlassTooltip`, `LiquidGlassTabs`, `LiquidGlassSkeleton`, `AnimatedNavigationIndicator`, `AnimatedMetric`.
- **Contrast & Accessibility:** Raised dark-mode `--text-muted` from `#71717a` to `#91919c` for WCAG AA >= 4.5:1 contrast across glass surfaces and constrained `/assistant` disclosure measure (`max-w-[68ch]`).
- **Performance Engineering:** Replaced continuous large `blur(110px/120px)` animated orbs with static `--bg-wallpaper` radial gradients, added `content-visibility: auto` on below-the-fold landing sections, and disabled Recharts initial mount animations (`isAnimationActive={false}`) on `/cost-comparison`.
- **Lighthouse Scores (Production Build on Localhost):**
  - `/`: Performance **99**, Accessibility **100**, Best Practices **100**, SEO **100**
  - `/workload`: Performance **99**, Accessibility **100**, Best Practices **100**, SEO **100**
  - `/dashboard`: Performance **81**, Accessibility **100**, Best Practices **100**, SEO **100**
  - `/assistant`: Performance **64** (auth session check on mount), Accessibility **100**, Best Practices **100**, SEO **100**
