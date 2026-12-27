"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Save, X } from "lucide-react";
import { GlassButton, GlassInput } from "@/components/ui/Glass";
import type { WorkloadInput } from "@/lib/types";

export function SaveScenarioModal({
  workload,
  open,
  onClose,
}: {
  workload: WorkloadInput;
  open: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState(
    `${workload.workloadName} (${workload.workloadType})`,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  if (!open) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), workload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save scenario.");
      } else {
        setSavedId(data.scenario.id);
      }
    } catch {
      setError("Network error while saving scenario.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop-bg)] backdrop-blur-sm p-4">
      <div className="w-full max-w-md glass-dialog glass-dialog-enter p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-medium text-[var(--text-primary)]">
            Save private scenario
          </h3>
          <button
            type="button"
            onClick={() => {
              setSavedId(null);
              setError(null);
              onClose();
            }}
            className="glass-icon-btn !w-8 !h-8"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {savedId ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-[14px] border border-[var(--border-glass)] bg-[var(--bg-subtle)] text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[var(--text-primary)]" />
              <div>
                <div className="font-medium text-[var(--text-primary)]">
                  Scenario persisted!
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">
                  Stored in Supabase PostgreSQL with all inputs,
                  recommendations, costs, and elasticity metrics.
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <GlassButton
                type="button"
                size="sm"
                onClick={() => {
                  setSavedId(null);
                  setError(null);
                  onClose();
                }}
              >
                Close
              </GlassButton>
              <Link
                href={`/scenario/${savedId}`}
                onClick={() => {
                  setSavedId(null);
                  setError(null);
                  onClose();
                }}
                className="glass-btn glass-btn--primary glass-btn--sm"
              >
                Open private scenario
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Scenario Name
              </label>
              <GlassInput
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., ABES ERP Fall Semester"
              />
            </div>

            {error && (
              <div className="p-3 rounded-[12px] border border-[var(--border-panel)] bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)]">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <GlassButton
                type="button"
                size="sm"
                onClick={() => {
                  setSavedId(null);
                  setError(null);
                  onClose();
                }}
              >
                Cancel
              </GlassButton>
              <GlassButton
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving}
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? "Saving..." : "Save Scenario"}
              </GlassButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
