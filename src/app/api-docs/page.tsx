"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GlassButton, GlassCard } from "@/components/ui/Glass";
import { useWorkload } from "@/context/WorkloadContext";

export default function ApiDocsPage() {
  const { workload } = useWorkload();
  const [healthOut, setHealthOut] = useState<string | null>(null);
  const [estimateOut, setEstimateOut] = useState<string | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [loadingEstimate, setLoadingEstimate] = useState(false);

  async function testHealth() {
    setLoadingHealth(true);
    try {
      const res = await fetch("/health");
      const data = await res.json();
      setHealthOut(JSON.stringify(data, null, 2));
    } finally {
      setLoadingHealth(false);
    }
  }

  async function testEstimate() {
    setLoadingEstimate(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });
      const data = await res.json();
      setEstimateOut(JSON.stringify(data, null, 2));
    } finally {
      setLoadingEstimate(false);
    }
  }

  return (
    <AppShell
      title="REST API Documentation"
      subtitle="Stateless JSON endpoints for workload estimation, scenario persistence, and health checks."
    >
      <div className="space-y-6">
        <GlassCard panel className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="mono-badge mono-badge--solid">GET</span>
              <code className="text-sm text-[var(--text-primary)]">/health</code>
            </div>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={testHealth}
              disabled={loadingHealth}
            >
              <Play className="w-3.5 h-3.5" />
              {loadingHealth ? "Checking..." : "Run Live Check"}
            </GlassButton>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Returns roll number, problem number (2), real Git commit SHA, and
            Supabase PostgreSQL connectivity status.
          </p>
          {healthOut && (
            <pre className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-xs text-[var(--text-primary)] overflow-x-auto">
              {healthOut}
            </pre>
          )}
        </GlassCard>

        <GlassCard panel className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="mono-badge mono-badge--solid">POST</span>
              <code className="text-sm text-[var(--text-primary)]">
                /api/estimate
              </code>
            </div>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={testEstimate}
              disabled={loadingEstimate}
            >
              <Play className="w-3.5 h-3.5" />
              {loadingEstimate ? "Running..." : "Test with Active Workload"}
            </GlassButton>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Validates workload JSON (24 hourly values, bounds) and returns
            recommendations, 5-way monthly cost comparison, 24h elasticity
            simulation, break-even analysis, and mixed reserved/on-demand plan.
          </p>
          {estimateOut && (
            <pre className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--surface-input)] text-xs text-[var(--text-primary)] overflow-x-auto max-h-96">
              {estimateOut}
            </pre>
          )}
        </GlassCard>

        <GlassCard panel className="space-y-3">
          <h2 className="text-base font-medium text-[var(--text-primary)]">
            Scenario Persistence Endpoints (Supabase PostgreSQL)
          </h2>
          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <div>
              <span className="mono-badge mr-2">GET</span> /api/scenarios —
              List your private scenarios
            </div>
            <div>
              <span className="mono-badge mr-2">POST</span> /api/scenarios —
              Save a named scenario
            </div>
            <div>
              <span className="mono-badge mr-2">GET</span> /api/scenarios/[id]
              — Owner ID or read-only share link
            </div>
            <div>
              <span className="mono-badge mr-2">PATCH</span> /api/scenarios/[id]
              — Rename, update workload or set shared to true or false
            </div>
            <div>
              <span className="mono-badge mr-2">DELETE</span>{" "}
              /api/scenarios/[id] — Delete scenario
            </div>
            <div>
              <span className="mono-badge mr-2">POST</span> /api/parse-workload
              — Convert plain English description into workload JSON
            </div>
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}
