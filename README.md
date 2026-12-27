# CloudWise — Intelligent Cloud Service-Model & Cost Advisor

## 1. Project Overview

- **Project Name:** CloudWise
- **Student Name:** Suryansh Dixit
- **College & Department:** ABES Engineering College, Ghaziabad — CSE Data Science
- **Roll Number:** `PENDING_CONFIRMATION` *(verify official roll number before final freeze; `/health` currently reads `ABES_ROLL_NO` from environment configuration)*
- **Problem Chosen:** ABES Cloud Hackathon 2026 — Problem 2
- **Summary:** Deterministic cloud model advisor, 5-way ABES cost engine, elasticity simulator, and AI assistant.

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

- **Frontend (Vercel Hobby — PaaS):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Liquid Glass UI, dynamically imported Recharts (`next/dynamic`), Lucide React, and client-side `jsPDF` export.
- **Serverless API Layer (Vercel Hobby — PaaS / FaaS):** Stateless Next.js Route Handlers with Zod validation, same-origin checks, and server-only credentials (`/api/estimate`, `/api/scenarios`, `/api/scenarios/[id]`, `/api/parse-workload`, `/api/ai/assistant`, `/health`).
- **Identity & Auth:** Supabase Auth (`@supabase/ssr`) with Email/Password and Google OAuth PKCE (`/auth/callback` with open-redirect protection) and session cookie refresh in `src/proxy.ts`.
- **Database & RLS:** Supabase PostgreSQL accessed via Drizzle ORM + `postgres.js` (`prepare: false`) over the IPv4 Transaction Pooler (port `6543`). Each authenticated scenario query runs inside a transaction scoped to restricted role `cloudwise_app` with PostgreSQL Row-Level Security (`own_scenarios` and revocable `read_link`).
- **Simulated ABES Domain:** All cloud prices, scaling events, SLA breaches, break-even curves, and mixed plans are pure deterministic TypeScript simulations (`src/lib/*`) using `src/config/cloud-config.ts`. Zero real AWS, Azure, GCP, or paid cloud resources are provisioned.
- **Optional External AI (Groq Free Tier):** `POST /api/parse-workload` and `POST /api/ai/assistant` call Groq (`openai/gpt-oss-20b`) with strict JSON Schema structured outputs grounded strictly in `evaluateWorkload()` outputs, protected by durable PostgreSQL rate limiting (`cloudwise.ai_rate_limits`) and automatic rule-based fallback. See [`docs/AI_ASSISTANT.md`](docs/AI_ASSISTANT.md).

---

## 4. Proof of Zero Cost

- **Vercel Hobby:** Free tier for frontend & serverless API routes (no credit card / no paid plan).
- **Supabase Free:** Free tier for PostgreSQL database and Authentication.
- **GitHub Free:** Public source repository and GitHub Actions CI.
- **Groq Free Tier:** Optional free-tier API (`GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`) without payment method; all core CloudWise features continue working via deterministic fallback if the key is absent or quota is exhausted.
- **Note:** Confirm active plans in Vercel, Supabase, and Groq dashboards before final submission. All ABES Cloud prices are fictional simulations.

---

## 5. Scaling to 800 Users

If **800 ABES students** access CloudWise simultaneously:
1. **Expected Bottlenecks (Unmeasured at 800-user load):**
   - Concurrent sign-in bursts may hit Supabase Free Auth rate limits first.
   - Simultaneous scenario writes may queue at the PostgreSQL Transaction Pooler (`port 6543`).
   - Burst AI queries may hit Groq Free Tier limits (~30 RPM / ~8,000 TPM per model) or CloudWise's per-user durable rate limit (15 requests / 10 min).
2. **Architectural Mitigations:**
   - **Stateless Compute:** `/api/estimate` and all calculators run pure CPU math on Vercel serverless functions without touching the database.
   - **Static & CDN Caching:** Landing and documentation routes are served from Vercel's global CDN.
   - **Pooler Discipline & Graceful Fallback:** `postgres.js` uses `prepare: false` with a single connection per runtime, `/health` reports DB status cleanly if unreachable, and `/api/parse-workload` + `/api/ai/assistant` fall back to deterministic rule-based responses when Groq is rate-limited.

---

## 6. Setup and API Documentation

### Local Setup & Migrations

```bash
npm ci
cp .env.example .env.local
# Configure Supabase (docs/SUPABASE_SETUP.md) and optional Groq keys in .env.local
npm run dev
```

Apply database migrations in order against your Supabase project (`supabase/migrations/001_cloudwise.sql`, then `supabase/migrations/002_ai_rate_limits.sql`).

### Environment Variables (`.env.example`)

- `NEXT_PUBLIC_SUPABASE_URL` — Public Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Public Supabase publishable key (`sb_publishable_...`)
- `DATABASE_URL` — Server-only Supabase Transaction Pooler URI (`port 6543`)
- `ABES_ROLL_NO` — Student roll number returned by `GET /health`
- `ABES_STUDENT_NAME` — Student name
- `GROQ_API_KEY` — Server-only Groq free-tier API key (optional)
- `GROQ_MODEL` — Server-only Groq model ID (default: `openai/gpt-oss-20b`)

### Testing & Deployment

```bash
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm test            # Vitest unit, AI, and PGlite RLS privacy tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright E2E and motion regression suite
```

Deploy to Vercel Hobby via GitHub integration (`main` branch) with all production environment variables configured in Vercel Project Settings (`Production` & `Preview`), and add `https://cloudwise-livid.vercel.app/auth/callback` to Supabase Auth Redirect URLs.

### API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Returns `roll_no`, `problem: 2`, Git `commit` SHA, and DB connectivity |
| `POST` | `/api/estimate` | Public | Validates workload JSON and returns recommendation, 5-way costs, 24h elasticity, break-even, and mixed plan |
| `GET` / `POST` | `/api/scenarios` | Required | Lists or saves the signed-in owner's scenarios (server-recalculated) |
| `GET` / `PATCH` / `DELETE` | `/api/scenarios/[id]` | Owner / Share UUID | Reads (owner or active `shareId`), updates/toggles sharing, or deletes |
| `POST` | `/api/parse-workload` | Optional | Parses plain English into a validated workload proposal (Groq AI when signed in + key set, else deterministic fallback) |
| `POST` | `/api/ai/assistant` | Required | Context-aware CloudWise AI grounded in deterministic engine outputs (`401` if unauthenticated, `429` if rate-limited) |
| `GET` | `/auth/callback` | Public | Supabase PKCE OAuth callback with open-redirect protection |

### Example Request & Error Responses

```bash
# Valid estimate
curl -X POST https://cloudwise-livid.vercel.app/api/estimate \
  -H 'Content-Type: application/json' \
  -d '{"workloadName":"Results day","users":800,"workloadType":"College ERP","storageGb":100,"dataOutGb":50,"osControlRequired":false,"campusDataRequired":true,"trafficCurve":[10,10,10,10,10,10,10,10,10,10,300,10,10,10,10,10,10,10,10,10,10,10,10,10]}'
```

Error responses:
- `400 Bad Request`: `{"error":"Validation failed","details":[...]}` or `{"error":"Invalid ID"}`
- `401 Unauthorized`: `{"error":"Authentication required. Sign in on /account to use CloudWise AI."}`
- `403 Forbidden`: `{"error":"Cross-origin request rejected."}`
- `429 Too Many Requests`: `{"error":"AI rate limit exceeded...","retryAfterSeconds":...}` (with `Retry-After` header)

---

## 7. Important Links

- **Live Application:** https://cloudwise-livid.vercel.app/
- **Health Endpoint:** https://cloudwise-livid.vercel.app/health
- **GitHub Repository:** https://github.com/Suryansh-FSD/Cloud-Wise
- **Architecture Diagram:** [`docs/architecture-diagram.png`](docs/architecture-diagram.png) · [`docs/architecture-diagram.pdf`](docs/architecture-diagram.pdf)
- **Demo Video:** `Pending — walkthrough script ready at docs/DEMO_SCRIPT.md`

---

## 8. Declaration

I declare that this project, **CloudWise**, is my individual submission for **ABES Cloud Hackathon 2026 — Problem 2**. AI coding and language tools used during development and runtime are transparently disclosed below:
- **Google Antigravity:** Used for full-stack Next.js implementation, Liquid Glass UI unification, Groq AI integration, Playwright E2E testing, and production auditing.
- **OpenAI ChatGPT / Codex:** Used for architecture review, Supabase RLS/pooler hardening, elasticity specification alignment, scroll-motion refinements, and QA orchestration.
- **Groq API (`openai/gpt-oss-20b` Free Tier):** Used optionally at runtime in `/api/parse-workload` and `/api/ai/assistant` with strict schema validation and deterministic fallback.

All ABES Cloud pricing, calculations, and architecture rules are deterministically implemented and verified by automated unit and end-to-end tests.
