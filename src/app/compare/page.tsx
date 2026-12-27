"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, GitCompare } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GlassCard, GlassLoader } from "@/components/ui/Glass";
import type { SavedScenarioDTO } from "@/lib/types";

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<SavedScenarioDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/scenarios")
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || "Could not load saved scenarios.");
        } else {
          const list: SavedScenarioDTO[] = data.scenarios || [];
          setScenarios(list);
          if (list.length >= 1) setLeftId(list[0].id);
          if (list.length >= 2) setRightId(list[1].id);
        }
      })
      .catch(() => {
        if (active) setError("Network error while loading scenarios.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const left = scenarios.find((s) => s.id === leftId);
  const right = scenarios.find((s) => s.id === rightId);

  const winner =
    left && right
      ? left.costBreakdown.cheapestMonthlyInr <=
        right.costBreakdown.cheapestMonthlyInr
        ? left
        : right
      : null;

  return (
    <AppShell
      title="Compare Scenarios"
      subtitle="Side-by-side comparison of any two saved scenarios from Supabase PostgreSQL."
    >
      {loading ? (
        <GlassCard panel>
          <GlassLoader label="Loading scenarios..." />
        </GlassCard>
      ) : error || scenarios.length < 2 ? (
        <GlassCard panel className="p-8 text-center space-y-3">
          <GitCompare className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <div className="text-base font-medium text-[var(--text-primary)]">
            {error
              ? error
              : "Save at least two scenarios to compare them side-by-side."}
          </div>
          <Link
            href="/scenarios"
            className="glass-btn glass-btn--primary glass-btn--sm"
          >
            Go to Saved Scenarios
          </Link>
        </GlassCard>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Scenario A
              </label>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="glass-select"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </GlassCard>
            <GlassCard>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Scenario B
              </label>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="glass-select"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </GlassCard>
          </div>

          {left && right && winner && (
            <>
              <GlassCard panel className="flex items-start gap-3">
                <Award className="w-5 h-5 text-[var(--text-primary)] shrink-0 mt-0.5" />
                <div className="text-sm text-[var(--text-primary)]">
                  {left.id === right.id ? (
                    "Choose a different second scenario."
                  ) : left.costBreakdown.cheapestMonthlyInr ===
                    right.costBreakdown.cheapestMonthlyInr ? (
                    "Both scenarios have the same lowest monthly cost. Compare capacity and SLA hours below."
                  ) : (
                    <>
                      {winner.name} costs ₹
                      {Math.abs(
                        left.costBreakdown.cheapestMonthlyInr -
                          right.costBreakdown.cheapestMonthlyInr,
                      ).toLocaleString("en-IN")}{" "}
                      less per month when comparing the lowest-priced plan for
                      each workload. Check that each plan meets your control and
                      data requirements.
                    </>
                  )}
                </div>
              </GlassCard>

              <GlassCard panel className="!p-0 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="text-[11px] uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Metric</th>
                      <th className="px-4 py-3 font-medium">{left.name}</th>
                      <th className="px-4 py-3 font-medium">{right.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        Users
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {left.users.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {right.users.toLocaleString("en-IN")}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        Peak / Avg Traffic
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {left.recommendation.peakTrafficRps} /{" "}
                        {left.recommendation.averageTrafficRps} req/s
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {right.recommendation.peakTrafficRps} /{" "}
                        {right.recommendation.averageTrafficRps} req/s
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        Storage / Egress
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {left.storageGb} GB / {left.dataOutGb} GB
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {right.storageGb} GB / {right.dataOutGb} GB
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        Recommended Models
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {left.recommendation.serviceModel.recommendedModel} •{" "}
                        {left.recommendation.deploymentModel.recommendedModel}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {right.recommendation.serviceModel.recommendedModel} •{" "}
                        {right.recommendation.deploymentModel.recommendedModel}
                      </td>
                    </tr>
                    {left.costBreakdown.options.map((opt, idx) => (
                      <tr key={opt.id}>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">
                          {opt.label}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          ₹{opt.totalMonthlyInr.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          ₹
                          {right.costBreakdown.options[
                            idx
                          ]?.totalMonthlyInr.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        Elasticity Savings
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        ₹
                        {left.elasticityResults.monthlySavingsInr.toLocaleString(
                          "en-IN",
                        )}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        ₹
                        {right.elasticityResults.monthlySavingsInr.toLocaleString(
                          "en-IN",
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        SLA Breach Hours (24h)
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {left.elasticityResults.slaBreachHours24h} hrs
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {right.elasticityResults.slaBreachHours24h} hrs
                      </td>
                    </tr>
                  </tbody>
                </table>
              </GlassCard>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
