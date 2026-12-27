"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Sharing } from "@/components/Sharing";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Database,
  ExternalLink,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SaveScenarioModal } from "@/components/SaveScenarioModal";
import { GlassButton, GlassCard, GlassInput, GlassLoader } from "@/components/ui/Glass";
import { useWorkload } from "@/context/WorkloadContext";
import type { SavedScenarioDTO } from "@/lib/types";

export default function ScenariosPage() {
  const router = useRouter();
  const { workload, setWorkload } = useWorkload();
  const [scenarios, setScenarios] = useState<SavedScenarioDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "cheapest" | "savings">("newest");

  const visibleScenarios = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? scenarios.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.workloadType.toLowerCase().includes(q) ||
            s.workloadName.toLowerCase().includes(q),
        )
      : scenarios;
    return [...filtered].sort((a, b) => {
      if (sortBy === "cheapest") {
        return a.costBreakdown.cheapestMonthlyInr - b.costBreakdown.cheapestMonthlyInr;
      }
      if (sortBy === "savings") {
        return b.elasticityResults.monthlySavingsInr - a.elasticityResults.monthlySavingsInr;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [scenarios, search, sortBy]);
  const fetchScenarios = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/scenarios");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not load saved scenarios.");
        setScenarios([]);
      } else {
        setScenarios(data.scenarios || []);
      }
    } catch {
      setError("Network error while fetching saved scenarios.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/scenarios")
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || "Could not load saved scenarios.");
          setScenarios([]);
        } else {
          setScenarios(data.scenarios || []);
        }
      })
      .catch(() => {
        if (active) setError("Network error while fetching saved scenarios.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this scenario and revoke its link?")) return;
    try {
      const res = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
      if (!res.ok) throw Error();
      if (res.ok) {
        setScenarios((prev) => prev.filter((s) => s.id !== id));
      }
    } catch {
      setError("Could not delete scenario.");
    }
  }

  function handleLoadIntoWorkspace(s: SavedScenarioDTO) {
    setWorkload({
      workloadName: s.workloadName,
      users: s.users,
      workloadType: s.workloadType,
      trafficCurve: s.trafficCurve,
      storageGb: s.storageGb,
      dataOutGb: s.dataOutGb,
      osControlRequired: s.osControlRequired,
      campusDataRequired: s.campusDataRequired,
    });
    router.push("/dashboard");
  }

  return (
    <AppShell
      title="Saved Scenarios"
      subtitle="Persistent workload scenarios stored in Supabase PostgreSQL with shareable URLs."
      actions={
        <GlassButton
          variant="primary"
          size="sm"
          onClick={() => setSaveOpen(true)}
        >
          <Plus className="w-3.5 h-3.5" />
          Save Active Workload
        </GlassButton>
      }
    >
      {loading ? (
        <GlassCard panel>
          <GlassLoader label="Loading scenarios from Supabase PostgreSQL..." />
        </GlassCard>
      ) : error ? (
        <GlassCard panel className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[var(--text-primary)]" />
          <div className="space-y-1 text-sm">
            <div className="font-medium text-[var(--text-primary)]">
              Scenario library
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{error}</p>
            <p className="text-xs text-[var(--text-muted)] pt-1">
              <Link href="/account" className="underline">
                Open account
              </Link>{" "}
              · Estimates are available without signing in.
            </p>
          </div>
        </GlassCard>
      ) : scenarios.length === 0 ? (
        <GlassCard panel className="p-12 text-center space-y-3">
          <Database className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <h3 className="text-base font-medium text-[var(--text-primary)]">
            No saved scenarios yet
          </h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
            Configure a workload and save it to Supabase PostgreSQL to generate
            a shareable <code>/scenario/[id]</code> URL and compare scenarios
            side-by-side.
          </p>
          <div className="pt-2">
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => setSaveOpen(true)}
            >
              <Plus className="w-3.5 h-3.5" />
              Save Current Workload
            </GlassButton>
          </div>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <GlassInput
                type="search"
                aria-label="Search saved scenarios"
                placeholder="Search by scenario name or workload type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              aria-label="Sort scenarios"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "cheapest" | "savings")
              }
              className="glass-select sm:w-52"
            >
              <option value="newest">Sort: Newest</option>
              <option value="cheapest">Sort: Lowest Monthly Cost</option>
              <option value="savings">Sort: Highest Elastic Savings</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-grid">
            {visibleScenarios.map((s) => (
            <GlassCard
              key={s.id}
              interactive
              className="flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/scenario/${s.id}`}
                      className="text-base font-medium text-[var(--text-primary)] hover:underline"
                    >
                      {s.name}
                    </Link>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">
                      {s.workloadType} • {s.users.toLocaleString("en-IN")} users
                      • {s.storageGb} GB • {s.dataOutGb} GB egress
                    </div>
                  </div>
                  <span className="mono-badge shrink-0">
                    {s.recommendation.serviceModel.recommendedModel} /{" "}
                    {s.recommendation.deploymentModel.recommendedModel}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
                  <div className="p-2.5 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-[var(--text-muted)]">Cheapest/mo</div>
                    <div className="tabular-nums font-medium text-[var(--text-primary)] mt-0.5">
                      ₹
                      {s.costBreakdown.cheapestMonthlyInr.toLocaleString(
                        "en-IN",
                      )}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-[var(--text-muted)]">Elastic Save</div>
                    <div className="tabular-nums font-medium text-[var(--text-primary)] mt-0.5">
                      ₹
                      {s.elasticityResults.monthlySavingsInr.toLocaleString(
                        "en-IN",
                      )}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-[var(--text-muted)]">SLA Breach</div>
                    <div className="tabular-nums font-medium text-[var(--text-primary)] mt-0.5">
                      {s.elasticityResults.slaBreachHours24h} hrs
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
                <div className="flex gap-2">
                  <Link
                    href={`/scenario/${s.id}`}
                    className="glass-btn glass-btn--sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Details
                  </Link>
                  <GlassButton
                    size="sm"
                    variant="primary"
                    onClick={() => handleLoadIntoWorkspace(s)}
                  >
                    <Play className="w-3.5 h-3.5" />
                    Load
                  </GlassButton>
                </div>

                <div className="flex gap-2">
                  <Sharing scenario={s} />
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    className="glass-icon-btn !w-8 !h-8"
                    aria-label="Delete scenario"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
          </div>
        </div>
      )}

      <SaveScenarioModal
        workload={workload}
        open={saveOpen}
        onClose={() => {
          setSaveOpen(false);
          fetchScenarios();
        }}
      />
    </AppShell>
  );
}
