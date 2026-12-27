# CloudWise Replication Guide (Next.js App Router + React)

This guide translates RupeeOS's exact Monochrome Liquid Glass design system into a **Next.js (App Router) + React** project for **CloudWise**.

---

## 1. Install Dependencies

```bash
npm install @fontsource/google-sans chart.js react-chartjs-2 lucide-react
```
*(Optional: if you prefer `next/font/google` instead of `@fontsource/google-sans`, verify whether `Google_Sans` is available in your Next.js version; `@fontsource/google-sans` guarantees the exact font files used in RupeeOS.)*

---

## 2. Wire Google Sans & Design Tokens (`app/layout.tsx` & `app/globals.css`)

In `app/layout.tsx`:
```tsx
import '@fontsource/google-sans/400.css';
import '@fontsource/google-sans/500.css';
import '@fontsource/google-sans/600.css';
import '@fontsource/google-sans/700.css';
import './globals.css';
```

In `app/globals.css`:
1. Copy `src/styles/tokens.css` (or map `DESIGN_TOKENS.json` into `:root` / `[data-theme="dark"]` / `[data-theme="light"]`).
2. Copy `src/styles/glass-components.css` and `src/styles/motion.css`.
3. Set `body { font-family: var(--font-sans); font-size: var(--type-body); background: var(--bg-wallpaper); color: var(--text-primary); }`.
4. Ensure financial figures / metrics always include `font-variant-numeric: tabular-nums`.

---

## 3. Port the 13 Reusable Glass Components (`components/ui/`)

Create thin, typed React wrappers around the exact CSS classes from `src/styles/glass-components.css`:

- `GlassButton.tsx` -> `<button className={cn('glass-btn', variant === 'primary' && 'glass-btn--primary', size === 'sm' && 'glass-btn--sm', size === 'lg' && 'glass-btn--lg')} />`
- `GlassIconButton.tsx` -> `<button className="glass-icon-btn" aria-label={ariaLabel} />`
- `GlassCard.tsx` -> `<div className={cn('glass-card', interactive && 'glass-card--interactive', panel && 'glass-card--panel')} />`
- `GlassInput.tsx` -> `<div className="glass-input-wrap"><input className="glass-input" /><span className="glass-input-highlight" aria-hidden="true" /></div>`
- `GlassSearch.tsx` -> `<div className="glass-search">{icon}<input type="search" /></div>`
- `GlassSwitch.tsx` -> `<label className="glass-switch"><input type="checkbox" /><span className="glass-switch__thumb" /></label>`
- `GlassCheckbox.tsx` -> `<label className="glass-checkbox"><input type="checkbox" /><span className="glass-checkbox__box">{checkSvg}</span><span>{label}</span></label>`
- `GlassDropdown.tsx` -> `<select className="glass-select">` or `.glass-dropdown` + `.glass-dropdown-menu`
- `GlassTooltip.tsx` -> `<span className="glass-tooltip-wrap">{children}<span className="glass-tooltip" role="tooltip">{text}</span></span>`
- `GlassModal.tsx` -> Native `<dialog className="rupee-dialog glass-modal">` controlled via `useRef<HTMLDialogElement>` + `useEffect` (`showModal()` / `close()`)
- `GlassLoader.tsx` -> 4-bar `<div className="glass-loader">`
- `GlassNavItem.tsx` -> Next.js `<Link className={cn('glass-nav-item', isActive && 'active')} />`
- `GlassTabs.tsx` -> `<div className="glass-tabs" role="tablist">` with `.glass-tab` buttons

---

## 4. Port the App Shell (`app/(app)/layout.tsx`)

- **Desktop (`> 1023px`):** Floating `.sidebar` (`232px` wide, `16px` offset, `28px` radius, `blur(28px)`) + `.app-main` (`margin-inline-start: 264px`) with sticky glass `.app-header` (`68px` height).
- **Tablet (`768px–1023px`):** Compact `74px` icon-only sidebar.
- **Mobile (`<= 767px`):** Hide sidebar; render fixed `.bottom-nav` at bottom; stack `.data-table` rows into `data-label` cards.

---

## 5. Port Charts, Landing & Auth

- **Charts (`components/charts/`):** Use the grayscale palette `['#FAFAFA', '#D4D4D8', '#A1A1AA', '#71717A', '#E4E4E7', '#52525B', '#B4B4BC', '#3F3F46']`, `maxRotation: 0, minRotation: 0` on X-axis ticks, `FONT_FAMILY = "'Google Sans', sans-serif"`, and `animation: { duration: 420, easing: 'easeOutQuart' }` (disabled when `prefers-reduced-motion: reduce`).
- **Landing (`app/page.tsx`):** Port `src/styles/landing.css` and `src/pages/landing.js` sections (floating pill navbar, `64px` hero + floating preview card, 6-card feature grid, interactive tabbed showcase with `requestAnimationFrame` tilt, 3-step horizontal flow, final CTA, footer).
- **Auth (`app/auth/page.tsx`):** Port `src/styles/auth.css` (`#0B0D10` canvas, `42px`-radius `.auth-glass-card` with `::before` upper-left rim reflection, `58px` pill Email/Password inputs, `44px` circular arrow button, `54px` Google OAuth pill).

---

## 6. Verification Checklist for CloudWise

1. Confirm zero non-monochrome hex/rgba accents in CSS and charts.
2. Verify `Google Sans` loads on all headings, body text, inputs, buttons, tables, and chart canvases.
3. Test `prefers-reduced-motion: reduce` (no continuous orb/float/pulse animations, instant counters & charts).
4. Test desktop (`1440px`), tablet (`900px`), and mobile (`390px`) for zero horizontal overflow.
