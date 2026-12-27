"use client";

import React from "react";
import { Award, Calculator, Download, Layers, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { useTheme } from "@/context/ThemeContext";
import { useWorkload } from "@/context/WorkloadContext";
import { downloadScenarioPdf } from "@/lib/pdf-report";

export default function CostComparisonPage() {
  const { workload, estimate } = useWorkload();
  const { theme } = useTheme();
  const { costComparison, breakEven, mixedPlan } = estimate;

  const primaryStroke = theme === "dark" ? "#FAFAFA" : "#09090B";
  const secondaryStroke = theme === "dark" ? "#A1A1AA" : "#52525B";
  const tertiaryStroke = theme === "dark" ? "#52525B" : "#A1A1AA";
  const gridStroke =
    theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(9,9,11,0.08)";

  return (
    <AppShell
      title="Monthly Cost Comparison"
      subtitle={`30-day / 720-hour simulation for ${workload.workloadName} • ${workload.storageGb} GB storage • ${workload.dataOutGb} GB egress`}
      actions={
        <GlassButton size="sm" onClick={() => downloadScenarioPdf(estimate)}>
          <Download className="w-3.5 h-3.5" />
          PDF Report
        </GlassButton>
      }
    >
      <div className="space-y-8">
      {/* Cheapest Banner */}
      <GlassCard
        panel
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-[12px] border border-[var(--border-glass)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
            <Award className="w-5 h-5" strokeWidth={1.85} />
          </div>
          <div>
            <div className="type-eyebrow">
              Most Economical Option
            </div>
            <div className="type-card-title tabular-nums mt-1">
              {costComparison.cheapestOptionLabel} — ₹
              {costComparison.cheapestMonthlyInr.toLocaleString("en-IN")}/month
            </div>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Saves ₹{costComparison.maxSavingsInr.toLocaleString("en-IN")}/mo (
              {costComparison.maxSavingsPct}%) compared to the highest-cost
              option.
            </p>
          </div>
        </div>
        <div className="mono-badge tabular-nums">
          IaaS Fit: {costComparison.selectedIaasVm.label} ×{" "}
          {costComparison.selectedIaasVm.peakInstances}
        </div>
      </GlassCard>

      {/* 5-Way Table */}
      <GlassCard panel className="!p-0 overflow-hidden">
        <div className="p-6 border-b border-[var(--border-hairline)]">
          <h2 className="type-card-title">
            All 5 Deployment Options (Compute + Storage + Egress)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-5 py-3.5 font-medium">Option</th>
                <th className="px-5 py-3.5 font-medium">Capacity / Units</th>
                <th className="px-5 py-3.5 text-right font-medium">Compute</th>
                <th className="px-5 py-3.5 text-right font-medium">
                  Storage (₹2/GB)
                </th>
                <th className="px-5 py-3.5 text-right font-medium">
                  Egress (₹5/GB)
                </th>
                <th className="px-5 py-3.5 text-right font-medium">
                  Total / Month
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {costComparison.options.map((opt) => (
                <tr
                  key={opt.id}
                  className={
                    opt.isCheapest
                      ? "bg-[var(--bg-active)]"
                      : "hover:bg-[var(--bg-hover)]"
                  }
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-[var(--text-primary)] flex items-center gap-2">
                      {opt.label}
                      {opt.isCheapest && (
                        <span className="mono-badge mono-badge--solid">
                          Cheapest
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {opt.notes}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-[var(--text-secondary)] tabular-nums">
                    {opt.unitLabel}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums text-[var(--text-primary)]">
                    ₹{opt.computeInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums text-[var(--text-secondary)]">
                    ₹{opt.storageInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums text-[var(--text-secondary)]">
                    ₹{opt.transferInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums font-medium text-[var(--text-primary)]">
                    ₹{opt.totalMonthlyInr.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <GlassCard panel>
          <h2 className="type-card-title mb-1">
            Cost Breakdown by Component
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-5">
            Stacked Compute, Storage, and Data Transfer Out charges
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costComparison.options}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#71717A", fontSize: 11 }}
                  tickFormatter={(v: string) => v.split(" ")[0]}
                />
                <YAxis tick={{ fill: "#71717A", fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: "var(--bg-hover)" }}
                  contentStyle={{
                    backgroundColor: "var(--surface-dialog)",
                    borderColor: "var(--border-panel)",
                    borderRadius: "12px",
                    color: "var(--text-primary)",
                  }}
                  labelStyle={{ color: "var(--text-primary)", fontWeight: 500, marginBottom: 4 }}
                  itemStyle={{ color: "var(--text-secondary)" }}
                />
                <Legend />
                <Bar
                  dataKey="computeInr"
                  name="Compute"
                  stackId="a"
                  fill={primaryStroke}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="storageInr"
                  name="Storage"
                  stackId="a"
                  fill={secondaryStroke}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="transferInr"
                  name="Egress"
                  stackId="a"
                  fill={tertiaryStroke}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard panel>
          <div className="flex items-center justify-between gap-3 mb-1">
            <h2 className="type-card-title flex items-center gap-2">
              <TrendingUp className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span>On-Premise vs Cloud Break-Even</span>
              <InfoTooltip
                label="Break-Even Period"
                explanation="The month when the cumulative cost of renting cloud servers catches up to buying and maintaining your own physical server."
              />
            </h2>
            <span className="mono-badge tabular-nums">
              {breakEven.breakEvenMonth
                ? `Month ${breakEven.breakEvenMonth}`
                : "> 48 Months"}
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mb-5">
            {breakEven.summary}
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={breakEven.series}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#71717A", fontSize: 11 }}
                  tickFormatter={(m) => `M${m}`}
                />
                <YAxis tick={{ fill: "#71717A", fontSize: 11 }} />
                <Tooltip
                  cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }}
                  contentStyle={{
                    backgroundColor: "var(--surface-dialog)",
                    borderColor: "var(--border-panel)",
                    borderRadius: "12px",
                    color: "var(--text-primary)",
                  }}
                  labelStyle={{ color: "var(--text-primary)", fontWeight: 500, marginBottom: 4 }}
                  itemStyle={{ color: "var(--text-secondary)" }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="cloudCumulativeInr"
                  name={`Best Cloud (${breakEven.cloudLabel})`}
                  stroke={primaryStroke}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="onPremCumulativeInr"
                  name="On-Premise Cumulative"
                  stroke={secondaryStroke}
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Mixed Plan + Assumptions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <GlassCard panel className="space-y-4">
          <div className="flex items-center gap-2 type-card-title">
            <Layers className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            <span>Mixed Reserved + On-Demand IaaS Plan</span>
            <InfoTooltip
              label="Reserved Instances"
              explanation="Reserved instances lock in steady baseline capacity at a 40% discount, while On-Demand instances handle occasional traffic spikes."
            />
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Cheapest combination of base-load Reserved instances (40% off) plus
            On-Demand peak instances for {mixedPlan.vmLabel}.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="type-kpi-label">
                Optimal Base Reserved
              </div>
              <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                {mixedPlan.optimalReservedInstances} inst.
              </div>
            </div>
            <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <div className="type-kpi-label">
                Peak On-Demand Burst
              </div>
              <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                {mixedPlan.peakOnDemandInstances} inst.
              </div>
            </div>
          </div>
          <div className="p-4 rounded-[14px] border border-[var(--border-glass)] bg-[var(--surface-input)] text-sm text-[var(--text-primary)]">
            Mixed Monthly Compute:{" "}
            <span className="tabular-nums font-medium">
              ₹{mixedPlan.monthlyMixedComputeInr.toLocaleString("en-IN")}
            </span>{" "}
            (saves{" "}
            <span className="tabular-nums font-medium">
              ₹{mixedPlan.savingsVsAllOnDemandInr.toLocaleString("en-IN")}/mo
            </span>{" "}
            vs All On-Demand peak provisioning).
          </div>
        </GlassCard>

        <GlassCard panel className="space-y-4">
          <div className="flex items-center gap-2 type-card-title">
            <Calculator className="w-4 h-4 shrink-0" strokeWidth={1.85} />
            Calculation Assumptions &amp; Formulas
          </div>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {costComparison.calculationExplanations.map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs text-[var(--text-muted)]">
            {costComparison.assumptions.map((a) => (
              <div key={a}>– {a}</div>
            ))}
          </div>
        </GlassCard>
      </div>
      </div>
    </AppShell>
  );
}
