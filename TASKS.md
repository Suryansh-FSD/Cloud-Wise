# CloudWise — ABES Cloud Hackathon 2026 (Problem 2) Task Tracker

## Phase 1: Audit
- [x] Inspect workspace and environment (Node v22.23.1, npm 10.9.8)
- [x] Initialize local Git repository (`main` branch)

## Phase 2: Foundation
- [x] Scaffold Next.js 16 App Router + TypeScript + Tailwind CSS v4
- [x] Install dependencies (`recharts`, `lucide-react`, `drizzle-orm`, `postgres`, `zod`, `jspdf`, `vitest`)
- [x] Create central ABES configuration (`src/config/cloud-config.ts`)
- [x] Create Supabase + Drizzle schema (`src/db/schema.ts`, `src/db/index.ts`)
- [x] Create `.env.example` and `vitest.config.mts`

## Phase 3: Core Engines & Tests
- [x] Workload validation (`src/lib/validation.ts`)
- [x] Deterministic recommendation engine (`src/lib/recommendation.ts`)
- [x] Monthly cost comparison engine (`src/lib/cost-engine.ts`)
- [x] 24-hour elasticity simulator (`src/lib/elasticity.ts`)
- [x] Bonus A: Break-even analysis (`src/lib/breakeven.ts`)
- [x] Bonus B: Mixed Reserved + On-Demand optimizer (`src/lib/mixed-optimizer.ts`)
- [x] Comprehensive unit tests (`src/lib/__tests__/engines.test.ts` — 20/20 passing)

## Phase 4: Frontend Pages & Visualizations
- [x] Shared navigation shell, dark theme, loading/error/empty states
- [x] Landing page (`/`)
- [x] Dashboard (`/dashboard`)
- [x] Workload configurator (`/workload`)
- [x] Cloud recommendation (`/recommendation`)
- [x] Cost comparison (`/cost-comparison`)
- [x] Elasticity simulator (`/simulator`)
- [x] Saved scenarios (`/scenarios`)
- [x] Scenario details & sharing (`/scenario/[id]`)
- [x] Scenario comparison (`/compare`)
- [x] How We Decide (`/how-we-decide`)
- [x] API documentation (`/api-docs`)

## Phase 5: Backend REST API
- [x] `POST /api/estimate`
- [x] `GET /health`
- [x] `GET / POST /api/scenarios`
- [x] `GET / PATCH / DELETE /api/scenarios/[id]`
- [x] `POST /api/parse-workload` (Bonus D: Plain English parser)

## Phase 6: Bonus Features
- [x] Break-even analysis chart & metrics
- [x] Mixed Reserved + On-Demand optimizer
- [x] Downloadable PDF report (`src/lib/pdf-report.ts`)
- [x] Plain English workload input

## Phase 7: Verification & Documentation
- [x] `npm run typecheck` (0 errors)
- [x] `npm run lint` (0 errors)
- [x] `npm test` (20/20 passed)
- [x] `npm run build` (compiled & built cleanly)
- [x] Architecture diagram, `README.md`, demo script, viva Q&A
- [x] Phase F & F.1 QA: 1-instance-at-a-time PaaS elasticity, Playwright E2E, Lighthouse, CI workflow, `docs/REQUIREMENTS_TRACEABILITY.md`, `docs/QA_REPORT.md`
- [x] Phase G UX & Accessibility: `:focus-visible` rings, `aria-label` & `htmlFor` fixes (`100` a11y on `/dashboard` & `/workload`), `320px` small-mobile check, scenario search/sort, `docs/UX_AUDIT.md`
- [ ] Push Phase F/F.1/G changes and measure `dub1` production `/health` latency (pending deadline check & approval)
- [x] Integrate RupeeOS Monochrome Liquid Glass design system (`design-reference/`) across all 11 pages
- [x] Website Redesign (`CLOUDWISE_FRONTEND_BRIEF.md`): customer-facing editorial shell (`SiteHeader`, `SiteFooter`, `AppShell`), `/images/cloudwise-hero.webp` split hero on `/`, `"Your cloud plan"` dashboard, `impeccable detect` (0 anti-patterns on `/`), Lighthouse `100` Accessibility/Best Practices/SEO
- [x] Final Design System Unification (`beeba27` Monochrome Liquid Glass tokens, floating pill navbar, original hero + live preview + supporting server artwork, hybrid `WorkspaceSidebar` 220px/64px + mobile drawer, beginner tooltips, 5-step `JourneyBar`, `design-reference/CLOUDWISE_UNIFIED_SYSTEM.md`)
- [x] Phase H: CloudWise AI (`/assistant`, upgraded `/api/parse-workload` with approval workflow & inferred assumptions, `/api/ai/assistant`, Groq structured JSON client, durable PostgreSQL rate limiting `002_ai_rate_limits.sql`, deterministic fallback, `docs/AI_ASSISTANT.md`, mocked AI & security tests)
- [x] Phase H.1: Animated Liquid Glass Website (`LiquidGlass` UI primitives, specular edges, pointer-responsive lighting, scroll reveals, WCAG AA `--text-muted` `#91919c`, Lighthouse `99` on `/` & `/workload`, `100` Accessibility/Best Practices/SEO)
- [x] Phase I & J: Final Production Readiness Audit (`docs/FINAL_AUDIT.md`), Recharts `next/dynamic` code-splitting (`TBT` 521ms → 214ms on `/workload`), updated architecture diagram (`docs/architecture-diagram.png` & `.pdf`), updated `docs/*`
- [x] Visual browser screenshot verification (`1440×900`, `900×1024`, `390×844`, `320×700` dark & light themes)
- [ ] GitHub / Supabase / Vercel deployment (requires user's Supabase `DATABASE_URL`, `ABES_ROLL_NO`, and GitHub/Vercel credentials)
- [x] Phase K: Performance Optimization (`next/dynamic` Recharts on `/dashboard` & `/workload`, lazy `@supabase/ssr` + `getSession()` on `/assistant`, removed unused Google Sans `700` & `will-change-transform`, `/` median Perf **91**, TBT `2583ms → 369ms`, `docs/PERFORMANCE_OPTIMIZATION.md`)
- [ ] Phase K.1 (Deferred): Further reduce `/dashboard` TBT (`913ms` local) and `/workload` / `/assistant` LCP variance under throttled headless Lighthouse
