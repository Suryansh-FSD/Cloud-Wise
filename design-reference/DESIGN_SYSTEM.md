# RupeeOS Design System Specification

> **Audited Source Files:** `src/styles/tokens.css`, `src/styles/glass-components.css`, `src/styles/main.css`, `src/styles/landing.css`, `src/styles/auth.css`, `src/styles/motion.css`, `src/components/icons.js`, `src/components/charts.js`.

---

## 1. Visual Identity & Design Philosophy

- **Aesthetic Direction:** Monochrome Liquid Glass (inspired by macOS / visionOS dark translucent glass).
- **Philosophy:** Communicate hierarchy, status, and depth strictly through **luminance contrast, translucency, blur intensity, border opacity, and typography scale**—never through decorative color.
- **Strict Color Discipline:** Zero purple, pink, blue, cyan, or neon accents anywhere in the application. Pure black (`#050506`), charcoal (`#111114`), neutral slate (`#52525B`, `#71717A`, `#A1A1AA`), silver (`#D4D4D8`), and crisp white (`#FAFAFA`).
- **Distinct Surface Layering:** Every architectural layer uses a different background opacity, blur strength, border opacity, and corner radius so surfaces never visually flatten into one another.

---

## 2. Color Palette

### Dark Theme (`[data-theme="dark"]`, Default)
| Token | Value | Usage |
|---|---|---|
| `--bg-primary` | `#050506` | Root canvas |
| `--bg-secondary` | `#0B0B0D` | Secondary background |
| `--auth-viewport` | `#0B0D10` | Auth full-screen canvas |
| `--surface-sidebar` | `rgba(12, 12, 15, 0.88)` | Floating sidebar rail |
| `--surface-card` | `rgba(20, 20, 24, 0.64)` | Standard cards & KPI tiles |
| `--surface-panel` | `rgba(28, 28, 33, 0.78)` | Elevated panels & showcase frame |
| `--surface-input` | `rgba(9, 9, 11, 0.78)` | Recessed inputs & selects |
| `--surface-dialog` | `rgba(18, 18, 22, 0.94)` | Floating `<dialog>` modals & tooltips |
| `--text-primary` | `#FAFAFA` | Headings, primary figures, active labels |
| `--text-secondary` | `#A1A1AA` | Descriptions, table metadata, inactive nav |
| `--text-muted` | `#71717A` | Hints, placeholders, axis ticks |
| `--text-inverse` | `#09090B` | Text on primary white buttons |
| `--border-sidebar` | `rgba(255, 255, 255, 0.10)` | Sidebar hairline border |
| `--border-hairline` | `rgba(255, 255, 255, 0.075)` | Table row dividers |
| `--border-glass` | `rgba(255, 255, 255, 0.14)` | Standard card & input border |
| `--border-panel` | `rgba(255, 255, 255, 0.20)` | Elevated panel & dialog border |
| `--border-strong` | `rgba(255, 255, 255, 0.28)` | Hover & focus border |
| `--btn-primary-bg` | `#FAFAFA` | Primary CTA fill |
| `--btn-primary-hover` | `#E4E4E7` | Primary CTA hover fill |
| `--nav-active-bg` | `rgba(255, 255, 255, 0.12)` | Active navigation pill |
| `--bar-income` | `#FAFAFA` | Primary chart series (Income) |
| `--bar-expense` | `#52525B` | Secondary chart series (Expenses) |

### Light Theme (`[data-theme="light"]`)
- `--bg-primary`: `#F3F3F5`, `--surface-sidebar`: `rgba(255, 255, 255, 0.84)`, `--surface-card`: `rgba(255, 255, 255, 0.68)`, `--surface-panel`: `rgba(255, 255, 255, 0.86)`, `--surface-input`: `rgba(255, 255, 255, 0.76)`, `--surface-dialog`: `rgba(255, 255, 255, 0.94)`.
- Text: `--text-primary: #09090B`, `--text-secondary: #52525B`, `--text-muted: #71717A`.
- Primary CTA: `--btn-primary-bg: #09090B`, `--btn-primary-text: #FAFAFA`.

### Grayscale Chart Palette (`src/components/charts.js`)
`['#FAFAFA', '#D4D4D8', '#A1A1AA', '#71717A', '#E4E4E7', '#52525B', '#B4B4BC', '#3F3F46']`

---

## 3. Typography (`@fontsource/google-sans@5.3.5`)

- **Font Family:** `'Google Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (applied globally to both `--font-sans` and `--font-mono`, with `font-variant-numeric: tabular-nums` on financial figures).
- **Imported Weights:** `400`, `500`, `600`, `700`.

| Role | Token | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| Landing Hero Heading | `--type-hero` | `clamp(2.5rem, 5vw, 4rem)` (`64px`) | `500` | `1.06` | `-0.03em` |
| Page Heading | `--type-page` | `clamp(1.625rem, 2.5vw, 2rem)` (`32px`) | `500` | `1.18` | `-0.025em` |
| Section Heading | `--type-section` | `clamp(1.25rem, 1.8vw, 1.375rem)` (`22px`) | `500` | `1.25` | `-0.015em` |
| Card Heading | `--type-card` | `1rem` (`16px`) | `500` | `1.3` | `-0.01em` |
| Financial Balance | `--type-balance` | `clamp(1.75rem, 2.6vw, 2.25rem)` (`36px`) | `500` | `1.14` | `-0.03em` |
| Body Text | `--type-body` | `0.875rem` (`14px`) | `400` | `1.5` | `-0.005em` |
| Secondary Text | `--type-secondary` | `0.75rem` (`12px`) | `400` | `1.45` | `0em` |
| Input Text | `--type-input` | `0.875rem` (`14px`) | `400` | `1.4` | `0em` |
| Button / Nav Text | `--type-button` / `--type-nav` | `0.875rem` (`14px`) | `500` | `1.0` / `1.2` | `-0.005em` |
| Small Labels | `--type-label` | `0.6875rem` (`11px`) | `500` | `1.2` | `0.05em` |

---

## 4. Spacing, Sizing, Radii & Elevation

- **Spacing Scale:** `4px` (`--space-1`), `8px` (`--space-2`), `12px` (`--space-3`), `16px` (`--space-4`), `20px` (`--space-5`), `24px` (`--space-6`), `32px` (`--space-8`), `40px` (`--space-10`), `48px` (`--space-12`).
- **Component Heights:** Small button `32px`, Standard button `40px`, Large CTA `48px`, Standard input `44px`, Nav item `40px`.
- **Border Radii:** Small controls `10px`, Inputs `14px`, Cards `20px`, Dialogs `24px`, Large panels/Sidebar `28px`, Auth glass card `42px` (`30px` mobile), Pills `9999px`.
- **Backdrop Blur Hierarchy:** Buttons `12px`, Cards `18px`, Panels `26px`, Sidebar `28px`, Dialogs `32px` (reduced to `12px` on mobile `<= 680px` for GPU performance).
- **Specular Highlight:** Every glass surface includes `inset 0 1px 0 rgba(255, 255, 255, 0.16)` (dark) or `0.92` (light) to simulate a top-edge light catch.

---

## 5. Iconography (`src/components/icons.js`)

- **Style:** Custom inline `24x24` viewBox stroke SVGs (`stroke="currentColor"`, `stroke-width="1.85"`, `stroke-linecap="round"`, `stroke-linejoin="round"`). Zero OS emojis in UI surfaces.
- **Sizing:** Sidebar nav `17px`, header actions `17px`, button icons `14px–16px`, category badges `13px–18px`.
- **Category Mapper:** `getCategoryIconSvg(categoryName, size)` maps domain categories (`Food`, `Bills`, `Travel`, `Education`, `Entertainment`, `Shopping`, `Health`, `Overall`, `Salary`) to monochrome vector icons.
