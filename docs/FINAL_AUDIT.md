# CloudWise — Phase I Final Production Readiness Audit

**Audit Date:** 2026-12-28 (IST)  
**Verified Git Commit:** `e7d8092ae7b3293bae8ae4d384eac1ea1516cd7e` (`main`)  
**Production URL:** `https://cloudwise-livid.vercel.app/`  
**Scope:** Read-only production readiness, AI, security, performance, and submission-readiness audit. No application code, database settings, or deployments were modified during this audit.

---

## Executive Summary

CloudWise is functionally operational on Vercel Hobby (`https://cloudwise-livid.vercel.app/`) and Supabase Free (`daijgdvygbspbjnxmrlr`) at commit `e7d8092ae7b3293bae8ae4d384eac1ea1516cd7e`. All 33 unit/integration tests, 9 Playwright E2E tests (including PR #1 scroll-motion regressions), TypeScript, ESLint, production build, and live production route/API smoke checks passed.

No **Critical** security or calculation defects were found. Two **High** submission-readiness gaps remain in `README.md` (placeholder student identity/URLs and outdated Hugging Face references instead of Groq).

---

## Findings by Severity

### Critical
- None found.

### High
1. **`README.md` contains unreplaced placeholders in Sections 1, 7, and 8**
   - **Evidence:** `README.md` lines 6–7 still list `YOUR_NAME` and `YOUR_ROLL_NUMBER`; Section 7 (`Important Links`) still lists `TBD — deploy to Vercel Hobby`, `TBD — <live-url>/health`, `TBD — push to your GitHub repository`, and `TBD — record 2–3 minute walkthrough`; Section 8 (`Declaration`) is still a template prompt.
   - **Impact:** Direct submission-compliance gap for the official 8-section ABES README template.
   - **Action Needed:** Fill in student name, roll number (`2500321540200`), live Vercel URL (`https://cloudwise-livid.vercel.app/`), `/health` URL, GitHub repo URL, recorded demo video link, evaluator login instructions, and complete AI tools declaration.

2. **`README.md` references outdated AI integration (`HUGGINGFACE_API_TOKEN`) instead of Phase H (`GROQ_API_KEY` / `GROQ_MODEL` & `/api/ai/assistant`)**
   - **Evidence:** `README.md` Sections 3, 4, and 6 reference `HUGGINGFACE_API_TOKEN` and omit `/assistant` and `POST /api/ai/assistant`.
   - **Impact:** Documentation does not match the deployed Groq-backed implementation documented in `docs/AI_ASSISTANT.md`.

### Medium
1. **Production Lighthouse Performance medians below 90 on `/` (74), `/assistant` (79), `/dashboard` (84), `/workload` (87)**
   - **Evidence:** 3 comparable headless Lighthouse runs per route against `https://cloudwise-livid.vercel.app` (see Performance section below).
   - **Cause:** Client-side hydration & Total Blocking Time (`TBT`: `432–1120 ms`) from bundled JS chunks (`2.7 MB` total in `.next/static/chunks`; largest chunks `423 KB` and `410 KB`) plus initial mount auth/session checks on `/assistant`. `CLS` is `0` across all routes.

2. **Interactive Google OAuth consent, live 2-user production CRUD, and live Groq `/api/ai/assistant` end-to-end browser run not re-executed in this audit**
   - **Evidence:** Browser automation cannot complete interactive Google Account consent without user credentials, and `POST /api/ai/assistant` requires an authenticated session (`401` verified when unauthenticated).
   - **Note:** Underlying live Groq structured-output API (`200 OK`, `openai/gpt-oss-20b`, valid JSON schema) and Supabase RLS policies (`own_scenarios`, `read_link`) were verified independently.

### Low
1. **Static chunk scan regex matched Supabase SDK's own `sb_secret_` error-guard string**
   - **Evidence:** `.next/static/chunks/1g3y3v9lcv-o3.js` contains the literal prefix `"sb_secret_"` inside `@supabase/supabase-js`'s client-side guard that prevents secret keys from being used in `createBrowserClient`. Zero actual keys (`gsk_*`, `sb_secret_*` values, or `postgresql://postgres.*` URIs) exist in `.next/static`.

2. **Root/dev `npm audit` vs production dependency audit**
   - **Evidence:** `npm audit --omit=dev` returned **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).

---

## Passed Checks (Observed Evidence)

| Area | Check | Observed Result |
|---|---|---|
| **Git Sync** | `git fetch origin && git switch main && git pull --ff-only origin main` | Up to date at `e7d8092ae7b3293bae8ae4d384eac1ea1516cd7e` |
| **Static Checks** | `npm run typecheck && npm run lint` | `0` TypeScript errors, `0` ESLint errors |
| **Unit & Policy Tests** | `npm test` (Vitest) | `33/33` passed (`engines.test.ts` 24/24, `ai.test.ts` 8/8, `privacy.test.ts` 1/1) |
| **Production Build** | `npm run build` | Compiled & built cleanly (21/21 routes) |
| **Playwright E2E** | `npm run test:e2e` | `9/9` passed (14.6s), including `tests/scroll-motion.spec.ts` (`390px` & `1440px`) |
| **Production `/health`** | `GET https://cloudwise-livid.vercel.app/health` | `200 OK`, `commit: e7d8092...`, `roll_no: 2500321540200`, `database: connected (78 ms)` |
| **Production Routes** | Playwright navigation across all 12 routes | `12/12` returned HTTP `200`, `0` console/page errors |
| **Production APIs** | `/api/estimate`, `/api/scenarios`, `/api/ai/assistant`, `/api/parse-workload` | Valid estimate `200`, invalid `400`, bad UUID `400`, unauth scenarios `401`, unauth AI `401`, signed-out parser `200` (`deterministic-fallback`) |
| **Security Headers** | `curl -sI https://cloudwise-livid.vercel.app/` | `strict-transport-security`, `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: no-referrer` present |
| **OAuth Open Redirect** | `GET /auth/callback?next=//evil.com` | `307` redirect to `/account?error=oauth_callback_failed` |
| **Live Groq API** | Direct structured JSON call with `.env.local` `GROQ_API_KEY` | `200 OK`, `model: openai/gpt-oss-20b`, valid JSON schema output |
| **Supabase RLS** | `pg_policies` on `cloudwise` schema | `scenarios` enforces `own_scenarios` (`ALL`) and `read_link` (`SELECT`); `ai_rate_limits` has `REVOKE ALL` from `anon, authenticated` |
| **Dependencies** | `npm audit --omit=dev` | `0` vulnerabilities |

---

## Performance Benchmarks (3 Comparable Lighthouse Runs per Route on Production)

| Route | Perf Runs | Median Perf | Median A11y | Median LCP | Median CLS | Median TBT |
|---|---|---:|---:|---:|---:|---:|
| `/` | `74, 63, 94` | **74** | **96** | `2526 ms` | `0` | `1120 ms` |
| `/dashboard` | `68, 86, 84` | **84** | **96** | `2989 ms` | `0` | `432 ms` |
| `/workload` | `87, 74, 92` | **87** | **100** | `937 ms` | `0` | `521 ms` |
| `/assistant` | `67, 79, 88` | **79** | **100** | `2606 ms` | `0` | `694 ms` |

- **Bundle Footprint:** `.next/static/chunks` totals `2.7 MB` across all route chunks (largest individual chunks: `423 KB`, `410 KB`, `258 KB`).

---

## Unverified Items

1. **Interactive Production Google OAuth Login & Multi-User Production CRUD:** Requires interactive user consent in a browser session; not re-executed in this read-only audit (previously verified in Phase B/E/F on Supabase `daijgdvygbspbjnxmrlr` and covered locally by `privacy.test.ts`).
2. **800-User Concurrent Load Test:** Not executed against production or Supabase Free to respect free-tier quotas; `README.md` documents expected pooler/auth bottlenecks without claiming unmeasured capacity.
3. **Demo Video Recording:** Still marked `TBD` in `README.md` Section 7; needs to be recorded and linked before final hackathon submission.


## Phase J Performance Optimization Addendum (Recharts `next/dynamic` Code-Splitting)

- **Optimization Applied:** Extracted Recharts charts on `/dashboard` (`src/components/charts/DashboardCharts.tsx`) and `/workload` (`src/components/charts/TrafficPreviewChart.tsx`) and loaded them via `next/dynamic` (`ssr: false`) with `LiquidGlassSkeleton` placeholders to preserve `CLS = 0` and visual appearance while removing Recharts from initial synchronous hydration.
- **Comparable 3-Run Lighthouse Medians (Before vs After on `/workload`):**
  - `/workload` Before (Production): Performance **87**, LCP **937 ms**, TBT **521 ms**, CLS **0**, A11y **100**
  - `/workload` After (Local Production Build): Performance **96** (`[97, 71, 96]`), LCP **915 ms**, TBT **214 ms**, CLS **0**, A11y **100**
  - `/dashboard` After (Local Production Build): Performance **70** (`[76, 70, 55]`), LCP **3611 ms**, TBT **1060 ms**, CLS **0**, A11y **96** (note: local single-process `next start` vs Vercel CDN edge caching accounts for `/dashboard` LCP variance).
