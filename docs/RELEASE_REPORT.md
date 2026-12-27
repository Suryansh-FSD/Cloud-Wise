# CloudWise — Phase L Production Release Report

**Release Date:** 2026-12-28 (IST)  
**Production URL:** https://cloudwise-livid.vercel.app/  
**Health Endpoint:** https://cloudwise-livid.vercel.app/health  
**Repository:** https://github.com/Suryansh-FSD/Cloud-Wise  
**Phase J/K Release Commit:** `04750f95dc062bca8c315ed4b5b19d6c2a01cf1a` (followed by CI test-filter & release-doc commit on `main`)

---

## 1. Automated Test & Build Results

- `npm run typecheck`: **0 errors**
- `npm run lint`: **0 errors**
- `npm test` (Vitest): **33/33 passed** (`engines.test.ts` 24/24, `ai.test.ts` 8/8, `privacy.test.ts` 1/1)
- `npm run build`: **Succeeded** (Next.js 16.5.3 Turbopack, 21/21 routes)
- `npm run test:e2e` (Playwright): **11/11 passed** (includes `e2e.spec.ts`, `site-motion.spec.ts`, `scroll-motion.spec.ts`)
- `npm audit --omit=dev`: **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`)

---

## 2. Production Integration Verification (`https://cloudwise-livid.vercel.app/`)

### Automated Production Checks (Passed)
- **`GET /health`:** `200 OK`, `commit` matches pushed HEAD, `roll_no: "2500321540200"`, `problem: 2`, `database: { status: "connected", latencyMs: 75 }`.
- **Route, Theme & Responsive Matrix:** All **12 routes** (`/`, `/dashboard`, `/workload`, `/recommendation`, `/cost-comparison`, `/simulator`, `/scenarios`, `/compare`, `/assistant`, `/how-we-decide`, `/api-docs`, `/account`) tested in **Dark & Light** themes across **Desktop (`1440×900`), Tablet (`900×1024`), Mobile (`390×844`)** (`72` combinations): **0 console/page errors**, **0 horizontal overflows**.
- **Interactive Journeys on Production:**
  - `/workload` (`Food Delivery` template + `Apply & Recalculate`) updated client state cleanly.
  - `/cost-comparison` downloaded `abes-campus-erp-cloudwise-report.pdf`.
  - `/simulator` `2.00×` surge slider + `Pre-scale (Theoretical)` verified.
  - `prefers-reduced-motion: reduce` verified **0 stuck invisible elements**.
- **API & Security Boundaries:**
  - `POST /api/estimate` valid → `200`, invalid → `400`.
  - `GET /api/scenarios` unauthenticated → `401`.
  - `POST /api/ai/assistant` unauthenticated → `401`.
  - `GET /auth/callback?next=//evil.com` → `307` redirect to `/account?error=oauth_callback_failed`.
  - Vercel Environment Variables (`vercel env ls`): `GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `ABES_ROLL_NO`, `ABES_STUDENT_NAME` all present on `Production` & `Preview`.

### Manual Browser Checks (Not Executed in Headless Automation)
- Interactive **Google OAuth login**, **session persistence across reload**, **authenticated live Groq AI `/assistant` chat**, and **live multi-user production scenario CRUD/sharing/revocation** require interactive browser login (blocked in headless automation due to missing Chrome `DevToolsActivePort`). Underlying live Groq structured JSON (`200 OK`, `openai/gpt-oss-20b`), Supabase RLS (`own_scenarios`, `read_link`), and local PGlite owner isolation (`privacy.test.ts`) are verified independently.

---

## 3. Security Status

- Zero secrets in Git history or `.next/static` bundles; `.env.local` and `.vercel/` are gitignored.
- Production security headers verified: `strict-transport-security`, `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: no-referrer`.
- Durable PostgreSQL AI rate limiting (`cloudwise.ai_rate_limits`) active with `REVOKE ALL` from `anon, authenticated`.

---

## 4. Known Limitations & Deferred Performance (Phase K.1)

- **Deferred Phase K.1 Performance:** Local uncached Lighthouse runs still show `/dashboard` TBT (`913 ms`), `/workload` LCP (`4009 ms`), and `/assistant` TBT (`499 ms`) under 4× CPU throttling. Recorded in `TASKS.md` for future optimization.
- **800-User Load:** Free-tier limits on Supabase Auth/Pooler and Groq Free Tier (~30 RPM / ~8,000 TPM) are documented honestly in `README.md` Section 5 without unmeasured capacity claims.

---

## 5. Remaining Submission Requirements (Manual)

1. Confirm official university roll number (`2500321540200`) and replace `PENDING_CONFIRMATION` in `README.md` Section 1.
2. Record the 2–3 minute demo video (`docs/DEMO_SCRIPT.md`) and add the URL to `README.md` Section 7.
3. Perform one manual browser walkthrough on `https://cloudwise-livid.vercel.app/` with Google OAuth to sign off on live authenticated AI & scenario sharing.
