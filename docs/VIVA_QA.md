# CloudWise — Viva Questions & Answers

1. **Why did you centralize all rates in `src/config/cloud-config.ts`?**
   So every calculation engine, UI page, API route, and unit test reads from a single source of truth, eliminating pricing drift.

2. **How do you calculate required instances?**
   `max(1, ceil(requests_per_second / (instance_raw capacity)))`. This enforces the official 70% target utilisation and minimum 1 instance.

3. **How does the 1-hour scale-up delay work in the Elasticity Simulator?**
   When `required_instances` exceeds `available_instances` at hour `h`, a scale-up is requested, but the new capacity only becomes available at hour `h + 1`. During hour `h`, any demand above `available_instances * raw capacity` is recorded as unserved traffic and an SLA breach hour.

4. **Why are Storage and Egress shown separately for SaaS and On-Premise?**
   For transparent apples-to-apples comparison across all 5 options, simulated storage (`₹2/GB-month`) and data transfer out (`₹5/GB`) are explicitly itemized rather than hidden.

5. **How does the database protect shared scenarios?**
   The API verifies the signed-in user and restricts each transaction to a non-owner role. A private row needs the matching owner ID. A separate random link allows a read only. Revoking the link clears its ID.

6. **Why can a cheaper plan be misleading?**
   If a 300 req/s spike reaches one 150 req/s instance, 150 req/s go unserved. Pre-scheduling two more instances for that hour adds INR 360 per month over 30 repeated days. Compare both service and spend.
