# CloudWise Unified Monochrome Liquid Glass Design System

This document records the unified CloudWise design system combining the original `beeba27` Monochrome Liquid Glass tokens and landing page proportions with the hybrid workspace navigation (`SiteHeader` + `WorkspaceSidebar`).

## 1. Core Tokens (`src/styles/tokens.css`)

- **Dark Canvas:** `--bg-primary: #050506` with subtle radial `--bg-wallpaper` ambient highlights.
- **Light Canvas:** `--bg-primary: #f3f3f5` with `--bg-surface: #ffffff`.
- **Glass Surfaces:**
  - `--surface-sidebar`: `rgba(12, 12, 15, 0.88)` (dark) / `rgba(255, 255, 255, 0.84)` (light)
  - `--surface-card`: `rgba(20, 20, 24, 0.64)` (dark) / `rgba(255, 255, 255, 0.68)` (light)
  - `--surface-panel`: `rgba(28, 28, 33, 0.78)` (dark) / `rgba(255, 255, 255, 0.86)` (light)
  - `--surface-input`: `rgba(9, 9, 11, 0.78)` (dark) / `rgba(255, 255, 255, 0.76)` (light)
- **Typography (`Google Sans`):**
  - `--type-hero`: `clamp(2.5rem, 5vw, 4rem)`
  - `--type-page`: `clamp(1.625rem, 2.5vw, 2rem)`
  - `--type-section`: `clamp(1.25rem, 1.8vw, 1.375rem)`
  - `--type-balance`: `clamp(1.75rem, 2.6vw, 2.25rem)`
  - `--type-body`: `0.875rem`
  - `--type-secondary`: `0.75rem`
  - `--type-label`: `0.6875rem`
- **Radii:**
  - `--radius-control`: `10px`, `--radius-input`: `14px`, `--radius-card`: `20px`, `--radius-dialog`: `24px`, `--radius-panel`: `28px`, `--radius-pill`: `9999px`

## 2. Shared Components

- **Floating Top Navbar (`src/components/SiteHeader.tsx`):** Pill-shaped sticky glass bar (`max-w-[1180px]`, `rounded-full`, `h-14`) with the `w-8 h-8 rounded-[10px]` CloudWise logo container, dropdown menus (`Explore`, `Resources`), `Account`, theme toggle, and mobile disclosure menu.
- **Quick Access Sidebar (`src/components/WorkspaceSidebar.tsx`):** Shown on functional pages inside `AppShell.tsx` only (never on `/`). `220px` expanded / `64px` collapsed (`localStorage` persisted), tablet auto-compact, mobile slide-out drawer.
- **Guided Workflow & Tooltips:** `JourneyBar.tsx` (5-step progression) and `InfoTooltip.tsx` (keyboard/hover/click glossary).
- **Interactive & Motion Primitives (`src/components/ui/LiquidGlass.tsx` & `src/styles/motion.css`):** `LiquidGlassCard` (with pointer-responsive `--mx`/`--my` specular sheen), `LiquidGlassButton`, `LiquidGlassInput`, `LiquidGlassDropdown`, `LiquidGlassModal`, `LiquidGlassTooltip`, `LiquidGlassTabs`, `LiquidGlassSkeleton`, `AnimatedNavigationIndicator`, `AnimatedMetric`, scroll-reveal (`RevealSection`), `@supports not (backdrop-filter: blur(1px))` opaque fallbacks, mobile blur simplification (`<= 680px`), and `prefers-reduced-motion: reduce`.
- **Landing Page (`src/app/page.tsx`):** Original `beeba27` three-line hero + live simulation preview card on the right, 6-card features grid, interactive 3-tab showcase, supporting `/images/cloudwise-hero.webp` architecture card with subtle parallax, 3-step workflow, and final CTA.
