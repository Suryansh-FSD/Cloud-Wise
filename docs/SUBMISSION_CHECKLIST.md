# CloudWise — Hackathon Submission Checklist

## A. Official ABES Problem 2 Requirements
- [x] Single central rate card (`src/config/cloud-config.ts`) — 70% utilisation, min 1 instance, 1h scale-up delay, 720h/30d month, 36-mo on-premise amortisation
- [x] 6 workload templates (`College ERP`, `Food Delivery`, `E-commerce`, `Video Streaming`, `Campus Portal`, `Custom Workload`) + 24 editable hourly values
- [x] Deterministic Service Model (`IaaS`, `PaaS`, `SaaS`) & Deployment Model (`Public`, `Private`, `Hybrid`, `Community`) advisor + `/how-we-decide`
- [x] 5-Way Monthly Cost Comparison (On-Demand IaaS, Reserved IaaS -40%, PaaS, SaaS, On-Premise) with Compute, Storage (`₹2/GB`), and Egress (`₹5/GB`) separated
- [x] 24-Hour Elasticity Simulator (+1 instance/hr PaaS scaling, SLA breach hours vs target-miss hours, over-provisioning waste %, savings)
- [x] Persistent Scenario CRUD + Sharing (`/scenarios`, `/scenario/[id]`, `/compare`) in Supabase PostgreSQL with RLS
- [x] REST API (`POST /api/estimate`, `GET /health` with `roll_no`, `problem: 2`, real `commit`, `database.status`)
- [x] Bonus Features: 48-mo Break-Even (`breakeven.ts`), Mixed Reserved+On-Demand (`mixed-optimizer.ts`), PDF Export (`pdf-report.ts`), CloudWise AI + Proposal Parser (`/assistant`, `/api/parse-workload`, `/api/ai/assistant`)

## B. Free-Tier & Security Compliance
- [x] Vercel Hobby (free, no card), Supabase Free (no card), Groq Free Tier (`GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`)
- [x] `.env.local` and `.vercel/` gitignored; zero secrets in Git or `.next/static`
- [x] `cloudwise.scenarios` RLS (`own_scenarios`, `read_link`) + `cloudwise.ai_rate_limits` (`REVOKE ALL` from `anon, authenticated`)
- [x] `npm audit --omit=dev` — **0 vulnerabilities**

## C. Remaining Manual Actions Before Final Freeze
- [ ] Confirm official university roll number (`2500321540200`) and replace `YOUR_NAME` / `YOUR_ROLL_NUMBER` in `README.md`
- [ ] Update `README.md` Sections 3, 4, 6, 7, 8 (Groq AI docs, live Vercel/GitHub URLs, complete AI declaration)
- [ ] Record 2–3 minute demo walkthrough video following `docs/DEMO_SCRIPT.md` and add URL to `README.md` Section 7
- [ ] Complete 1 manual browser run of Google OAuth → `/workload` AI proposal → `/assistant` → `/scenarios` share/revoke → `Sign out` on `https://cloudwise-livid.vercel.app/`
- [ ] Commit & push final changes (including `next/dynamic` Recharts split & updated docs) and verify final Vercel deployment `/health` before the hackathon deadline
