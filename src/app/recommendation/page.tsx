"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Server,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GlassCard } from "@/components/ui/Glass";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { useWorkload } from "@/context/WorkloadContext";

export default function RecommendationPage() {
  const { workload, estimate } = useWorkload();
  const { recommendation } = estimate;

  const cards = [
    {
      title: "Recommended Service Model",
      icon: Server,
      detail: recommendation.serviceModel,
    },
    {
      title: "Recommended Deployment Model",
      icon: Compass,
      detail: recommendation.deploymentModel,
    },
  ];

  return (
    <AppShell
      title="Cloud Recommendation"
      subtitle={`Deterministic rule evaluation for ${workload.workloadName} (Peak ${recommendation.peakTrafficRps} req/s, Avg ${recommendation.averageTrafficRps} req/s)`}
      actions={
        <>
          <Link href="/how-we-decide" className="glass-btn glass-btn--sm">
            <BookOpen className="w-3.5 h-3.5" />
            Rulebook
          </Link>
          <Link
            href="/cost-comparison"
            className="glass-btn glass-btn--primary glass-btn--sm"
          >
            Cost Breakdown
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 stagger-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          const d = card.detail;
          return (
            <GlassCard key={card.title} panel className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="type-eyebrow inline-flex items-center">
                    {card.title}
                    {card.title === "Recommended Service Model" ? (
                      <InfoTooltip
                        label="IaaS, PaaS, and SaaS"
                        explanation="IaaS = rent virtual servers with OS control. PaaS = managed app hosting without OS maintenance. SaaS = ready-made software billed per user."
                      />
                    ) : (
                      <InfoTooltip
                        label="Deployment Models"
                        explanation="Public cloud runs on shared provider hardware; Private keeps data isolated on campus; Hybrid mixes both; Community shares infrastructure across partner institutions."
                      />
                    )}
                  </div>
                  <div className="mt-2 type-kpi-value">
                    {d.recommendedModel}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-[14px] border border-[var(--border-glass)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.85} />
                </div>
              </div>

              <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)] leading-[1.6]">
                {d.reason}
              </div>

              <div>
                <h3 className="type-eyebrow mb-2.5">
                  Influencing Input Factors
                </h3>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  {d.inputFactors.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-[var(--text-primary)]">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                  <h4 className="type-eyebrow !text-[var(--text-primary)] mb-2.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Advantages
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {d.advantages.map((adv) => (
                      <li key={adv}>• {adv}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                  <h4 className="type-eyebrow !text-[var(--text-primary)] mb-2.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Limitations
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {d.limitations.map((lim) => (
                      <li key={lim}>• {lim}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-[14px] border border-[var(--border-glass)] bg-[var(--surface-input)]">
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Alternative Considered: {d.alternativeModel}
                </div>
                <p className="text-sm text-[var(--text-secondary)] mt-1 leading-[1.55]">
                  {d.alternativeWhyNotSelected}
                </p>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </AppShell>
  );
}
