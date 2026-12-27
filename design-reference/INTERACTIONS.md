# RupeeOS Animations, Transitions & Interactions

> **Audited Source Files:** `src/styles/motion.css`, `src/utils/motion.js`, `src/styles/glass-components.css`, `src/styles/landing.css`, `src/styles/auth.css`, `src/components/charts.js`.

---

## 1. Motion Principles & Reduced Motion Compliance

- **Easing Curve:** `cubic-bezier(0.22, 1, 0.36, 1)` (smooth exponential deceleration, Apple-like springless settle) across nearly all UI transitions.
- **Duration Tiers:**
  - Micro-interactions (hover, focus, dropdowns): `160ms–200ms` (`--transition-fast: 180ms`)
  - Card elevation, navbar compression, page entrance: `240ms–280ms` (`--transition-base: 260ms`)
  - Progress bars & chart entrances: `420ms–460ms`
  - Ambient background orbs & floating cards: `6s–26s` slow continuous drift
- **`prefers-reduced-motion: reduce`:** Every CSS animation and transition has explicit `@media (prefers-reduced-motion: reduce)` fallbacks disabling transforms/keyframes. JS helpers (`observeReducedMotion()`) skip `requestAnimationFrame` counters, Chart.js animations, and cursor parallax.

---

## 2. Implemented Animations Catalog

### A. Page & Route Transitions (`src/styles/motion.css`, `src/main.js`)
- **`.page-enter`:** Triggered on route change by removing/re-adding class after `void mainContent.offsetWidth`. Runs `rupeeFadeUp` (`240ms`, `translate3d(0, 10px, 0) -> 0`, `opacity: 0 -> 1`).
- **`.stagger-grid > *`:** Staggered `rupeeFadeUp` (`260ms`) with `35ms` increments (`0ms, 35ms, 70ms, 105ms, 140ms, 175ms` capped at 6+ children).

### B. Button & Control Micro-Interactions (`src/styles/glass-components.css`, `src/styles/auth.css`)
- **`.glass-btn`:** `::before` pseudo-element sweeps `width: 0 -> 100%` over `320ms`; button lifts `translateY(-1px)` on hover and presses `scale(0.98)` on `:active`.
- **`.auth-arrow-btn`:** Lifts `translateY(-1px) scale(1.03)` on hover; compresses `scale(0.95)` on `:active`.
- **`.glass-input`:** Bottom `.glass-input-highlight` bar expands from center via `transform: scaleX(0 -> 1)` over `240ms` on `:focus`.
- **`.glass-switch__thumb`:** `20px` circular thumb slides `translateX(24px)` over `260ms` when `:has(input:checked)`.
- **`.glass-checkbox__box svg`:** Checkmark fades in and scales `0.7 -> 1` over `200ms`.
- **`.glass-tooltip`:** Fades in and translates `translate(-50%, 6px -> 0)` over `200ms` on hover/focus-within.
- **`.glass-nav-item svg`:** Scales `1 -> 1.1` over `200ms` on hover.

### C. Card & Showcase Cursor Interactions (`src/pages/landing.js`, `src/components/authModal.js`)
- **Specular Cursor Sheen (`.lg-glass-shine::after`, `.auth-glass-card::after`):** Only attached when `(hover: hover) and (pointer: fine)` and reduced motion is off. `mousemove` throttled with `requestAnimationFrame` updates `--mx`/`--my` (or `--auth-mx`/`--auth-my`) percentages for a radial highlight.
- **Interactive Showcase 3D Tilt (`#lg-showcase-frame`):** `mousemove` updates `perspective(1200px) rotateX(...) rotateY(...)` up to `±1.25deg`; resets on `mouseleave`.

### D. Scroll & Viewport Animations (`src/pages/landing.js`, `src/styles/landing.css`)
- **Navbar Scroll State (`.lg-nav--scrolled`):** Passive `window.scroll` listener toggles `.lg-nav--scrolled` when `window.scrollY > 28`, tightening padding and increasing background opacity.
- **Scroll Reveal (`.lg-reveal` -> `.is-visible`):** `IntersectionObserver` (`threshold: 0.12`, `rootMargin: '0px 0px -32px 0px'`) animates elements from `translate3d(0, 22px, 0)` and `opacity: 0` over `600ms`, then unobserves.

### E. Ambient, Loading & Data Animations
- **Landing Ambient Orbs (`.lg-orb--1/2/3`):** `22s / 26s / 24s` `alternate infinite` `translate3d` + `scale` keyframes.
- **Hero Floating Cards (`.lg-float-slow`, `.lg-float-delayed`):** `7s` / `6s` gentle `translate3d(0, -8px, 0)` float.
- **Hero Sparkline (`.lg-sparkline-path`):** `stroke-dashoffset: 260 -> 0` over `1.4s`.
- **Receipt Scan Beam (`.lg-scan-beam`):** `3.2s` infinite vertical sweep `top: 12% -> 84%`.
- **KPI Counter (`animateCounter` in `src/utils/motion.js`):** `600ms` `requestAnimationFrame` cubic ease-out (`1 - (1 - t)^3`) counting from `0` to target value with decimal precision preservation.
- **Charts (`src/components/charts.js`):** Chart.js `animation: { duration: 420, easing: 'easeOutQuart' }` (disabled when `observeReducedMotion()` is true).
- **Modals & Toasts (`src/styles/motion.css`):** `dialog[open]` uses `rupeeScaleIn` (`200ms`, `scale(0.975 -> 1)`); `::backdrop` uses `rupeeBackdropIn` (`180ms`); `.toast` uses `rupeeToastIn` (`220ms`, `translate3d(0, 10px, 0) -> 0`).
- **Loaders:** Initial `#app-loader` spins via `rupeeOrbitSpin` (`1s linear infinite`) and fades out over `280ms` via `dismissLoadingScreen()`. Inline `.glass-loader` pulses 4 bars sequentially (`1s`, `150ms` stagger).
