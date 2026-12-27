# CloudWise — Viva Preparation Guide

## 1. Architecture & Tech Stack
- **Why Next.js App Router + Vercel Hobby + Supabase PostgreSQL?**
  One stateless codebase handles both the Liquid Glass React UI and Zod-validated serverless Route Handlers (`/api/*`). Supabase provides managed PostgreSQL (via IPv4 Transaction Pooler on port 6543 with `prepare: false` for Drizzle/`postgres.js`) and PKCE Google OAuth + Email Auth.
- **What is real infrastructure vs simulated?**
  Vercel, Supabase, and Groq are real hosted free-tier services running CloudWise itself. All AWS-like IaaS/PaaS/SaaS/On-Premise prices, instance counts, and SLA metrics are **pure TypeScript simulations** using the fictional ABES Cloud rate card in `src/config/cloud-config.ts`.

## 2. Core Cloud Economics & Formulas
- **Instance Sizing Formula:** `max(1, ceil(trafficRps / (instanceCapacity * 0.70)))`. The 70% target leaves 30% headroom before a physical capacity breach occurs.
- **Smallest IaaS VM Selection:** Chooses Small (`100 req/s`, ₹4/hr), Medium (`200 req/s`, ₹8/hr), or Large (`400 req/s`, ₹16/hr) capable of serving peak demand at 70% utilisation.
- **Reserved IaaS:** `VM hourly price × 720 hours × 0.60` (40% discount, full-month commitment).
- **On-Premise Amortisation:** `(₹2,40,000 / 36 months) + ₹3,000/month maintenance = ₹9,666.67/month` compute baseline, plus explicit simulated storage (`₹2/GB`) and egress (`₹5/GB`).

## 3. Elasticity & Scale-Up Delay
- **PaaS +1/hr Scale-Up Rule:** Each PaaS instance serves `150 req/s` raw (`105 req/s` at 70% target) at `₹6/hr`. When demand rises, CloudWise requests `+1` instance per hour, which becomes available at hour `h + 1`.
- **SLA Breach vs Target Miss:**
  - *Target Miss:* Demand exceeds `availableInstances × 105 req/s` (70% target), eating into the 30% headroom.
  - *Physical SLA Breach:* Demand exceeds `availableInstances × 150 req/s` (raw physical capacity), producing unserved traffic (`(demand - rawCapacity) × 3600` missed requests in that hour).
- **Over-Provisioning Waste:** `((provisionedCapacity - requiredCapacity) / provisionedCapacity) × 100`.

## 4. Security, RLS & CloudWise AI
- **Scenario Privacy & Sharing:** Every `/api/scenarios` request verifies the Supabase session on the server, opens a Drizzle transaction under restricted role `cloudwise_app`, and relies on PostgreSQL RLS (`own_scenarios` for `owner_id`, `read_link` for revocable `share_id`).
- **CloudWise AI Grounding:** `POST /api/ai/assistant` computes `evaluateWorkload()` on the server first, strips user emails/IDs/secrets, enforces a durable PostgreSQL rate limit (`cloudwise.ai_rate_limits`, 15 req / 10 min / user), and calls Groq (`openai/gpt-oss-20b`) with strict JSON Schema output and deterministic fallback.

## 5. Scaling to 800 Simultaneous Users
- **Bottlenecks:** Supabase Free concurrent auth bursts and transaction-pooler queuing under simultaneous scenario writes.
- **Mitigations:** Stateless `/api/estimate` runs pure CPU math on Vercel serverless functions without touching the DB; static/CDN pages scale on Vercel Edge; DB writes use `prepare: false` on port 6543; AI routes enforce per-user durable rate limits and fall back deterministically.
