import { AppShell } from "@/components/AppShell";
import { GlassCard } from "@/components/ui/Glass";
import { ABES_RATE_CARD, ABES_SYSTEM_PARAMS } from "@/config/cloud-config";

export default function HowWeDecidePage() {
  return (
    <AppShell
      title="How We Decide"
      subtitle="Transparent, deterministic ABES Cloud Hackathon 2026 rules and official rate card."
    >
      <div className="space-y-6">
        <GlassCard panel className="space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            1. Service Model Decision Rules (IaaS vs PaaS vs SaaS)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">IaaS</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Selected whenever <strong>OS-level control = Yes</strong> (root
                access, custom kernel tuning, FFmpeg/system binaries).
              </p>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">SaaS</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Selected when OS control is not needed, workload is a
                standardized domain (<code>College ERP</code> or{" "}
                <code>Campus Portal</code>), peak ≤ 250 req/s, and per-user
                SaaS pricing is economical.
              </p>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">PaaS</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Selected when OS control is not needed and custom application
                infrastructure is preferred (Food Delivery, E-commerce, Video
                Streaming, or high-user portals).
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard panel className="space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            2. Deployment Model Decision Rules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">Hybrid</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Campus-only data is required AND the workload is public-facing
                or has high burst traffic (&gt; 280 req/s or ≥ 500 GB egress).
              </p>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">Private</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Campus-only data is required with bounded internal traffic.
              </p>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">Community</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                No campus restriction, and the workload is shared across
                academic departments/institutions (College ERP, Campus Portal).
              </p>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="font-medium text-[var(--text-primary)]">Public</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                No campus restriction and no shared institutional isolation
                requirement — maximizes elasticity and pay-as-you-go agility.
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard panel className="space-y-4">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            3. Official ABES System Parameters &amp; Rate Card
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Defined centrally in <code>src/config/cloud-config.ts</code>.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="p-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="text-[var(--text-muted)]">Target Utilisation</div>
              <div className="tabular-nums text-base font-medium text-[var(--text-primary)] mt-1">
                {ABES_SYSTEM_PARAMS.TARGET_UTILISATION * 100}%
              </div>
            </div>
            <div className="p-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="text-[var(--text-muted)]">Min Instances</div>
              <div className="tabular-nums text-base font-medium text-[var(--text-primary)] mt-1">
                {ABES_SYSTEM_PARAMS.MIN_INSTANCES}
              </div>
            </div>
            <div className="p-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="text-[var(--text-muted)]">Scale-Up Delay</div>
              <div className="tabular-nums text-base font-medium text-[var(--text-primary)] mt-1">
                {ABES_SYSTEM_PARAMS.SCALE_UP_DELAY_HOURS} hour
              </div>
            </div>
            <div className="p-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="text-[var(--text-muted)]">Monthly Billing</div>
              <div className="tabular-nums text-base font-medium text-[var(--text-primary)] mt-1">
                {ABES_SYSTEM_PARAMS.MONTHLY_HOURS} hrs
              </div>
            </div>
            <div className="p-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="text-[var(--text-muted)]">On-Prem Amortisation</div>
              <div className="tabular-nums text-base font-medium text-[var(--text-primary)] mt-1">
                {ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS} mo
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Infrastructure</th>
                  <th className="px-4 py-3 text-right font-medium">Price</th>
                  <th className="px-4 py-3 text-right font-medium">Capacity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
                <tr>
                  <td className="px-4 py-2.5">IaaS VM Small</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.iaasVms.small.hourlyPriceInr}/hour
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {ABES_RATE_CARD.iaasVms.small.capacityReqPerSec} req/s
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">IaaS VM Medium</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.iaasVms.medium.hourlyPriceInr}/hour
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {ABES_RATE_CARD.iaasVms.medium.capacityReqPerSec} req/s
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">IaaS VM Large</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.iaasVms.large.hourlyPriceInr}/hour
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {ABES_RATE_CARD.iaasVms.large.capacityReqPerSec} req/s
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Reserved IaaS</td>
                  <td className="px-4 py-2.5 text-right">40% discount</td>
                  <td className="px-4 py-2.5 text-right">All VM sizes</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">PaaS Instance</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.paas.hourlyPriceInr}/hour
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {ABES_RATE_CARD.paas.capacityReqPerSec} req/s
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">SaaS</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.saas.monthlyPricePerUserInr}/user/month
                  </td>
                  <td className="px-4 py-2.5 text-right">Unlimited</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">On-Premise Server</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹
                    {ABES_RATE_CARD.onPremise.oneTimeCapexInr.toLocaleString(
                      "en-IN"
                    )}{" "}
                    one-time
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {ABES_RATE_CARD.onPremise.capacityReqPerSec} req/s
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">On-Premise Maintenance</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹
                    {ABES_RATE_CARD.onPremise.monthlyMaintenanceInr.toLocaleString(
                      "en-IN"
                    )}
                    /month
                  </td>
                  <td className="px-4 py-2.5 text-right">—</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Storage</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.storagePerGbMonthInr}/GB-month
                  </td>
                  <td className="px-4 py-2.5 text-right">—</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Data Transfer Out</td>
                  <td className="px-4 py-2.5 text-right">
                    ₹{ABES_RATE_CARD.dataTransferOutPerGbInr}/GB
                  </td>
                  <td className="px-4 py-2.5 text-right">—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}
