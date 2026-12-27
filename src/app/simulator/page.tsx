"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  IndianRupee,
  RotateCcw,
  TrendingDown,
} from "lucide-react";
import {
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
import { ABES_SYSTEM_PARAMS as params } from "@/config/cloud-config";
import { runElasticitySimulation } from "@/lib/elasticity";

export default function ElasticitySimulatorPage() {
  const { workload } = useWorkload();
  const { theme } = useTheme();
  const [multiplier, setMultiplier] = useState(1);

  const scaledCurve = useMemo(
    () => workload.trafficCurve.map((v) => Math.round(v * multiplier)),
    [workload.trafficCurve, multiplier],
  );

  const [scheduled, setScheduled] = useState(false);
  const reactive = useMemo(
    () => runElasticitySimulation(scaledCurve),
    [scaledCurve],
  );

  const forecast = useMemo(
    () => runElasticitySimulation(scaledCurve, { scheduled: true }),
    [scaledCurve],
  );
  const sim = scheduled ? forecast : reactive;
  const premium =
    forecast.elasticProvisioningMonthlyCostInr -
    reactive.elasticProvisioningMonthlyCostInr;
  const primaryStroke = theme === "dark" ? "#FAFAFA" : "#09090B";
  const gridStroke =
    theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(9,9,11,0.08)";

  return (
    <AppShell
      title="24-Hour Elasticity Simulator"
      subtitle="PaaS (150 req/s/instance @ 70% target = 105 req/s effective) • 1-hour scale-up delay • 30-day projection"
      actions={
        <GlassButton
          size="sm"
          onClick={() => {
            setMultiplier(1);
            setScheduled(false);
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </GlassButton>
      }
    >
      {/* Traffic Multiplier */}
      <GlassCard panel className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Interactive Traffic Surge Multiplier
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Stress-test how the 1-hour scale-up delay behaves under higher or
              lower load
            </div>
          </div>
          <span className="mono-badge tabular-nums">
            {multiplier.toFixed(2)}× • Peak: {sim.peakTrafficRps} req/s
          </span>
        </div>
        <input
          type="range"
          min={0.25}
          max={3}
          step={0.25}
          aria-label="Traffic surge multiplier"
          value={multiplier}
          onChange={(e) => setMultiplier(Number(e.target.value))}
          className="w-full accent-[var(--text-primary)]"
        />
        <div className="flex justify-between text-[11px] tabular-nums text-[var(--text-muted)] mt-1">
          <span>0.25×</span>
          <span>1.00× (Baseline)</span>
          <span>2.00×</span>
          <span>3.00×</span>
        </div>
      </GlassCard>

      <GlassCard panel className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-medium inline-flex items-center">
            Reactive (+1 instance/hr) vs Theoretical Benchmark (Ideal Forecast)
            <InfoTooltip
              label="Target Utilization (70%)"
              explanation="CloudWise scales up whenever traffic exceeds 70% of an instance's raw capacity (105 req/s of 150 req/s) to leave 30% safety headroom."
            />
          </h2>
          <div className="flex gap-2">
            {[false, true].map((flag) => (
              <GlassButton
                key={String(flag)}
                size="sm"
                variant={flag === scheduled ? "primary" : "glass"}
                aria-pressed={flag === scheduled}
                onClick={() => setScheduled(flag)}
              >
                {flag ? "Pre-scale (Theoretical)" : "Reactive"}
              </GlassButton>
            ))}
          </div>
        </div>
        <p className="mt-3 text-sm">
          With a perfect forecast, requesting capacity{" "}
          {params.SCALE_UP_DELAY_HOURS} h early costs ₹
          {premium.toLocaleString("en-IN")} extra per month and avoids{" "}
          {reactive.slaBreachHours24h} breach hours per day.
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          The day repeats across midnight. We bill available instances and scale
          down immediately. The {params.TARGET_UTILISATION * 100}% target leaves
          headroom. Only demand above physical capacity counts as a breach.
        </p>
      </GlassCard>
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 stagger-grid">
        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Monthly Savings</span>
            <IndianRupee className="w-4 h-4" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            ₹{sim.monthlySavingsInr.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {sim.savingsPct}% below fixed peak (₹
            {sim.fixedProvisioningMonthlyCostInr.toLocaleString("en-IN")})
          </div>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Elastic Monthly Compute</span>
            <Activity className="w-4 h-4" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            ₹{sim.elasticProvisioningMonthlyCostInr.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {sim.totalElasticInstanceHours24h} vs{" "}
            {sim.totalFixedInstanceHours24h} inst-hrs/day
          </div>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center">
              Fixed Over-Provision Waste
              <InfoTooltip
                label="Over-Provisioning"
                explanation="Paying for idle server capacity during quiet hours when you keep enough servers running all day to survive peak traffic."
              />
            </span>
            <TrendingDown className="w-4 h-4" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            {sim.fixedOverProvisioningWastePct}%
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            Fixed peak: {sim.fixedPeakInstances} instances all day
          </div>
        </GlassCard>

        <GlassCard interactive>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center">
              SLA Breach Hours (24h)
              <InfoTooltip
                label="SLA Breaches"
                explanation="Hours where demand exceeds physical server capacity (150 req/s × running instances) because new servers take 1 hour to start."
              />
            </span>
            <AlertTriangle className="w-4 h-4" strokeWidth={1.85} />
          </div>
          <div
            className="mt-2 font-medium tabular-nums text-[var(--text-primary)]"
            style={{ fontSize: "var(--type-balance)" }}
          >
            {sim.slaBreachHours24h} hrs
          </div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">
            {Math.round(sim.totalUnservedTrafficRps24h * 3600).toLocaleString(
              "en-IN",
            )}{" "}
            requests missed per day
          </div>
        </GlassCard>
      </div>

      {/* Chart */}
      <GlassCard panel className="mb-6">
        <h2 className="text-base font-medium text-[var(--text-primary)] mb-1">
          Required vs Elastic Available vs Fixed Peak Instances
        </h2>
        <p className="text-xs text-[var(--text-secondary)] mb-4">
          {scheduled
            ? "Scheduled capacity tracks predicted demand."
            : "Reactive scaling requests capacity when demand arrives."}{" "}
          {sim.hourly.filter((h) => h.targetMiss).length} hours above target.
        </p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sim.hourly}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="hourLabel"
                tick={{ fill: "#71717A", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface-dialog)",
                  borderColor: "var(--border-panel)",
                  borderRadius: "12px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="fixedPeakInstances"
                name="Fixed Peak Provisioning"
                stroke="#52525B"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="stepAfter"
                dataKey="requiredInstances"
                name="Required Instances"
                stroke="#A1A1AA"
                strokeWidth={2.2}
              />
              <Line
                type="stepAfter"
                dataKey="availableInstances"
                name={scheduled ? "Pre-scaled" : "Reactive capacity"}
                stroke={primaryStroke}
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Hour-by-Hour Breakdown Table */}
      <GlassCard panel className="!p-0 overflow-hidden">
        <div className="p-5 border-b border-[var(--border-hairline)]">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            Hour-by-Hour Simulation Breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-4 py-3 font-medium">Hour</th>
                <th className="px-4 py-3 text-right font-medium">
                  Traffic (req/s)
                </th>
                <th className="px-4 py-3 text-right font-medium">Required</th>
                <th className="px-4 py-3 text-right font-medium">Available</th>
                <th className="px-4 py-3 text-right font-medium">
                  Raw capacity
                </th>
                <th className="px-4 py-3 text-right font-medium">Unserved</th>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 text-right font-medium">
                  Elastic / Fixed
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
              {sim.hourly.map((h) => (
                <tr
                  key={h.hour}
                  className={
                    h.slaBreach
                      ? "bg-[var(--bg-active)]"
                      : "hover:bg-[var(--bg-hover)]"
                  }
                >
                  <td className="px-4 py-2.5 text-[var(--text-primary)]">
                    {h.hourLabel}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-primary)]">
                    {h.trafficRps}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-secondary)]">
                    {h.requiredInstances}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-primary)]">
                    {h.availableInstances}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-secondary)]">
                    {h.servedCapacityRps}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-primary)]">
                    {h.unservedTrafficRps}
                  </td>
                  <td className="px-4 py-2.5">
                    {h.slaBreach ? (
                      <span className="mono-badge mono-badge--solid">
                        SLA Breach ({h.scalingEvent})
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        {h.targetMiss ? "Above target" : h.scalingEvent}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[var(--text-secondary)]">
                    ₹{h.hourlyElasticCostInr} / ₹{h.hourlyFixedCostInr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </AppShell>
  );
}
