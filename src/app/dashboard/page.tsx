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
import { GlassButton, GlassCard } from "@/components/ui/Glass";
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
  const axisFill = "#71717A";

  return (
    <AppShell
      title="CloudWise Dashboard"
      subtitle={`${workload.workloadName} (${workload.workloadType}) • ${workload.users.toLocaleString("en-IN")} users`}
      actions={
        <>
          <Link href="/workload" className="glass-btn glass-btn--sm">
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit Workload</span>
          </Link>
          <GlassButton size="sm" onClick={() => downloadScenarioPdf(estimate)}>
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </GlassButton>
          <GlassButton
            variant="primary"
            size="sm"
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
        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Recommended Stack</span>
            <Compass className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium text-[var(--text-primary)] tracking-[-0.02em]"
            style={{ fontSize: "var(--type-section)" }}
          >
            {recommendation.serviceModel.recommendedModel} •{" "}
            {recommendation.deploymentModel.recommendedModel}
          </div>
          <Link
            href="/recommendation"
            className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            View reasoning <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Cheapest Monthly Option</span>
            <IndianRupee className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            ₹{costComparison.cheapestMonthlyInr.toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            {costComparison.cheapestOptionLabel} (saves{" "}
            {costComparison.maxSavingsPct}%)
          </div>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Elastic Scaling Savings</span>
            <Activity className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            ₹{elasticity.monthlySavingsInr.toLocaleString("en-IN")}
            <span className="text-xs font-normal text-[var(--text-muted)]">
              /mo
            </span>
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            {elasticity.savingsPct}% saved vs {elasticity.fixedPeakInstances}{" "}
            fixed peak
          </div>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>SLA Breach Hours (24h)</span>
            <AlertTriangle className="w-4 h-4 text-[var(--text-primary)]" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)] tracking-[-0.03em]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            {elasticity.slaBreachHours24h} hrs
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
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
                  tick={{ fill: axisFill, fontSize: 11 }}
                  tickFormatter={(v: string) => v.split(" ")[0]}
                />
                <YAxis tick={{ fill: axisFill, fontSize: 11 }} />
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
                <Bar dataKey="totalMonthlyInr" radius={[6, 6, 0, 0]}>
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
                <YAxis tick={{ fill: axisFill, fontSize: 11 }} />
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
                />
                <Area
                  type="stepAfter"
                  dataKey="requiredInstances"
                  name="Required"
                  stroke="#A1A1AA"
                  fill="#A1A1AA"
                  fillOpacity={0.18}
                />
                <Area
                  type="stepAfter"
                  dataKey="availableInstances"
                  name="Available (Elastic)"
                  stroke={primaryBar}
                  fill={primaryBar}
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Decision Summary */}
      <GlassCard className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="text-sm font-medium text-[var(--text-primary)]">
            Decision Summary
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-3xl">
            {recommendation.serviceModel.reason}{" "}
            {recommendation.deploymentModel.reason}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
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

      <SaveScenarioModal
        workload={workload}
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
      />
    </AppShell>
  );
}
