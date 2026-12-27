# RupeeOS Component Inventory

> All UI primitives live in Vanilla ES Modules (`src/components/*.js`) paired with `src/styles/glass-components.css` and `src/styles/main.css`. For **CloudWise (Next.js + React)**, each entry notes whether it can be ported directly via CSS/HTML or wrapped as a typed React component.

---

## 1. Core Liquid Glass Component System (`src/components/glass.js` + `src/styles/glass-components.css`)

| Component | Source Location | Uiverse Attribution (MIT) | Purpose | Props / Variants | Sizing & Styling | React Adaptation |
|---|---|---|---|---|---|---|
| `GlassButton` | `src/components/glass.js` | `0x-Sarthak/hungry-penguin-30` | Primary & secondary CTA buttons | `label`, `variant` (`'glass' \| 'primary'`), `size` (`'sm' \| 'md' \| 'lg'`), `iconHtml`, `type` | Heights `32px / 40px / 48px`, radius `10px` (`9999px` on `lg`), `::before` width sweep on hover | Wrap as `<GlassButton>` React component |
| `GlassIconButton` | `src/components/glass.js` | `0x-Sarthak/hungry-penguin-30` | Compact square icon triggers | `ariaLabel`, `iconHtml`, `id` | `40x40px`, radius `10px`, `translateY(-1px)` hover | Wrap as `<GlassIconButton>` |
| `GlassCard` | `src/components/glass.js` | `05akalan57/thin-sloth-31` | Layered glass container with top-left specular blur | `contentHtml`, `interactive`, `panel`, `className` | Radius `20px` (`28px` for `panel`), padding `20px` (`24px` `panel`), `::before` `blur(48px)` top-left glow | Convert `contentHtml` to `children` |
| `GlassInput` | `src/components/glass.js` | `Satwinder04/ancient-sloth-30` | Recessed text input with bottom focus bar | `id`, `name`, `type`, `placeholder`, `value` | Height `44px`, radius `14px`, `--surface-input`, `scaleX(0 -> 1)` highlight bar on focus | Controlled `<input>` wrapper |
| `GlassSearch` | `src/components/glass.js` | `1osm/pretty-frog-15` | Search input with inline icon | `id`, `placeholder`, `iconHtml`, `value` | Height `44px`, radius `14px`, flex container | Controlled search input |
| `GlassSwitch` | `src/components/glass.js` | `3bdel3ziz-T/honest-deer-30` | Boolean toggle switch | `id`, `checked`, `ariaLabel`, `name` | `52x28px` pill, `20px` thumb (`translateX(24px)` checked) | Controlled `<input type="checkbox">` |
| `GlassCheckbox` | `src/components/glass.js` | `010binary/empty-falcon-21` | Animated checkmark checkbox | `id`, `label`, `checked`, `name` | `20x20px` box, radius `6px`, SVG checkmark scales `0.7 -> 1` | Controlled checkbox |
| `GlassDropdown` | `src/components/glass.js` | Custom / Unified | Styled `<select>` & `.glass-dropdown-menu` | `id`, `name`, `options`, `selected` | Height `44px`, radius `14px`, `--surface-input` | Native `<select>` or Headless menu |
| `GlassTooltip` | `src/components/glass.js` | `Cksunandh/afraid-snail-51` | Hover/focus floating pill tooltip | `text`, `contentHtml` | `--surface-dialog`, `blur(16px)`, rotated `8px` diamond `::before` pointer | Wrap `children` |
| `GlassModal` / `openModal` | `src/components/modal.js` | Unified | Accessible native `<dialog>` modal & `confirmAction` | `title`, `contentHtml`, `onMount`, `size` (`'md' \| 'lg'`) | Radius `24px`, `blur(32px)`, `--surface-dialog`, `rupeeScaleIn` entrance | React Portal / `<dialog>` |
| `GlassLoader` | `src/components/glass.js` | `A-nshuman/fluffy-fox-90` | 4-block staggered pulse loader | `ariaLabel` | `52x22px`, 4 vertical bars pulsing sequentially (`150ms` stagger) | Pure CSS + JSX |
| `GlassNavItem` | `src/components/glass.js` | `3bdel3ziz-T/curly-duck-62` | Sidebar navigation link | `routeId`, `label`, `iconHtml`, `active` | Height `40px`, radius `10px`, icon scales `1.1` on hover | Next.js `<Link>` wrapper |
| `GlassTabs` | `src/components/glass.js` | `3bdel3ziz-T/curly-duck-62` | Segmented pill tab switcher | `tabs` (`[{ id, label }]`), `activeId`, `ariaLabel` | Pill container, `32px` active pill button | Controlled tab state |

---

## 2. Feature & Visualization Components

| Component | Source Location | Purpose | Dependencies | Reusability |
|---|---|---|---|---|
| **Auth Panel & Modal** (`mountAuthPanel`, `openAuthModal`, `openPasswordRecoveryModal`) | `src/components/authModal.js`, `src/styles/auth.css` | Two-step Email -> Password auth, Sign Up, Forgot Password, Reset Password, Resend Verification, Google OAuth | `authService.js`, `storageService.js`, `toast.js` | **Adapt:** Reuse CSS (`auth.css`) & 2-step state machine in React, swap Supabase auth handlers as needed |
| **Chart Suite** (`renderCategoryDoughnut`, `renderMonthlyBarChart`, `renderDailyLineChart`, `renderHorizontalBarChart`) | `src/components/charts.js` | Grayscale Chart.js visualizations with custom HTML tooltip (`.chart-html-tooltip`), horizontal X-axis labels (`maxRotation: 0`), and `420ms` easeOutQuart animation | `chart.js/auto`, `formatters.js`, `motion.js` | **Direct / Adapt:** Reuse exact Chart.js config & grayscale palette in React via `react-chartjs-2` or `useRef` |
| **SVG Icon & Illustration System** (`getBrandMarkSvg`, `getNavIcon`, `getCategoryIconSvg`, `getEmptyStateIllustration`) | `src/components/icons.js` | Crisp `24x24` stroke SVG icons and `160x120` monochrome empty-state illustrations | None | **Direct:** Copy SVG paths into React icon components |
| **Toast Notifications** (`showToast`) | `src/components/toast.js`, `src/styles/main.css` | Auto-dismissing (`3000ms`) floating status/alert toasts at bottom-right | `formatters.js` | **Adapt:** Port to React toast context |
| **Initial Loading Overlay** (`#app-loader`, `dismissLoadingScreen`) | `index.html`, `src/styles/motion.css`, `src/utils/motion.js` | Full-screen orbital spinner + `₹` mark dismissed on bootstrap | `motion.js` | **Direct:** CSS + mount effect |
