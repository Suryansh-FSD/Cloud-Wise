"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";

const JOURNEY_STEPS = [
  { step: 1, label: "Configure Workload", href: "/workload" },
  { step: 2, label: "Get Recommendation", href: "/recommendation" },
  { step: 3, label: "Compare Costs", href: "/cost-comparison" },
  { step: 4, label: "Simulate Scaling", href: "/simulator" },
  { step: 5, label: "Save or Export", href: "/scenarios" },
];

export function JourneyBar() {
  const pathname = usePathname();
  const currentIdx = JOURNEY_STEPS.findIndex((s) => s.href === pathname);

  // Show on core workflow pages + dashboard
  const showNextForDashboard = pathname === "/dashboard";
  if (currentIdx === -1 && !showNextForDashboard) return null;

  const nextStep =
    showNextForDashboard
      ? JOURNEY_STEPS[0]
      : currentIdx >= 0 && currentIdx < JOURNEY_STEPS.length - 1
        ? JOURNEY_STEPS[currentIdx + 1]
        : null;

  return (
    <div className="mt-10 pt-8 border-t border-[var(--border-hairline)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <nav aria-label="Guided workflow steps" className="flex flex-wrap items-center gap-1.5">
        {JOURNEY_STEPS.map((item, idx) => {
          const isCurrent = idx === currentIdx;
          const isDone = currentIdx > idx;
          return (
            <React.Fragment key={item.href}>
              <Link
                href={item.href}
                aria-current={isCurrent ? "step" : undefined}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[999px] text-xs transition-colors border ${
                  isCurrent
                    ? "border-[var(--text-primary)] bg-[var(--bg-active)] text-[var(--text-primary)] font-medium"
                    : isDone
                      ? "border-[var(--border-glass)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                }`}
              >
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-[var(--border-glass)] text-xs tabular-nums">
                  {isDone ? <Check className="w-2.5 h-2.5" /> : item.step}
                </span>
                <span>{item.label}</span>
              </Link>
              {idx < JOURNEY_STEPS.length - 1 && (
                <span className="text-[var(--text-muted)] text-xs hidden sm:inline" aria-hidden="true">
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {nextStep && (
        <Link
          href={nextStep.href}
          className="glass-btn glass-btn--primary glass-btn--sm self-start lg:self-auto shrink-0"
        >
          <span>Next: {nextStep.label}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
