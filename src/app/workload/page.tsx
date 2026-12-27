"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, Save, Sparkles } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { SaveScenarioModal } from "@/components/SaveScenarioModal";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSwitch,
} from "@/components/ui/Glass";
import {
  INPUT_LIMITS,
  WORKLOAD_TEMPLATES,
  WORKLOAD_TYPES,
  type WorkloadType,
} from "@/config/cloud-config";
import { useTheme } from "@/context/ThemeContext";
import { useWorkload } from "@/context/WorkloadContext";
import type { WorkloadInput } from "@/lib/types";
import type { WorkloadProposalResult } from "@/lib/ai/fallback";
import { validateWorkloadInput } from "@/lib/validation";

export default function WorkloadConfiguratorPage() {
  const router = useRouter();
  const { workload, setWorkload } = useWorkload();
  const { theme } = useTheme();
  const [draft, setDraft] = useState<WorkloadInput>(workload);
  const [errors, setErrors] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  const [plainEnglish, setPlainEnglish] = useState("");
  const [parsingAi, setParsingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiProposal, setAiProposal] = useState<WorkloadProposalResult | null>(null);

  function applyTemplate(type: WorkloadType) {
    const tpl = WORKLOAD_TEMPLATES[type];
    setDraft({
      workloadName: `${type} Workload`,
      users: tpl.defaultUsers,
      workloadType: type,
      trafficCurve: [...tpl.trafficCurve],
      storageGb: tpl.defaultStorageGb,
      dataOutGb: tpl.defaultDataOutGb,
      osControlRequired: tpl.defaultOsControlRequired,
      campusDataRequired: tpl.defaultCampusDataRequired,
    });
    setErrors([]);
  }

  function updateHourTraffic(hour: number, value: string) {
    const num = value === "" ? 0 : Number(value);
    const nextCurve = [...draft.trafficCurve];
    nextCurve[hour] = Number.isNaN(num) ? 0 : num;
    setDraft({ ...draft, trafficCurve: nextCurve });
  }

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    const res = validateWorkloadInput(draft);
    if (!res.success) {
      setErrors(res.errors);
      setSavedNotice(false);
      return;
    }
    setErrors([]);
    setWorkload(res.data);
    setSavedNotice(true);
  }

  async function handlePlainEnglishParse() {
    if (plainEnglish.trim().length < 8) {
      setAiError("Enter at least 8 characters describing your workload.");
      return;
    }
    setParsingAi(true);
    setAiError(null);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: plainEnglish }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "Could not parse workload description.");
      } else if (data.proposal) {
        setAiProposal(data as WorkloadProposalResult);
        setErrors([]);
      }
    } catch {
      setAiError("Network error while parsing description.");
    } finally {
      setParsingAi(false);
    }
  }

  const previewData = draft.trafficCurve.map((rps, hour) => ({
    hourLabel: `${String(hour).padStart(2, "0")}:00`,
    rps,
  }));

  const peakRps = Math.max(...draft.trafficCurve, 0);
  const avgRps = Math.round(
    draft.trafficCurve.reduce((a, b) => a + b, 0) / 24
  );

  const strokeColor = theme === "dark" ? "#FAFAFA" : "#09090B";
  const gridStroke =
    theme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(9,9,11,0.08)";

  return (
    <AppShell
      title="Workload Configurator"
      subtitle="Select an ABES template or customize every parameter and hourly traffic value."
      actions={
        <GlassButton
          variant="primary"
          size="sm"
          onClick={() => {
            const res = validateWorkloadInput(draft);
            if (!res.success) {
              setErrors(res.errors);
              return;
            }
            setWorkload(res.data);
            setSaveModalOpen(true);
          }}
        >
          <Save className="w-3.5 h-3.5" />
          Save to Supabase
        </GlassButton>
      }
    >
      {/* Plain English Parser */}
      <GlassCard className="mb-6">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          <span>Plain English Workload Assistant (Optional)</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <GlassInput
              type="text"
              aria-label="Describe workload in plain English"
              value={plainEnglish}
              onChange={(e) => setPlainEnglish(e.target.value)}
              placeholder='e.g., "Campus attendance portal for 1200 students, 200 GB storage, 250 req/s peak, data must stay on campus"'
            />
          </div>
          <GlassButton
            type="button"
            variant="primary"
            onClick={handlePlainEnglishParse}
            disabled={parsingAi}
          >
            <Sparkles className="w-4 h-4" />
            {parsingAi ? "Parsing..." : "Propose Workload"}
          </GlassButton>
        </div>
        {aiError && (
          <p className="mt-2 text-xs text-[var(--text-primary)]">{aiError}</p>
        )}
        {aiProposal && (
          <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`mono-badge ${
                  aiProposal.aiUsed ? "mono-badge--solid" : ""
                }`}
              >
                {aiProposal.aiUsed
                  ? `Groq AI Proposal${aiProposal.model ? ` (${aiProposal.model})` : ""}`
                  : "Rule-Based Fallback Proposal"}
              </span>
              <div className="flex gap-2">
                <GlassButton
                  type="button"
                  size="sm"
                  onClick={() => setAiProposal(null)}
                >
                  Discard
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setDraft(aiProposal.proposal);
                    setErrors([]);
                    setAiProposal(null);
                  }}
                >
                  Approve &amp; Apply Proposal
                </GlassButton>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)]">
              {aiProposal.notice}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-input)]">
                <span className="text-[var(--text-muted)] block">Type</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {aiProposal.proposal.workloadType}
                </span>
              </div>
              <div className="p-2.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-input)]">
                <span className="text-[var(--text-muted)] block">Users</span>
                <span className="font-medium tabular-nums text-[var(--text-primary)]">
                  {aiProposal.proposal.users.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="p-2.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-input)]">
                <span className="text-[var(--text-muted)] block">Storage / Egress</span>
                <span className="font-medium tabular-nums text-[var(--text-primary)]">
                  {aiProposal.proposal.storageGb} / {aiProposal.proposal.dataOutGb} GB
                </span>
              </div>
              <div className="p-2.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-input)]">
                <span className="text-[var(--text-muted)] block">Peak Rate</span>
                <span className="font-medium tabular-nums text-[var(--text-primary)]">
                  {Math.max(...aiProposal.proposal.trafficCurve)} req/s
                </span>
              </div>
            </div>

            {aiProposal.inferredFields.length > 0 && (
              <div className="text-xs space-y-1">
                <div className="font-medium text-[var(--text-secondary)]">
                  Inferred Assumptions
                </div>
                <ul className="space-y-0.5 text-[var(--text-muted)]">
                  {aiProposal.inferredFields.map((item) => (
                    <li key={item.field}>
                      • <span className="text-[var(--text-primary)]">{item.field}</span>:{" "}
                      {item.value} — {item.assumption}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiProposal.clarificationQuestions.length > 0 && (
              <div className="text-xs space-y-1">
                <div className="font-medium text-[var(--text-secondary)]">
                  Clarification Questions
                </div>
                <ul className="space-y-0.5 text-[var(--text-muted)]">
                  {aiProposal.clarificationQuestions.map((q) => (
                    <li key={q}>• {q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Template Selector */}
      <div className="mb-6">
        <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)] mb-3">
          Predefined Traffic Templates
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {WORKLOAD_TYPES.map((type) => {
            const active = draft.workloadType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => applyTemplate(type)}
                className={`cw-template glass-card !p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? "!border-[var(--border-strong)] !bg-[var(--nav-active-bg)]"
                    : "hover:!border-[var(--border-panel)]"
                }`}
              >
                <div className="text-xs font-medium text-[var(--text-primary)]">
                  {type}
                </div>
                <div className="text-[13px] tabular-nums text-[var(--text-secondary)] mt-1">
                  Peak {Math.max(...WORKLOAD_TEMPLATES[type].trafficCurve)} req/s
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleApply} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard panel className="lg:col-span-2 space-y-5">
            <h2
              className="font-medium text-[var(--text-primary)]"
              style={{ fontSize: "var(--type-card)" }}
            >
              Workload Parameters
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wl-name"
                  className="block text-sm text-[var(--text-secondary)] mb-1.5"
                >
                  Workload / Application Name
                </label>
                <GlassInput
                  id="wl-name"
                  type="text"
                  required
                  value={draft.workloadName}
                  onChange={(e) =>
                    setDraft({ ...draft, workloadName: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="wl-users"
                  className="block text-sm text-[var(--text-secondary)] mb-1.5"
                >
                  Number of Users
                </label>
                <GlassInput
                  id="wl-users"
                  type="number"
                  min={INPUT_LIMITS.MIN_USERS}
                  max={INPUT_LIMITS.MAX_USERS}
                  required
                  className="tabular-nums"
                  value={draft.users}
                  onChange={(e) =>
                    setDraft({ ...draft, users: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="wl-storage"
                  className="block text-xs text-[var(--text-secondary)] mb-1.5"
                >
                  Storage Required (GB)
                </label>
                <GlassInput
                  id="wl-storage"
                  type="number"
                  min={INPUT_LIMITS.MIN_STORAGE_GB}
                  max={INPUT_LIMITS.MAX_STORAGE_GB}
                  required
                  className="tabular-nums"
                  value={draft.storageGb}
                  onChange={(e) =>
                    setDraft({ ...draft, storageGb: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="wl-egress"
                  className="block text-xs text-[var(--text-secondary)] mb-1.5"
                >
                  Monthly Data Transfer Out (GB)
                </label>
                <GlassInput
                  id="wl-egress"
                  type="number"
                  min={INPUT_LIMITS.MIN_DATA_OUT_GB}
                  max={INPUT_LIMITS.MAX_DATA_OUT_GB}
                  required
                  className="tabular-nums"
                  value={draft.dataOutGb}
                  onChange={(e) =>
                    setDraft({ ...draft, dataOutGb: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-base font-medium text-[var(--text-primary)]">
                    Requires OS-Level Control?
                  </div>
                  <div className="text-sm text-[var(--text-secondary)] mt-0.5">
                    Root access or custom binaries
                  </div>
                </div>
                <GlassSwitch
                  checked={draft.osControlRequired}
                  onChange={(checked) =>
                    setDraft({ ...draft, osControlRequired: checked })
                  }
                  ariaLabel="Requires OS-level control"
                />
              </div>

              <div className="flex items-center justify-between gap-3 sm:pl-6 sm:border-l border-[var(--border-hairline)]">
                <div>
                  <div className="text-base font-medium text-[var(--text-primary)]">
                    Must Data Remain on Campus?
                  </div>
                  <div className="text-sm text-[var(--text-secondary)] mt-0.5">
                    Strict institutional residency
                  </div>
                </div>
                <GlassSwitch
                  checked={draft.campusDataRequired}
                  onChange={(checked) =>
                    setDraft({ ...draft, campusDataRequired: checked })
                  }
                  ariaLabel="Must data remain on campus"
                />
              </div>
            </div>
          </GlassCard>

          <GlassCard panel className="flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Traffic Preview
              </h2>
              <span className="mono-badge tabular-nums">
                Peak {peakRps} • Avg {avgRps}
              </span>
            </div>
            <div className="flex-1 min-h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={previewData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="hourLabel"
                    tick={{ fill: "#71717A", fontSize: 10 }}
                    interval={5}
                  />
                  <YAxis tick={{ fill: "#71717A", fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface-dialog)",
                      borderColor: "var(--border-panel)",
                      borderRadius: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="rps"
                    name="Requests/sec"
                    stroke={strokeColor}
                    fill={strokeColor}
                    fillOpacity={0.18}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* 24-Hour Editable Grid */}
        <GlassCard panel>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                24-Hour Traffic Curve (req/s)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Edit any hourly demand value manually (00:00 – 23:00).
              </p>
            </div>
            <GlassButton
              type="button"
              size="sm"
              onClick={() => {
                if (
                  confirm(
                    `Reset all 24 hourly traffic values and parameters to the ${draft.workloadType} template?`,
                  )
                ) {
                  applyTemplate(draft.workloadType);
                }
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Template
            </GlassButton>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2.5">
            {draft.trafficCurve.map((val, hour) => (
              <div
                key={hour}
                className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--surface-input)] p-2.5"
              >
                <label
                  htmlFor={`wl-hour-${hour}`}
                  className="block text-xs tabular-nums text-[var(--text-muted)] mb-1"
                >
                  {String(hour).padStart(2, "0")}:00
                </label>
                <input
                  id={`wl-hour-${hour}`}
                  type="number"
                  min={0}
                  max={INPUT_LIMITS.MAX_TRAFFIC_RPS}
                  aria-label={`Traffic at ${String(hour).padStart(2, "0")}:00 in requests per second`}
                  value={val}
                  onChange={(e) => updateHourTraffic(hour, e.target.value)}
                  className="w-full bg-transparent text-sm tabular-nums text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </GlassCard>

        {errors.length > 0 && (
          <GlassCard className="!border-[var(--border-strong)] space-y-1 text-xs text-[var(--text-primary)]">
            <div className="font-medium">Validation Errors:</div>
            {errors.map((err) => (
              <div key={err}>• {err}</div>
            ))}
          </GlassCard>
        )}

        {savedNotice && (
          <GlassCard className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Workload updated across Dashboard, Recommendation, Cost
                Comparison, and Elasticity Simulator.
              </span>
            </div>
            <div className="flex gap-2">
              <GlassButton
                type="button"
                size="sm"
                onClick={() => router.push("/recommendation")}
              >
                Recommendation →
              </GlassButton>
              <GlassButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => router.push("/simulator")}
              >
                Simulator →
              </GlassButton>
            </div>
          </GlassCard>
        )}

        <div className="flex justify-end">
          <GlassButton type="submit" variant="primary" size="lg">
            Apply &amp; Recalculate
          </GlassButton>
        </div>
      </form>

      <SaveScenarioModal
        workload={draft}
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
      />
    </AppShell>
  );
}
