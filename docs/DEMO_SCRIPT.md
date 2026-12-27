# CloudWise — 2–3 Minute Demo Video Script

## 0:00 – 0:25 | Landing Page & Live Preview (`/`)
- Open `https://cloudwise-livid.vercel.app/` and introduce **CloudWise** (ABES Cloud Hackathon 2026 — Problem 2).
- Demonstrate the interactive **24-hour demand preview** card on the hero (scrubbing/keyboard navigation across hours) and scroll briefly to show the transparent capabilities and Liquid Glass dark/light theme toggle.

## 0:25 – 0:55 | Workload Configurator & AI Proposal (`/workload`)
- Select the **Food Delivery** template (showing 24 populated hourly traffic values).
- Enter a plain-English description into the **Workload Assistant**, click **Propose Workload**, highlight the inferred assumptions and explicit **Approve & Apply Proposal** control, and click **Apply & Recalculate**.

## 0:55 – 1:25 | Cloud Recommendation & How We Decide (`/recommendation`, `/how-we-decide`)
- Show the deterministic **Service Model** (`IaaS`/`PaaS`/`SaaS`) and **Deployment Model** (`Public`/`Private`/`Hybrid`/`Community`) cards with beginner-friendly tooltips.
- Open `/how-we-decide` to show every rule and the central `src/config/cloud-config.ts` ABES rate card.

## 1:25 – 2:00 | Monthly Cost Comparison & Bonus Optimizers (`/cost-comparison`)
- Show all 5 monthly options with **Compute**, **Storage (₹2/GB)**, and **Egress (₹5/GB)** separated.
- Highlight the **On-Premise 48-month Break-Even** chart (Bonus A) and **Mixed Reserved + On-Demand IaaS** optimizer (Bonus B).

## 2:00 – 2:30 | 24-Hour Elasticity Simulator (`/simulator`)
- Move the **Traffic Surge Multiplier** slider to `1.5×` and toggle **Reactive (+1/hr)** vs **Pre-scale (Theoretical)**.
- Point out physical **SLA breach hours**, target-utilisation misses, and monthly elastic savings.

## 2:30 – 3:00 | CloudWise AI, Scenarios, PDF & Health (`/assistant`, `/scenarios`, `/api-docs`)
- Open **CloudWise AI** (`/assistant`), show the external Groq AI disclosure & grounded metrics, and ask an architecture/scaling question.
- Open `/scenarios`, view a saved scenario (`/scenario/[id]`), toggle a revocable share link, download the **PDF Report** (Bonus C), compare two scenarios on `/compare`, and verify `GET /health` on `/api-docs`.
