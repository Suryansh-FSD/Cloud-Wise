# CloudWise — Official ABES Problem 2 Requirements Traceability Matrix

| Requirement | Implementation File | UI Route / API | Verification / Test | Status |
|---|---|---|---|---|
| Central ABES config (70% util, min 1 inst, 1h delay, 720h/30d, 36mo, rate card) | `src/config/cloud-config.ts` | `/how-we-decide` | `engines.test.ts` | Passed |
| Workload configurator + 6 templates + 24h manual editing + validation | `src/lib/validation.ts`, `src/app/workload/page.tsx` | `/workload` | `engines.test.ts`, `tests/e2e.spec.ts` | Passed |
| Deterministic Service (IaaS/PaaS/SaaS) & Deployment (Public/Private/Hybrid/Community) rules | `src/lib/recommendation.ts` | `/recommendation`, `/how-we-decide` | `engines.test.ts`, `tests/e2e.spec.ts` | Passed |
| 5-way Monthly Cost Comparison (Compute, Storage, Egress itemized) | `src/lib/cost-engine.ts` | `/cost-comparison`, `/dashboard` | `engines.test.ts`, `tests/e2e.spec.ts` | Passed |
| 24h Elasticity Simulator (+1 instance/hr, 1h delay, SLA breach, waste %, savings) | `src/lib/elasticity.ts` | `/simulator`, `/dashboard` | `engines.test.ts` (incl. `08:00–12:00` 50→500 regression), `tests/e2e.spec.ts` | Passed |
| Persistent Saved Scenarios + Shareable `/scenario/[id]` + Revocation + RLS | `src/db/schema.ts`, `src/db/handlers.ts`, `supabase/migrations/001_cloudwise.sql` | `/scenarios`, `/scenario/[id]`, `/api/scenarios*` | `privacy.test.ts` (PGlite), live 2-user Supabase test | Passed |
| Side-by-side Scenario Comparison | `src/app/compare/page.tsx` | `/compare` | Route build + render check | Passed (UI), 2-user CRUD verified via API |
| `POST /api/estimate` & `GET /health` (`roll_no`, `problem: 2`, real `commit`) | `src/app/api/estimate/route.ts`, `src/app/health/route.ts` | `/api-docs`, `/health` | Live `curl` on production & `tests/e2e.spec.ts` | Passed |
| Google OAuth + PKCE Callback (`/auth/callback`) | `src/app/account/page.tsx`, `src/app/auth/callback/route.ts`, `src/proxy.ts` | `/account`, `/auth/callback` | `/auth/callback` open-redirect & `/account` HTTP 200 verified | Interactive consent pending user browser click on prod |
| Bonus A: On-Premise Break-Even Analysis | `src/lib/breakeven.ts` | `/cost-comparison` | `engines.test.ts`, `tests/e2e.spec.ts` | Passed |
| Bonus B: Mixed Reserved + On-Demand Optimizer | `src/lib/mixed-optimizer.ts` | `/cost-comparison` | `engines.test.ts`, `tests/e2e.spec.ts` | Passed |
| Bonus C: Downloadable PDF Report | `src/lib/pdf-report.ts` | `/dashboard`, `/cost-comparison`, `/scenario/[id]` | `tests/e2e.spec.ts` download event | Passed |
| Bonus D: Plain English Workload Input | `src/app/api/parse-workload/route.ts` | `/workload` | Deterministic parser wired; HF token optional/untested | Deterministic active |
| 8-Section README + Architecture Diagram + Demo Script + Viva Q&A | `README.md`, `docs/*` | — | Verified 8-section order | Passed |
| CloudWise AI Advisor & Groq Structured Parser | `src/app/assistant/page.tsx`, `src/app/api/ai/assistant/route.ts`, `src/lib/ai/*` | `src/lib/__tests__/ai.test.ts`, `tests/e2e.spec.ts` | Mocked + live Groq verified, `401` unauth & fallback tested | Passed |
| Architecture Diagram (PNG + PDF) & Final Audit | `docs/architecture-diagram.png`, `docs/architecture-diagram.pdf`, `docs/FINAL_AUDIT.md` | — | Generated & inspected | Passed |
