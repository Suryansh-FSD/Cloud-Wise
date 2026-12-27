"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Compass,
  Download,
  IndianRupee,
  Save,
  Sliders,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { SaveScenarioModal } from "@/components/SaveScenarioModal";
import { AnimatedMetric, GlassButton, GlassCard } from "@/components/ui/Glass";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { useTheme } from "@/context/ThemeContext";
import { useWorkload } from "@/context/WorkloadContext";
import { downloadScenarioPdf } from "@/lib/pdf-report";

export default function DashboardPage() {
  const { workload, estimate } = useWorkload();
  const { theme } = useTheme();
  const [saveOpen, setSaveOpen] = useState(false);

  const { recommendation, costComparison, elasticity, breakEven } = estimate;
  const primaryBar = theme === "dark" ? "#FAFAFA" : "#09090B";
  const secondaryBar = theme === "dark" ? "#52525B" : "#A1A1AA";
  const gridStroke = theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(9,9,11,0.08)";
  const axisFill = theme === "dark" ? "#a6a6b2" : "#52525b";

  return (
    <AppShell
      title="Your cloud plan"
      subtitle={`${workload.workloadName} (${workload.workloadType}) • ${workload.users.toLocaleString("en-IN")} users`}
      actions={
        <>
          <Link
            href="/workload"
            aria-label="Edit Workload"
            className="glass-btn glass-btn--sm"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit Workload</span>
          </Link>
          <GlassButton
            size="sm"
            aria-label="Download PDF Report"
            onClick={() => downloadScenarioPdf(estimate)}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </GlassButton>
          <GlassButton
            variant="primary"
            size="sm"
            aria-label="Save Scenario"
            onClick={() => setSaveOpen(true)}
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </GlassButton>
        </>
      }
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 stagger-grid">
        <GlassCard interactive className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center">
                Recommended Stack
                <InfoTooltip
                  label="IaaS, PaaS, and SaaS"
                  explanation="IaaS rents raw virtual servers; PaaS manages the server & runtime for your code; SaaS provides ready-to-use software billed per user."
                />
              </span>
              <Compass className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div
              className="mt-2 font-medium text-[var(--text-primary)] tracking-[-0.02em]"
              style={{ fontSize: "var(--type-section)" }}
            >
              {recommendation.serviceModel.recommendedModel} •{" "}
              {recommendation.deploymentModel.recommendedModel}
            </div>
          </div>
          <Link
            href="/recommendation"
            className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            View reasoning <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Cheapest Monthly Option</span>
              <IndianRupee className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div
              className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
              style={{ fontSize: "var(--type-balance)" }}
            >
              ₹<AnimatedMetric value={costComparison.cheapestMonthlyInr} />
            </div>
          </div>
          <div className="mt-2 text-sm text-[var(--text-secondary)] truncate" title={`${costComparison.cheapestOptionLabel} (saves ${costComparison.maxSavingsPct}%)`}>
            {costComparison.cheapestOptionLabel} (saves{" "}
            {costComparison.maxSavingsPct}%)
          </div>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center">
                Elastic Scaling Savings
                <InfoTooltip
                  label="Elasticity"
                  explanation="Elasticity automatically adds servers during busy hours and removes them during quiet hours so you only pay for what you use."
                />
              </span>
              <Activity className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div
              className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
              style={{ fontSize: "var(--type-balance)" }}
            >
              ₹<AnimatedMetric value={elasticity.monthlySavingsInr} />
              <span className="text-sm font-normal text-[var(--text-muted)]">
                /mo
              </span>
            </div>
          </div>
          <div className="mt-2 text-sm text-[var(--text-secondary)]">
            {elasticity.savingsPct}% saved vs {elasticity.fixedPeakInstances}{" "}
            fixed peak
          </div>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center">
                SLA Breach Hours (24h)
                <InfoTooltip
                  label="SLA Breaches"
                  explanation="Hours when incoming user demand exceeds the maximum capacity of your currently running servers while new servers are still starting up."
                />
              </span>
              <AlertTriangle className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div
              className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
              style={{ fontSize: "var(--type-balance)" }}
            >
              {elasticity.slaBreachHours24h} hrs
            </div>
          </div>
          <div className="mt-2 text-xs text-[var(--text-secondary)]">
            {breakEven.breakEvenMonth
              ? `On-prem break-even: Month ${breakEven.breakEvenMonth}`
              : "On-prem: >48 months break-even"}
          </div>
        </GlassCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <GlassCard panel>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Monthly Cost Comparison (INR)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Compute, storage (₹2/GB), and egress (₹5/GB)
              </p>
            </div>
            <Link
              href="/cost-comparison"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Details →
            </Link>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costComparison.options}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisFill, fontSize: 12 }}
                  tickFormatter={(v: string) => v.split(" ")[0]}
                />
                <YAxis tick={{ fill: axisFill, fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface-dialog)",
                    borderColor: "var(--border-panel)",
                    borderRadius: "12px",
                    color: "var(--text-primary)",
                  }}
                  formatter={(value) => [
                    `₹${Number(value).toLocaleString("en-IN")}`,
                    "Monthly Total",
                  ]}
                />
                <Bar
                  dataKey="totalMonthlyInr"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                >
                  {costComparison.options.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.isCheapest ? primaryBar : secondaryBar}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard panel>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                24-Hour Elastic Scaling
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Required vs Available instances (1-hour scale-up delay)
              </p>
            </div>
            <Link
              href="/simulator"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Simulate →
            </Link>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={elasticity.hourly}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="hourLabel"
                  tick={{ fill: axisFill, fontSize: 11 }}
                />
                <YAxis allowDecimals={false} tick={{ fill: axisFill, fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface-dialog)",
                    borderColor: "var(--border-panel)",
                    borderRadius: "12px",
                    color: "var(--text-primary)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="fixedPeakInstances"
                  name="Fixed Peak"
                  stroke="#52525B"
                  fill="#52525B"
                  fillOpacity={0.12}
                  isAnimationActive={false}
                />
                <Area
                  type="stepAfter"
                  dataKey="requiredInstances"
                  name="Required"
                  stroke="#A1A1AA"
                  fill="#A1A1AA"
                  fillOpacity={0.18}
                  isAnimationActive={false}
                />
                <Area
                  type="stepAfter"
                  dataKey="availableInstances"
                  name="Available (Elastic)"
                  stroke={primaryBar}
                  fill={primaryBar}
                  fillOpacity={0.22}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Architectural Trade-offs & Next Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <GlassCard>
          <div className="text-sm font-medium text-[var(--text-primary)]">
            Architectural Trade-Offs
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1.5">
            {recommendation.serviceModel.reason}{" "}
            {recommendation.deploymentModel.reason}
          </p>
          <ul className="mt-3 space-y-1 text-xs text-[var(--text-muted)]">
            {recommendation.serviceModel.limitations.map((lim) => (
              <li key={lim}>• {lim}</li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Recommended Next Actions
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-[68ch]">
              {elasticity.slaBreachHours24h > 0
                ? `${elasticity.slaBreachHours24h} SLA breach hour(s) detected under reactive +1/hr scaling. Inspect the Simulator or consider Reserved base capacity.`
                : "Zero physical SLA breaches under reactive scaling. Save this scenario to compare against alternative templates."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/simulator" className="glass-btn glass-btn--sm">
              Inspect Simulator
            </Link>
            <Link href="/scenarios" className="glass-btn glass-btn--sm">
              Saved Scenarios
            </Link>
            <Link
              href="/compare"
              className="glass-btn glass-btn--primary glass-btn--sm"
            >
              Compare
            </Link>
          </div>
        </GlassCard>
      </div>

      {/* Accessible Chart Table Alternative */}
      <details className="glass-card text-xs">
        <summary className="cursor-pointer font-medium text-[var(--text-primary)]">
          Accessible Cost Summary Table (All 5 Options)
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="py-2 pr-4">Option</th>
                <th className="py-2 pr-4 text-right">Compute</th>
                <th className="py-2 pr-4 text-right">Storage</th>
                <th className="py-2 pr-4 text-right">Egress</th>
                <th className="py-2 text-right">Total / mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
              {costComparison.options.map((o) => (
                <tr key={o.id}>
                  <td className="py-2 pr-4">{o.label}</td>
                  <td className="py-2 pr-4 text-right">₹{o.computeInr.toLocaleString("en-IN")}</td>
                  <td className="py-2 pr-4 text-right">₹{o.storageInr.toLocaleString("en-IN")}</td>
                  <td className="py-2 pr-4 text-right">₹{o.transferInr.toLocaleString("en-IN")}</td>
                  <td className="py-2 text-right font-medium">₹{o.totalMonthlyInr.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <SaveScenarioModal
        workload={workload}
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
      />
    </AppShell>
  );
}
