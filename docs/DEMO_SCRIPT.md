# CloudWise — 2–3 Minute Demo Video Script

## 0:00 – 0:25 | Problem & Landing Page (`/`)
- Open `/` and introduce CloudWise for ABES Cloud Hackathon 2026 (Problem 2).
- Highlight the goal: helping startups and ABES incubation-cell teams choose IaaS/PaaS/SaaS and Public/Private/Hybrid/Community using the official ABES rate card.

## 0:25 – 0:55 | Workload Configurator (`/workload`)
- Select the **Food Delivery** template (showing 24 populated hourly traffic values).
- Demonstrate the **Plain English Assistant** (Bonus D) and edit a spike hour manually to show live traffic preview updates.
- Click **Apply & Recalculate**.

## 0:55 – 1:25 | Cloud Recommendation & How We Decide (`/recommendation`, `/how-we-decide`)
- Show the deterministic Service Model and Deployment Model cards, including input factors, advantages, limitations, and why alternatives were not selected.
- Briefly open `/how-we-decide` to show the transparent rules and central `cloud-config.ts` rate card.

## 1:25 – 2:00 | Monthly Cost Comparison & Break-Even (`/cost-comparison`)
- Show all 5 monthly cost options with Compute, Storage (₹2/GB), and Egress (₹5/GB) broken out.
- Point out the Cheapest Option badge, the **On-Premise Break-Even chart** (Bonus A), and the **Mixed Reserved + On-Demand optimizer** (Bonus B).

## 2:00 – 2:35 | 24-Hour Elasticity Simulator (`/simulator`)
- Move the interactive traffic surge slider to 1.5×.
- Point out how the **1-hour scale-up delay** causes **SLA breach hours** on sudden spikes, while dynamic scaling saves money and reduces over-provisioning waste.

## 2:35 – 3:00 | CloudWise AI, Supabase Persistence, Sharing, PDF & Health (`/assistant`, `/scenarios`, `/compare`, `/api-docs`)
- Open **CloudWise AI** (`/assistant`), show the external Groq AI disclosure & grounded active metrics, and ask a question about SLA breaches or cost trade-offs.
- Sign in with Google OAuth on `/account`, save the scenario to Supabase PostgreSQL, enable a read-only share link, open `/scenario/[id]`, download the **PDF Report** (Bonus C), compare two scenarios on `/compare`, and run `GET /health` on `/api-docs`.
