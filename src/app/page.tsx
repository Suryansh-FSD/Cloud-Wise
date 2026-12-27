"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Sliders } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  AnimatedMetric,
  LiquidGlassCard,
  LiquidGlassTabs,
} from "@/components/ui/LiquidGlass";
import { useWorkload } from "@/context/WorkloadContext";
import { ABES_SYSTEM_PARAMS as params } from "@/config/cloud-config";

const CAPABILITIES = [
  {
    title: "Choose a cloud model",
    desc: "See which service and deployment models fit your operating system and data residency requirements.",
    href: "/recommendation",
  },
  {
    title: "Compare monthly bills",
    desc: "Compare five options, including running your own servers. See what you pay for compute, storage and data transfer.",
    href: "/cost-comparison",
  },
  {
    title: "Test a traffic spike",
    desc: "See which hours run short of capacity while new instances start up.",
    href: "/simulator",
  },
  {
    title: "Compare saved plans",
    desc: "Put two workloads side by side, export a PDF or share a read-only link you can revoke.",
    href: "/scenarios",
  },
  {
    title: "Find your break-even point",
    desc: "See when buying hardware pays off and how much capacity to reserve for everyday traffic.",
    href: "/cost-comparison",
  },
  {
    title: "Describe your workload",
    desc: "Start with a plain-English description. Review the suggested inputs before applying them.",
    href: "/assistant",
  },
];

const SHOWCASE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "costs", label: "Cost Engine" },
  { id: "elastic", label: "Elasticity" },
] as const;

export default function LandingPage() {
  const { workload, estimate } = useWorkload();
  const sim = estimate.elasticity;
  const [hour, setHour] = useState<number | null>(null);
  const sample = hour === null ? null : sim.hourly[hour];
  const [showcaseTab, setShowcaseTab] = useState<"overview" | "costs" | "elastic">(
    "overview",
  );
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const artworkRef = useRef<HTMLDivElement | null>(null);

  function handleShowcaseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = showcaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1200px) rotateX(${(-y * 2).toFixed(2)}deg) rotateY(${(x * 2).toFixed(2)}deg)`;
  }

  function handleShowcaseLeave() {
    if (showcaseRef.current) {
      showcaseRef.current.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    }
  }

  function handleArtworkMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = artworkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
    el.style.transform = `translate3d(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px, 0) scale(1.02)`;
  }

  function handleArtworkLeave() {
    if (artworkRef.current) {
      artworkRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
    }
  }

  return (
    <div className="min-h-screen relative overflow-x-clip flex flex-col">
      <SiteHeader />

      <main className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="cw-intro pt-14 pb-20 grid grid-cols-1 lg:grid-cols-[1.04fr_1.06fr] gap-12 items-center">
          <div className="hero-stagger">
            <h1
              className="font-medium text-[var(--text-primary)] tracking-[-0.03em] leading-[1.08]"
              style={{ fontSize: "var(--type-hero)" }}
            >
              Intelligent Cloud Service-Model &amp; Cost Advisor
            </h1>

            <p className="mt-5 text-base text-[var(--text-secondary)] leading-[1.6] max-w-[56ch] text-pretty">
              Built for startups and campus teams. Model 24-hour traffic curves,
              compare IaaS, PaaS, SaaS, and On-Premise monthly costs, and
              simulate elastic scaling with 1-hour scale-up delay detection.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/workload"
                className="glass-btn glass-btn--primary glass-btn--lg"
              >
                <Sliders className="w-4 h-4" />
                Configure Workload
              </Link>
              <Link href="/dashboard" className="glass-btn glass-btn--lg">
                Open Dashboard
              </Link>
              <Link href="/how-we-decide" className="glass-btn glass-btn--lg">
                <BookOpen className="w-4 h-4" />
                How We Decide
              </Link>
            </div>
          </div>

          {/* Floating Hero Live Simulation Preview Card */}
          <div className="hero-preview-enter">
            <LiquidGlassCard panel specular className="space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
                <div>
                  <div className="text-sm text-[var(--text-muted)]">
                    Active Simulation · {workload.workloadType}
                  </div>
                  <div
                    className="font-medium text-[var(--text-primary)] mt-0.5"
                    style={{ fontSize: "var(--type-card)" }}
                  >
                    {workload.workloadName}
                  </div>
                </div>
                <span className="mono-badge mono-badge--solid">
                  {params.TARGET_UTILISATION * 100}% Target
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    Cheapest Monthly
                  </div>
                  <div
                    className="font-medium tabular-nums text-[var(--text-primary)] mt-1 leading-tight"
                    style={{ fontSize: "var(--type-balance)" }}
                  >
                    ₹
                    <AnimatedMetric
                      value={estimate.costComparison.cheapestMonthlyInr}
                    />
                  </div>
                </div>
                <div className="pl-6 border-l border-[var(--border-hairline)]">
                  <div className="text-sm text-[var(--text-secondary)]">
                    Elastic Savings
                  </div>
                  <div
                    className="font-medium tabular-nums text-[var(--text-primary)] mt-1 leading-tight"
                    style={{ fontSize: "var(--type-balance)" }}
                  >
                    {sim.savingsPct}%
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex justify-between text-sm text-[var(--text-secondary)]">
                  <span>Demand · 24 hours</span>
                  <span className="tabular-nums text-[var(--text-primary)]">
                    {sample ? (
                      <span className="cw-reading">
                        {sample.hourLabel} · {sample.trafficRps}
                      </span>
                    ) : <>Peak <AnimatedMetric value={sim.peakTrafficRps} /></>} req/s
                  </span>
                </div>
                <div className="cw-demand relative flex items-end h-24 gap-1">
                  <input
                    className="absolute inset-0 z-10 w-full h-full cursor-crosshair opacity-0"
                    type="range"
                    aria-label="Explore hourly demand"
                    min={0}
                    max={23}
                    value={hour ?? 0}
                    aria-valuetext={`${sim.hourly[hour ?? 0].hourLabel}, ${sim.hourly[hour ?? 0].trafficRps} requests per second`}
                    onFocus={() => setHour(current => current ?? 0)}
                    onChange={event => setHour(event.currentTarget.valueAsNumber)}
                    onPointerMove={event => {
                      if (event.pointerType !== "mouse" || event.buttons) return;
                      const rect = event.currentTarget.getBoundingClientRect();
                      setHour(Math.max(0, Math.min(23, Math.floor(24 * (event.clientX - rect.left) / rect.width))));
                    }}
                    onPointerLeave={event => {
                      if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) setHour(null);
                    }}
                    onBlur={() => setHour(null)}
                  />
                  {sim.hourly.map((h) => (
                    <div
                      key={h.hour}
                      className="flex-1 rounded-t-sm bg-[var(--text-primary)] bar-grow transition-[height,opacity] duration-300"
                      data-selected={hour === h.hour}
                      style={{
                        animationDelay: `${300 + h.hour * 26}ms`,
                        height:
                          Math.max(
                            4,
                            (100 * h.trafficRps) / Math.max(1, sim.peakTrafficRps),
                          ) + "%",
                        opacity: sample ? (hour === h.hour ? 1 : 0.32) : h.slaBreach ? 1 : 0.48,
                      }}
                    />
                  ))}
                </div>
                <Link
                  className="inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4"
                  href="/simulator"
                >
                  {sim.slaBreachHours24h} breach {sim.slaBreachHours24h === 1 ? "hour" : "hours"} · Test pre-scaling
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </LiquidGlassCard>
          </div>
        </section>

        {/* Capabilities Index (Editorial 2-column layout without icon-tile stacks) */}
        <section id="features" className="py-16 border-t border-[var(--border-hairline)]">
          <div className="cw-rise max-w-2xl mb-10">
            <h2
              className="font-medium text-[var(--text-primary)] tracking-[-0.025em] leading-[1.18]"
              style={{ fontSize: "var(--type-page)" }}
            >
              What will your workload cost?
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)] leading-[1.6] text-pretty">
              Explore the trade-offs using the simulated ABES rate card.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12">
            {CAPABILITIES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="cw-feature group py-6 border-t border-[var(--border-hairline)] flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <h3
                    className="font-medium text-[var(--text-primary)] group-hover:underline underline-offset-4"
                    style={{ fontSize: "var(--type-card)" }}
                  >
                    {item.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-[1.55] max-w-[58ch]">
                  {item.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Interactive Showcase */}
        <section id="showcase" className="py-16">
          <div
            ref={showcaseRef}
            onMouseMove={handleShowcaseMove}
            onMouseLeave={handleShowcaseLeave}
            className="cw-showcase glass-card glass-card--panel transition-transform duration-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
              <div className="text-sm font-medium text-[var(--text-secondary)]">
                Inside the estimate
              </div>

              <LiquidGlassTabs
                tabs={SHOWCASE_TABS}
                value={showcaseTab}
                onChange={setShowcaseTab}
                ariaLabel="Showcase views"
              />

              <Link
                href="/dashboard"
                className="glass-btn glass-btn--primary glass-btn--sm"
              >
                Open Dashboard
              </Link>
            </div>

            <div key={showcaseTab} className="cw-tab-content pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {showcaseTab === "overview" && (
                <>
                  <div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      Service Model
                    </div>
                    <div
                      className="font-medium text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      IaaS • PaaS • SaaS
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      Deployment Model
                    </div>
                    <div
                      className="font-medium text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      Public / Private / Hybrid / Community
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      Persistence
                    </div>
                    <div
                      className="font-medium text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      Supabase PostgreSQL
                    </div>
                  </div>
                </>
              )}
              {showcaseTab === "costs" && (
                <>
                  <div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      IaaS Small / Med / Large
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      ₹4 / ₹8 / ₹16 hr
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      Reserved Discount
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      40% Off All VMs
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      On-Premise Server
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      ₹2,40,000 / 36 mo
                    </div>
                  </div>
                </>
              )}
              {showcaseTab === "elastic" && (
                <>
                  <div>
                    <div className="text-sm text-[var(--text-secondary)]">
                      PaaS Effective Capacity
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      105 req/s @ 70%
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      Scale-Up Delay
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      1 Hour (+1 instance/hr)
                    </div>
                  </div>
                  <div className="md:pl-6 md:border-l border-[var(--border-hairline)]">
                    <div className="text-sm text-[var(--text-secondary)]">
                      SLA Tracking
                    </div>
                    <div
                      className="font-medium tabular-nums text-[var(--text-primary)] mt-1"
                      style={{ fontSize: "var(--type-card)" }}
                    >
                      Breach Hours &amp; Waste %
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Infrastructure Artwork & 3-Step Workflow */}
        <section id="how-it-works" className="py-16 space-y-12 border-t border-[var(--border-hairline)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="cw-rise lg:col-span-6 space-y-4">
              <h2
                className="font-medium text-[var(--text-primary)] tracking-[-0.025em] leading-[1.18]"
                style={{ fontSize: "var(--type-page)" }}
              >
                Will your plan keep up at peak hours?
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-[1.6] max-w-[54ch] text-pretty">
                Compare a fixed number of servers with a plan that scales as traffic changes. See the cost of starting extra capacity before a rush.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/workload"
                  className="glass-btn glass-btn--primary glass-btn--sm"
                >
                  Configure Workload
                </Link>
                <Link href="/how-we-decide" className="glass-btn glass-btn--sm">
                  View Rulebook
                </Link>
              </div>
            </div>
            <div
              className="lg:col-span-6"
              onPointerMove={handleArtworkMove}
              onPointerLeave={handleArtworkLeave}
            >
              <div className="cw-art overflow-hidden rounded-[20px] border border-[var(--border-glass)] bg-[var(--surface-input)]">
                <div
                  ref={artworkRef}
                  className="transition-transform duration-200 will-change-transform"
                >
                  <Image
                    src="/images/cloudwise-hero.webp"
                    alt="Silver server modules framed by glass."
                    width={1536}
                    height={1024}
                    loading="eager"
                    className="cw-art-image w-full h-auto object-cover"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t border-[var(--border-hairline)]">
            {[
              {
                step: "01",
                title: "Configure Workload",
                desc: "Choose a workload template or edit all 24 hourly request rates, storage, egress, and residency rules.",
              },
              {
                step: "02",
                title: "Compare & Simulate",
                desc: "Inspect service and deployment recommendations, 5-way monthly costs, and 1-hour-delayed elasticity.",
              },
              {
                step: "03",
                title: "Save & Share",
                desc: "Store scenarios in Supabase PostgreSQL, compare any two side by side, and export PDF reports.",
              },
            ].map((item) => (
              <div key={item.step} className="cw-step space-y-2">
                <div className="text-sm font-medium tabular-nums text-[var(--text-muted)]">
                  {item.step}
                </div>
                <h3
                  className="font-medium text-[var(--text-primary)]"
                  style={{ fontSize: "var(--type-card)" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-[1.55]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-12">
          <div className="cw-rise border-t border-[var(--border-hairline)] pt-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2
                className="font-medium text-[var(--text-primary)] tracking-[-0.025em]"
                style={{ fontSize: "var(--type-page)" }}
              >
                Ready to size your cloud architecture?
              </h2>
              <p className="mt-2 text-base text-[var(--text-secondary)] max-w-[54ch] text-pretty">
                Explore a sample workload or enter your own traffic. No servers are provisioned.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/workload"
                className="glass-btn glass-btn--primary glass-btn--lg"
              >
                Start with CloudWise
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
