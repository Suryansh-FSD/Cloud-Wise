"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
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
import { AppShell } from "@/components/AppShell";
import { SaveScenarioModal } from "@/components/SaveScenarioModal";
import {
  AnimatedMetric,
  GlassButton,
  GlassCard,
  LiquidGlassSkeleton,
} from "@/components/ui/Glass";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { useTheme } from "@/context/ThemeContext";
import { useWorkload } from "@/context/WorkloadContext";
import { downloadScenarioPdf } from "@/lib/pdf-report";

const DashboardCostBarChart = dynamic(
  () =>
    import("@/components/charts/DashboardCharts").then(
      (m) => m.DashboardCostBarChart,
    ),
  {
    ssr: false,
    loading: () => <LiquidGlassSkeleton className="h-full w-full" />,
  },
);

const DashboardElasticAreaChart = dynamic(
  () =>
    import("@/components/charts/DashboardCharts").then(
      (m) => m.DashboardElasticAreaChart,
    ),
  {
    ssr: false,
    loading: () => <LiquidGlassSkeleton className="h-full w-full" />,
  },
);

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
      <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 stagger-grid">
        <GlassCard interactive className="flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between type-kpi-label">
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
              className="mt-2 font-medium text-[var(--text-primary)] tracking-[-0.02em] leading-[1.2]"
              style={{ fontSize: "var(--type-section)" }}
            >
              {recommendation.serviceModel.recommendedModel} •{" "}
              {recommendation.deploymentModel.recommendedModel}
            </div>
          </div>
          <Link
            href="/recommendation"
            className="inline-flex items-center gap-1 type-kpi-meta hover:text-[var(--text-primary)]"
          >
            View reasoning <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between type-kpi-label">
              <span>Cheapest Monthly Option</span>
              <IndianRupee className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div className="mt-2 type-kpi-value">
              ₹<AnimatedMetric value={costComparison.cheapestMonthlyInr} />
            </div>
          </div>
          <div className="type-kpi-meta truncate" title={`${costComparison.cheapestOptionLabel} (saves ${costComparison.maxSavingsPct}%)`}>
            {costComparison.cheapestOptionLabel} (saves{" "}
            {costComparison.maxSavingsPct}%)
          </div>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between type-kpi-label">
              <span className="inline-flex items-center">
                Elastic Scaling Savings
                <InfoTooltip
                  label="Elasticity"
                  explanation="Elasticity automatically adds servers during busy hours and removes them during quiet hours so you only pay for what you use."
                />
              </span>
              <Activity className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div className="mt-2 type-kpi-value">
              ₹<AnimatedMetric value={elasticity.monthlySavingsInr} />
              <span className="text-sm font-normal text-[var(--text-muted)]">
                /mo
              </span>
            </div>
          </div>
          <div className="type-kpi-meta">
            {elasticity.savingsPct}% saved vs {elasticity.fixedPeakInstances}{" "}
            fixed peak
          </div>
        </GlassCard>

        <GlassCard interactive className="flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between type-kpi-label">
              <span className="inline-flex items-center">
                SLA Breach Hours (24h)
                <InfoTooltip
                  label="SLA Breaches"
                  explanation="Hours when incoming user demand exceeds the maximum capacity of your currently running servers while new servers are still starting up."
                />
              </span>
              <AlertTriangle className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
            </div>
            <div className="mt-2 type-kpi-value">
              {elasticity.slaBreachHours24h} hrs
            </div>
          </div>
          <div className="type-kpi-meta">
            {breakEven.breakEvenMonth
              ? `On-prem break-even: Month ${breakEven.breakEvenMonth}`
              : "On-prem: >48 months break-even"}
          </div>
        </GlassCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <GlassCard panel>
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="type-card-title">
                Monthly Cost Comparison (INR)
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Compute, storage (₹2/GB), and egress (₹5/GB)
              </p>
            </div>
            <Link
              href="/cost-comparison"
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
            >
              Details →
            </Link>
          </div>
          <div className="h-72">
            <DashboardCostBarChart
              options={costComparison.options}
              primaryBar={primaryBar}
              secondaryBar={secondaryBar}
              gridStroke={gridStroke}
              axisFill={axisFill}
            />
          </div>
        </GlassCard>

        <GlassCard panel>
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="type-card-title">
                24-Hour Elastic Scaling
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Required vs Available instances (1-hour scale-up delay)
              </p>
            </div>
            <Link
              href="/simulator"
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
            >
              Simulate →
            </Link>
          </div>
          <div className="h-72">
            <DashboardElasticAreaChart
              hourly={elasticity.hourly}
              primaryBar={primaryBar}
              gridStroke={gridStroke}
              axisFill={axisFill}
            />
          </div>
        </GlassCard>
      </div>

      {/* Architectural Trade-offs & Next Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <GlassCard className="space-y-3">
          <h2 className="type-card-title">
            Architectural Trade-Offs
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-[1.55]">
            {recommendation.serviceModel.reason}{" "}
            {recommendation.deploymentModel.reason}
          </p>
          <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
            {recommendation.serviceModel.limitations.map((lim) => (
              <li key={lim}>• {lim}</li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="type-card-title">
              Recommended Next Actions
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-[1.55] max-w-[68ch]">
              {elasticity.slaBreachHours24h > 0
                ? `${elasticity.slaBreachHours24h} SLA breach hour(s) detected under reactive +1/hr scaling. Inspect the Simulator or consider Reserved base capacity.`
                : "Zero physical SLA breaches under reactive scaling. Save this scenario to compare against alternative templates."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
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
      <details className="glass-card text-sm">
        <summary className="cursor-pointer font-medium text-[var(--text-primary)]">
          Accessible Cost Summary Table (All 5 Options)
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="py-2.5 pr-4 font-medium">Option</th>
                <th className="py-2.5 pr-4 text-right font-medium">Compute</th>
                <th className="py-2.5 pr-4 text-right font-medium">Storage</th>
                <th className="py-2.5 pr-4 text-right font-medium">Egress</th>
                <th className="py-2.5 text-right font-medium">Total / mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
              {costComparison.options.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 pr-4">{o.label}</td>
                  <td className="py-2.5 pr-4 text-right">₹{o.computeInr.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-4 text-right">₹{o.storageInr.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-4 text-right">₹{o.transferInr.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 text-right font-medium">₹{o.totalMonthlyInr.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      </div>

      <SaveScenarioModal
        workload={workload}
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
      />
    </AppShell>
  );
}
