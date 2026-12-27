# RupeeOS Page Layouts & Responsive Architecture

> **Audited Routes (`src/main.js`):** `/` (`landing`), `#auth` / `#signin` / `#signup`, `#dashboard`, `#transactions`, `#budgets`, `#categories`, `#reports`, `#assistant`, `#settings`.

---

## 1. Public Landing Page (`/` — `src/pages/landing.js`, `src/styles/landing.css`)

- **Shell:** No sidebar. Fixed floating pill navbar (`.lg-nav`, `max-width: 1140px`, `border-radius: 9999px`) with brand mark, 4 links (`Features`, `How it works`, `Security`, `Sign in`), theme toggle, and `"Get Started"` CTA. Collapses to mobile drawer (`.lg-mobile-drawer`) at `<= 820px`.
- **Container:** `.lg-container` (`max-width: 1180px`, `padding-inline: 1.5rem`).
- **Sections (top to bottom):**
  1. **Hero (`.lg-hero-grid`):** 2-column (`1.02fr 1.08fr`, `gap: 3.5rem`) -> 1-column at `<= 1024px`. Left: pill badge, `64px` hero heading, subtitle, primary/glass CTAs. Right: floating dashboard preview card + floating Row-Level Security badge.
  2. **Feature Showcase (`#features`):** Centered header + `.lg-features-grid` (`repeat(3, 1fr)` -> `2` cols `<= 1024px` -> `1` col `<= 680px`). Each card has icon box, `16px` title, description, and an interactive/animated mini-preview box.
  3. **Interactive Product Showcase (`#showcase`):** Floating `.lg-showcase-frame` (`28px` radius) with window dots, segmented view tabs (`Overview`, `Analytics`, `AI Assistant`), `"Open Live App"` button, `200px` mini-sidebar, and dynamic preview pane.
  4. **How It Works (`#how-it-works`):** 3-column horizontal step cards (`repeat(3, 1fr)` -> `1` col `<= 680px`) with monospace step badges (`01`, `02`, `03`).
  5. **Final CTA:** Centered `.lg-cta-box` (`30px` radius) with headline + `"Start with RupeeOS"` pill CTA.
  6. **Footer (`.lg-footer`):** Brand mark on left; `Features`, `Security`, `Sign in`, `Privacy Policy`, `Terms of Service` modal triggers on right.

---

## 2. Authentication Screen (`#auth`, `#signin`, `#signup` — `src/pages/auth.js`, `src/components/authModal.js`, `src/styles/auth.css`)

- **Layout:** Full-viewport centered flex canvas (`.auth-viewport`, `#0B0D10`) with fixed top-left `"← RupeeOS"` glass pill and ambient centered radial glow.
- **Card (`.auth-glass-card`):** `max-width: 440px`, `padding: 2.75rem 2.35rem 2.25rem`, `border-radius: 42px` (`30px` at `<= 520px`), `blur(28px)`, upper-left iridescent rim reflection (`::before`).
- **Two-Step Flow:** Centered heading/subtitle -> `58px` pill Email input with `44px` circular arrow button -> `Forgot password?` / `Resend verification` links -> `OR` divider -> `54px` `"Continue with Google"` pill button -> `"Sign up"` / `"Sign in"` footer link. Step 2 swaps in email chip (`Change`) + optional Full Name pill + Password pill.

---

## 3. Authenticated App Shell (`src/main.js`, `src/styles/main.css`)

- **Desktop (`> 1023px`):**
  - **Floating Sidebar (`.sidebar`):** Fixed left (`width: 232px`, `inset: 16px`), `border-radius: 28px`, `--surface-sidebar`, `blur(28px)`. Contains brand header, `General` nav group (6 routes), divider, `AI Assistant` (`Beta` badge), divider, and Profile/Sign Out footer.
  - **Main Column (`.app-main`):** Left margin `264px`, sticky floating glass `.app-header` (`68px` height, global search input + theme toggle + notifications bell + profile pill), and `.page-content` (`max-width: 1380px`).
- **Tablet (`768px–1023px`):** Sidebar compacts to `74px` icon-only rail (labels, badges, and profile names hidden).
- **Mobile (`<= 767px`):** Sidebar hidden; fixed 7-column `.bottom-nav` (`64px` + safe area) anchored at bottom; header search expands `flex: 1`.

---

## 4. Authenticated Pages

- **Dashboard (`#dashboard` — `src/pages/dashboard.js`):**
  - Greeting header (`Welcome back, <Name>!`).
  - **Row 1 (`.ref-row-1`, `0.92fr 1.28fr 1fr`):** Left column = `.debit-card` (`flex: 1`) + 3-button action row (`Transfer`, `Add Money`, `More`); Middle = `Financial Overview` (doughnut chart + 5-item legend + `32px` period select); Right = `Budget Overview` (top 3 progress bars + `32px` period pill). Collapses to `1fr` at `<= 1200px`.
  - **Row 2 (`.ref-row-2`, `1.5fr 1fr`):** Left = `Cash Flow Overview` (grouped bar chart + `1M / 3M / 6M / 1Y` segmented control); Right = `Recent Transactions` (3 compact rows with monochrome category icons).
  - **Row 3:** Full-width AI insight banner + quick links.
- **Transactions (`#transactions` — `src/pages/transactions.js`):**
  - Filter & action card (`GlassToolbar` with search, type/category/month filters, CSV import/export, `"Add Transaction"`).
  - Responsive `.data-table` (desktop table -> stacked `data-label` mobile cards at `<= 767px`) with monochrome category badges, receipt preview trigger, and edit/delete actions.
- **Budgets (`#budgets` — `src/pages/budgets.js`):**
  - Top control bar (month selector + `"Add Budget"`).
  - Full-width `Overall Monthly Budget` progress card + `.grid-3` category budget cards with monochrome progress fills and `Safe` / `Warning` / `Exceeded` badges.
- **Categories (`#categories` — `src/pages/categories.js`):**
  - Filter bar (`All`, `Expense`, `Income` + `"New Category"`).
  - `.grid-3` category cards with `38x38px` monochrome `.ref-budget-icon` tile, type/default badges, transaction count, and total spent.
- **Reports (`#reports` — `src/pages/reports.js`):**
  - Month selector + Export CSV / Print controls (`.no-print`).
  - 4-card `.kpi-grid`, full-width `Daily Spending Trend` line chart card, `.grid-2` category doughnut + breakdown table, budget utilization card, and 2-column monthly insights grid.
- **AI Assistant (`#assistant` — `src/pages/assistant.js`):**
  - `.ai-page-grid` (`1fr` + right rail, collapses at `<= 1200px`): Left = `.ai-main-panel` scrollable chat transcript + prompt chips + composer bar; Right = 3 `.ai-rail-card` panels (Live Context summary, Quick Prompts, Provider/Model status).
- **Settings (`#settings` — `src/pages/settings.js`):**
  - `.grid-2` top row (`Profile & Savings Goal` form + `Supabase Cloud Sync` status/auth trigger), followed by full-width cards for `AI Provider Settings`, `Optional n8n/Webhooks`, `Integration Health Check` (10 services table), and `Data Management` (JSON/CSV export, reset demo, clear data).
