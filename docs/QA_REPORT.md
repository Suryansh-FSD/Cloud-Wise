# CloudWise — Phase F QA & Production Readiness Report

**Repository:** `https://github.com/Suryansh-FSD/Cloud-Wise`  
**Production URL:** `https://cloudwise-livid.vercel.app/` (commit `beeba27e07d346e6b38902396dc013592b163144`)  
**Supabase Project:** `daijgdvygbspbjnxmrlr` (`eu-west-1`)

---

## 1. Automated Verification Summary
- `npm run typecheck` (`tsc --noEmit`): **Passed** (0 errors)
- `npm run lint` (`eslint`): **Passed** (0 errors)
- `npm test` (`vitest run`): **Passed** (`24/24` tests across `src/lib/__tests__/engines.test.ts` and `src/lib/__tests__/privacy.test.ts`, including the official `08:00–12:00` 50→500 req/s `+1`-instance-at-a-time regression)
- `npm run build` (`next build`): **Passed** (19 routes + `ƒ Proxy (Middleware)`)
- `npm run test:e2e` (`playwright test`): **5/5** Playwright specs passed across Desktop (`1440×900`), Tablet (`900×1024`), and Mobile (`390×844`).
- `npm audit --omit=dev`: **0 vulnerabilities**

## 1A. Lighthouse Audit Results (Local Production Build)
- `/`: Performance **99**, Accessibility **94**, Best Practices **100**, SEO **100**
- `/dashboard`: Performance **98**, Accessibility **89**, Best Practices **100**, SEO **100**
- `/workload`: Performance **89**, Accessibility **94**, Best Practices **100**, SEO **100**

## 1B. Database Health Latency Investigation
- Production `/health` measured **933 ms** because Vercel deployed functions to `iad1` (US East) while Supabase `daijgdvygbspbjnxmrlr` is in `eu-west-1` (Ireland).
- Added `vercel.json` (`{ "regions": ["dub1"] }`, free on Vercel Hobby) to co-locate Serverless Functions in Dublin (`dub1` ↔ `eu-west-1`) on the next deployment. Before/after production latency will be measured once pushed and redeployed.

---

## 2. Mathematical & Elasticity Audit Findings
Audited against `src/config/cloud-config.ts`:
- **70% Target Utilisation & Minimum 1 Instance:** Verified (`max(1, ceil(rps / (capacity * 0.70)))`).
- **720-Hour Billing & Reserved IaaS (40% Off):** Verified (`instances * hourlyPrice * 720`, Reserved uses `0.60` multiplier).
- **On-Premise 36-Month Amortisation:** Verified (`(₹2,40,000 / 36) + ₹3,000/mo` per server in monthly comparison; upfront `₹2,40,000` + recurring maintenance/storage/transfer in 48-month break-even TCO).
- **Storage & Egress:** `₹2/GB-month` and `₹5/GB` itemized separately across all 5 deployment options.
- **Elasticity Assumptions Documented (PDF not present in workspace):**
  - Midnight wrap-around (`(h + 24 - 1) % 24`) with immediate scale-down.
  - Direct scaling to lagged target `min(need, lagged)` after 1-hour delay.
  - `targetMiss` (`available < required`) tracked separately from physical `slaBreach` (`trafficRps > available * rawCapacity`), documented in `src/app/simulator/page.tsx` and `README.md`.
- **New Independent Regression Tests Added:** Midnight spike (`hour 23=50 -> hour 0=300`) + immediate scale-down, maximum supported bounds (`1,000,000` users, `100,000` req/s, `1,000,000` GB), and break-even boundary check.

---

## 3. Production Security & Performance
- **Live `/health` (`https://cloudwise-livid.vercel.app/health`):** `200 OK`, `roll_no: "2500321540200"`, `problem: 2`, `commit: "beeba27e07d346e6b38902396dc013592b163144"`, `database: { status: "connected", latencyMs: 933 }`.
- **Security Controls Verified:**
  - `GET /auth/callback?next=//evil.com` → `307` to `/account?error=oauth_callback_failed` (open-redirect blocked).
  - `GET /api/scenarios/not-a-uuid` → `400`; `POST /api/estimate` malformed JSON → `400`; unauthenticated `GET /api/scenarios` → `401`.
  - Legacy `anon` key verified `disabled: true`; `Confirm email` verified `ON` (`mailer_autoconfirm: false`); `.env.local` gitignored with no `service_role` key.
  - **Pending Dashboard Verification:** Legacy JWT Secret revocation under **Project Settings → JWT Keys** cannot be read via MCP and must be confirmed in the Supabase Dashboard.
- **Responsive & UI Checks:** Zero horizontal overflow across `1440×900`, `900×1024`, and `390×844` on `/`, `/dashboard`, `/workload`, `/cost-comparison`, `/simulator`, and `/account`; zero console/page errors; PDF download verified.
