# CloudWise — Intelligent Cloud Service-Model & Cost Advisor

## 1. Project Overview

- **Project Name:** CloudWise
- **Your Name:** `YOUR_NAME` (set via `ABES_STUDENT_NAME`)
- **Roll Number:** `YOUR_ROLL_NUMBER` (set via `ABES_ROLL_NO`)
- **Problem Chosen:** Problem 2 — Intelligent Cloud Service-Model & Cost Advisor
- **Summary (≤ 15 words):** Deterministic cloud model advisor, 5-way ABES cost engine, and 24-hour elasticity simulator.

---

## 2. System Parameters

All official ABES Cloud Hackathon 2026 Problem 2 parameters and rate-card values live in a single central configuration file:

- **Central Configuration File:** [`src/config/cloud-config.ts`](src/config/cloud-config.ts)

| Parameter | Official Value |
|---|---|
| Target Utilisation | `70%` (`0.70`) |
| Minimum Instances | `1` |
| Scale-Up Delay | `1 hour` |
| Monthly Billing Hours | `720 hours` |
| Monthly Billing Days | `30 days` |
| On-Premise Amortisation Period | `36 months` |

### Official ABES Fictional Rate Card

| Infrastructure | Price | Capacity |
|---|---:|---:|
| IaaS VM Small | ₹4/hour | 100 req/s |
| IaaS VM Medium | ₹8/hour | 200 req/s |
| IaaS VM Large | ₹16/hour | 400 req/s |
| Reserved IaaS | 40% discount | All VM sizes |
| PaaS Instance | ₹6/hour | 150 req/s |
| SaaS | ₹150/user/month | Unlimited |
| On-Premise Server | ₹2,40,000 one-time | 400 req/s |
| On-Premise Maintenance | ₹3,000/month | — |
| Storage | ₹2/GB-month | — |
| Data Transfer Out | ₹5/GB | — |

---

## 3. Technical Architecture

![CloudWise Architecture Diagram](docs/architecture-diagram.png)

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide React — targets **Vercel Hobby** (edge/CDN + serverless SSR). **Service Model: PaaS** (managed build, deployment, TLS, and scaling without OS management).
- **Backend API:** Next.js Route Handlers (`POST /api/estimate`, `GET /health`, `/api/scenarios/*`, `POST /api/parse-workload`) with Zod server-side validation — designed as stateless serverless functions on **Vercel Hobby**. **Service Model: PaaS / FaaS**.
- **Data layer** — Supabase PostgreSQL (managed PaaS) and Supabase Auth. The Next.js API verifies the session, runs Drizzle queries through postgres.js and sets a limited role inside each transaction. Row-level security isolates owners.
- **Storage & Exports:** Workload scenarios and calculated snapshots are persisted in Supabase PostgreSQL (`scenarios` table). Client-side PDF reports are generated on-demand via `jsPDF` with zero server disk state.

---

## 4. Proof of Zero Cost

- **Vercel Hobby** for the student frontend and API.
- **Supabase Free** for PostgreSQL and Auth.
- **GitHub Free:** Source code hosting.
- **Hugging Face Inference (Optional Bonus D):** Optional free-tier API with automatic deterministic fallback when no token is provided.
- **Student action before submission** — Confirm the active plans in the dashboards. Only after verifying, state that no card was entered and no paid plan was started. ABES estimates are fictional.

---

## 5. Scaling to 800 Users

If **800 ABES students** use CloudWise simultaneously:
1. **Likely bottlenecks, pending a load test**
   - Simultaneous saves may queue at the database pool. A burst of logins could reach auth limits first.
2. **How CloudWise handles it:**
   - **Stateless Serverless Compute:** Vercel Hobby horizontally scales stateless Next.js Route Handlers per request; static pages are served directly from Vercel's global CDN.
   - **Pooling** — Use the Supabase transaction pooler and one connection per warm runtime. Queries can still queue. Test reads and writes separately before claiming capacity for 800 concurrent users.
   - **Graceful Degradation:** `/health` remains operational even if the database is temporarily unreachable, and Bonus D automatically falls back to the local deterministic parser if external inference is rate-limited.

---

## 6. Setup and API

### Local Setup

```bash
npm ci
cp .env.example .env.local
# Follow docs/SUPABASE_SETUP.md to enable accounts and cloud saves.
# Without credentials estimates, comparisons of plans, simulation and PDF export still work.
npm run dev
```

### Environment Variables (`.env.example`)

- `DATABASE_URL` — server-only Supabase transaction pooler URI
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — public project settings
- `ABES_ROLL_NO` — Student roll number returned by `GET /health`
- `ABES_STUDENT_NAME` — Student name
- `HUGGINGFACE_API_TOKEN` — Optional free-tier HF token for Bonus D

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Returns `roll_no`, `problem: 2`, real Git `commit` SHA, and DB status |
| `POST` | `/api/estimate` | Validates workload JSON and returns recommendation, 5-way costs, 24h elasticity, break-even, and mixed plan |
| `GET` | `/api/scenarios` | Lists only the signed-in owner’s saved scenarios |
| `POST` | `/api/scenarios` | Validates, computes, and persists a named scenario |
| `GET` | `/api/scenarios/[id]` | Owner UUID or revocable read-only share UUID |
| `PATCH` | `/api/scenarios/[id]` | Owner can update name or workload or set shared to true or false |
| `DELETE` | `/api/scenarios/[id]` | Deletes a saved scenario |
| `POST` | `/api/parse-workload` | Converts plain English description into structured workload JSON |

---

### Try an estimate
```bash
curl -X POST http://localhost:3000/api/estimate -H 'Content-Type: application/json' -d '{"workloadName":"Results day","users":800,"workloadType":"College ERP","storageGb":100,"dataOutGb":50,"osControlRequired":false,"campusDataRequired":true,"trafficCurve":[10,10,10,10,10,10,10,10,10,10,300,10,10,10,10,10,10,10,10,10,10,10,10,10]}'
```
Response keys include `valid`, `workload`, `recommendation`, `costComparison`, `elasticity`, `breakEven` and `mixedPlan`. Invalid JSON and workloads return 400. For a private save POST a name and this workload as `{name, workload}` using the signed-in session. The parser accepts `{description}`. Leave the optional HF token blank for local parsing.

### Reading the simulation
The representative day repeats across midnight. With immediate scale-down, reactive capacity equals the smaller of current and prior-hour need. Billing starts on availability. The target is 70% of raw throughput. Headroom can handle a target miss, so an SLA breach here means physical capacity was exceeded. Assuming constant load within each hour, multiply the hourly rate shortfall by 3,600 for missed requests. Pre-scaling uses an ideal forecast and requests capacity one hour early. This comparison is an upper bound on the benefit of scheduling. The fixed price and mixed plan use the same selected VM size. The mixed plan assumes on-demand capacity is available as planned.

## 7. Important Links

- **Live Application:** `TBD — deploy to Vercel Hobby`
- **Health Endpoint:** `TBD — <live-url>/health`
- **GitHub Repository:** `TBD — push to your GitHub repository`
- **Demo Video:** `TBD — record 2–3 minute walkthrough`

## 8. Declaration

Complete your individual declaration after review. Disclose Antigravity for initial implementation and ChatGPT/Codex for the Supabase migration, simulator, reporting and tests. Include any other tools actually used.
