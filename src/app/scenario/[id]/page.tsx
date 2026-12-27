"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Download, Edit3, Play, Trash2 } from "lucide-react";
import { Sharing } from "@/components/Sharing";
import { AppShell } from "@/components/AppShell";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassLoader,
} from "@/components/ui/Glass";
import { useWorkload } from "@/context/WorkloadContext";
import { evaluateWorkload } from "@/lib/estimate";
import { downloadScenarioPdf } from "@/lib/pdf-report";
import type { SavedScenarioDTO } from "@/lib/types";

export default function ScenarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { setWorkload } = useWorkload();

  const [scenario, setScenario] = useState<SavedScenarioDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/scenarios/${id}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Scenario not found.");
        } else {
          setScenario(data.scenario);
          setNewName(data.scenario.name);
        }
      } catch {
        setError("Failed to fetch scenario.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleRename(e: React.FormEvent) {
    e.preventDefault();
    if (!scenario) return;
    const res = await fetch(`/api/scenarios/${scenario.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    if (res.ok) {
      const data = await res.json();
      setScenario(data.scenario);
      setEditingName(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this scenario and revoke its link?")) return;
    if (!scenario) return;
    const res = await fetch(`/api/scenarios/${scenario.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/scenarios");
    }
  }

  function handleLoadIntoEditor() {
    if (!scenario) return;
    setWorkload({
      workloadName: scenario.workloadName,
      users: scenario.users,
      workloadType: scenario.workloadType,
      trafficCurve: scenario.trafficCurve,
      storageGb: scenario.storageGb,
      dataOutGb: scenario.dataOutGb,
      osControlRequired: scenario.osControlRequired,
      campusDataRequired: scenario.campusDataRequired,
    });
    router.push("/workload");
  }

  if (loading) {
    return (
      <AppShell title="Scenario Details">
        <GlassCard panel>
          <GlassLoader label="Loading scenario..." />
        </GlassCard>
      </AppShell>
    );
  }

  if (error || !scenario) {
    return (
      <AppShell title="Scenario Not Found">
        <GlassCard panel className="flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5" />
          <span>{error || "Scenario could not be loaded."}</span>
        </GlassCard>
      </AppShell>
    );
  }

  const fullEstimate = evaluateWorkload({
    workloadName: scenario.workloadName,
    users: scenario.users,
    workloadType: scenario.workloadType,
    trafficCurve: scenario.trafficCurve,
    storageGb: scenario.storageGb,
    dataOutGb: scenario.dataOutGb,
    osControlRequired: scenario.osControlRequired,
    campusDataRequired: scenario.campusDataRequired,
  });

  return (
    <AppShell
      title={scenario.name}
      subtitle={`${scenario.workloadType} • ${scenario.users.toLocaleString("en-IN")} users • Saved ${new Date(scenario.createdAt).toLocaleString()}`}
      actions={
        <>
          <GlassButton
            size="sm"
            onClick={() => downloadScenarioPdf(fullEstimate, scenario.name)}
          >
            <Download className="w-3.5 h-3.5" />
            PDF
          </GlassButton>
          <GlassButton
            variant="primary"
            size="sm"
            onClick={handleLoadIntoEditor}
          >
            <Play className="w-3.5 h-3.5" />
            Load
          </GlassButton>
        </>
      }
    >
      <div className="space-y-8">
      {scenario.editable ? (
        <GlassCard className="flex flex-wrap items-center justify-between gap-3">
          <Sharing scenario={scenario} />{" "}
          {editingName ? (
            <form
              onSubmit={handleRename}
              className="flex gap-2 flex-1 max-w-md items-center"
            >
              <GlassInput
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <GlassButton type="submit" variant="primary" size="sm">
                Save
              </GlassButton>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Rename Scenario
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Scenario
          </button>
        </GlassCard>
      ) : (
        <p className="text-sm text-[var(--text-secondary)]">Shared scenario · Read only</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger-grid">
        <GlassCard className="space-y-2">
          <div className="type-kpi-label">
            Recommendation
          </div>
          <div className="type-card-title">
            {scenario.recommendation.serviceModel.recommendedModel} •{" "}
            {scenario.recommendation.deploymentModel.recommendedModel}
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-[1.55]">
            {scenario.recommendation.serviceModel.reason}
          </p>
        </GlassCard>

        <GlassCard className="space-y-2">
          <div className="type-kpi-label">
            Cheapest Monthly Option
          </div>
          <div className="type-kpi-value">
            ₹{scenario.costBreakdown.cheapestMonthlyInr.toLocaleString("en-IN")}
          </div>
          <div className="type-kpi-meta">
            {scenario.costBreakdown.cheapestOptionLabel}
          </div>
        </GlassCard>

        <GlassCard className="space-y-2">
          <div className="type-kpi-label">
            Elastic Scaling
          </div>
          <div className="type-kpi-value">
            ₹
            {scenario.elasticityResults.monthlySavingsInr.toLocaleString(
              "en-IN",
            )}
            <span className="text-sm font-normal text-[var(--text-muted)]">
              /mo saved
            </span>
          </div>
          <div className="type-kpi-meta">
            SLA Breach Hours: {scenario.elasticityResults.slaBreachHours24h} hrs
          </div>
        </GlassCard>
      </div>

      <GlassCard panel className="!p-0 overflow-hidden">
        <div className="p-6 border-b border-[var(--border-hairline)] type-card-title">
          Stored Monthly Cost Breakdown
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.05em] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-4 py-3 font-medium">Option</th>
                <th className="px-4 py-3 text-right font-medium">Compute</th>
                <th className="px-4 py-3 text-right font-medium">Storage</th>
                <th className="px-4 py-3 text-right font-medium">Transfer</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
              {scenario.costBreakdown.options.map((opt) => (
                <tr key={opt.id}>
                  <td className="px-4 py-3 text-[var(--text-primary)]">
                    {opt.label}
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--text-secondary)]">
                    ₹{opt.computeInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--text-secondary)]">
                    ₹{opt.storageInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--text-secondary)]">
                    ₹{opt.transferInr.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-[var(--text-primary)]">
                    ₹{opt.totalMonthlyInr.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
      </div>
    </AppShell>
  );
}
