"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Cloud,
  Compass,
  Database,
  FileText,
  Menu,
  Moon,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const FEATURES = [
  {
    icon: Compass,
    title: "Deterministic Model Advisor",
    desc: "Transparent rule engine recommending IaaS, PaaS, or SaaS and Public, Private, Hybrid, or Community deployment.",
    href: "/recommendation",
  },
  {
    icon: BarChart3,
    title: "5-Way Monthly Cost Engine",
    desc: "Compares On-Demand IaaS, Reserved IaaS (40% off), PaaS, SaaS, and 36-month amortised On-Premise.",
    href: "/cost-comparison",
  },
  {
    icon: Activity,
    title: "24-Hour Elasticity Simulator",
    desc: "Models 70% target utilisation, minimum 1 instance, and the official 1-hour scale-up delay with SLA breach detection.",
    href: "/simulator",
  },
  {
    icon: Database,
    title: "Supabase PostgreSQL Scenarios",
    desc: "Persist, edit, delete, and share scenarios via /scenario/[id] with full calculation snapshots.",
    href: "/scenarios",
  },
  {
    icon: FileText,
    title: "Break-Even & PDF Reports",
    desc: "48-month On-Premise break-even curves, Mixed Reserved + On-Demand optimizer, and one-click PDF export.",
    href: "/cost-comparison",
  },
  {
    icon: Sparkles,
    title: "Plain English Workload Parser",
    desc: "Describe your campus or startup app in plain English to auto-populate all 24 hourly traffic values.",
    href: "/workload",
  },
];

import { useWorkload } from "@/context/WorkloadContext";
import { ABES_SYSTEM_PARAMS as params } from "@/config/cloud-config";
export default function LandingPage() {
  const { workload, estimate } = useWorkload();
  const sim = estimate.elasticity;
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showcaseTab, setShowcaseTab] = useState<
    "overview" | "costs" | "elastic"
  >("overview");
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleShowcaseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = showcaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1200px) rotateX(${(-y * 2.4).toFixed(2)}deg) rotateY(${(x * 2.4).toFixed(2)}deg)`;
  }

  function handleShowcaseLeave() {
    if (showcaseRef.current) {
      showcaseRef.current.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    }
  }

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Ambient Monochrome Orbs */}
      <div
        className="lg-orb--1 pointer-events-none fixed -top-32 left-[-10%] w-[520px] h-[520px] rounded-full opacity-35 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.14), transparent 70%)",
        }}
      />
      <div
        className="lg-orb--2 pointer-events-none fixed bottom-[-18%] right-[-8%] w-[560px] h-[560px] rounded-full opacity-30 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.10), transparent 70%)",
        }}
      />

      {/* Floating Pill Navbar */}
      <div className="sticky top-4 z-50 px-4">
        <header
          className={`mx-auto max-w-[1140px] rounded-full border border-[var(--border-glass)] bg-[var(--surface-sidebar)] backdrop-blur-2xl shadow-[var(--shadow-sm)] transition-all duration-200 flex items-center justify-between ${
            scrolled ? "px-5 py-2.5" : "px-6 py-3.5"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center">
              <Cloud className="w-4 h-4" strokeWidth={1.85} />
            </div>
            <span className="font-medium text-sm tracking-tight text-[var(--text-primary)]">
              CloudWise
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[var(--text-secondary)]">
            <a
              href="#features"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Features
            </a>
            <a
              href="#showcase"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Showcase
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              How it works
            </a>
            <Link
              href="/api-docs"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              API Docs
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="glass-icon-btn !w-9 !h-9"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <Link
              href="/workload"
              className="hidden sm:inline-flex glass-btn glass-btn--primary glass-btn--sm !rounded-full !px-4"
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="md:hidden glass-icon-btn !w-9 !h-9"
              aria-label="Menu"
            >
              {drawerOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {drawerOpen && (
          <div className="md:hidden mx-auto max-w-[1140px] mt-2 glass-card p-4 flex flex-col gap-2">
            <a
              href="#features"
              onClick={() => setDrawerOpen(false)}
              className="glass-nav-item"
            >
              Features
            </a>
            <a
              href="#showcase"
              onClick={() => setDrawerOpen(false)}
              className="glass-nav-item"
            >
              Showcase
            </a>
            <a
              href="#how-it-works"
              onClick={() => setDrawerOpen(false)}
              className="glass-nav-item"
            >
              How it works
            </a>
            <Link
              href="/dashboard"
              className="glass-btn glass-btn--primary mt-1"
            >
              Open Dashboard
            </Link>
          </div>
        )}
      </div>

      {/* Main Container */}
      <main className="relative z-10 max-w-[1180px] mx-auto px-6">
        {/* Hero */}
        <section className="pt-16 pb-20 grid grid-cols-1 lg:grid-cols-[1.02fr_1.08fr] gap-12 items-center">
          <div>
            <div className="mono-badge mb-6">
              <span>ABES Cloud Hackathon 2026 • Problem 2</span>
            </div>

            <h1
              className="font-medium text-[var(--text-primary)] tracking-[-0.03em] leading-[1.06]"
              style={{ fontSize: "var(--type-hero)" }}
            >
              Intelligent Cloud Service-Model &amp; Cost Advisor
            </h1>

            <p className="mt-5 text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Built for startups and ABES incubation-cell businesses. Model
              24-hour traffic curves, compare IaaS, PaaS, SaaS, and On-Premise
              costs, and simulate elastic scaling with 1-hour delay detection.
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

          {/* Floating Hero Preview Card */}
          <div className="relative">
            <div className="glass-card glass-card--panel lg-float-slow space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.05em] text-[var(--text-muted)]">
                    Active Simulation • ABES Rate Card
                  </div>
                  <div className="text-lg font-medium text-[var(--text-primary)] mt-0.5">
                    {workload.workloadName}
                  </div>
                </div>
                <span className="mono-badge mono-badge--solid">
                  {params.TARGET_UTILISATION * 100}% Target
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                  <div className="text-xs text-[var(--text-secondary)]">
                    Cheapest Monthly
                  </div>
                  <div className="text-2xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                    ₹
                    {estimate.costComparison.cheapestMonthlyInr.toLocaleString(
                      "en-IN",
                    )}
                  </div>
                </div>
                <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                  <div className="text-xs text-[var(--text-secondary)]">
                    Elastic Savings
                  </div>
                  <div className="text-2xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                    {sim.savingsPct}%
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                  <span>Demand · 24 hours</span>
                  <span className="tabular-nums text-[var(--text-primary)]">
                    Peak {sim.peakTrafficRps} req/s
                  </span>
                </div>
                <div className="flex items-end h-20 gap-1">
                  {sim.hourly.map((h) => (
                    <div
                      key={h.hour}
                      className="flex-1 rounded-t-sm bg-[var(--text-primary)]"
                      title={h.hourLabel + " · " + h.trafficRps + " req/s"}
                      style={{
                        height:
                          Math.max(
                            3,
                            (100 * h.trafficRps) /
                              Math.max(1, sim.peakTrafficRps),
                          ) + "%",
                        opacity: h.slaBreach ? 1 : 0.42,
                      }}
                    />
                  ))}
                </div>
                <Link className="text-xs underline" href="/simulator">
                  {sim.slaBreachHours24h} breach hours · Test pre-scaling ↗
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2
              className="font-medium text-[var(--text-primary)] tracking-[-0.025em]"
              style={{ fontSize: "var(--type-page)" }}
            >
              Built on Transparent Cloud Economics
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Every calculation runs against the central ABES configuration with
              zero hidden markups or fabricated AI estimates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-grid">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Link
                  key={f.title}
                  href={f.href}
                  className="glass-card glass-card--interactive block"
                >
                  <div className="w-10 h-10 rounded-[12px] border border-[var(--border-glass)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)]">
                    <Icon className="w-4 h-4" strokeWidth={1.85} />
                  </div>
                  <h3 className="mt-4 text-base font-medium text-[var(--text-primary)]">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {f.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Interactive Showcase */}
        <section id="showcase" className="py-16">
          <div
            ref={showcaseRef}
            onMouseMove={handleShowcaseMove}
            onMouseLeave={handleShowcaseLeave}
            className="glass-card glass-card--panel transition-transform duration-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--text-muted)]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--text-secondary)]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--text-primary)]" />
              </div>

              <div className="glass-tabs" role="tablist">
                <button
                  type="button"
                  onClick={() => setShowcaseTab("overview")}
                  className={`glass-tab ${showcaseTab === "overview" ? "active" : ""}`}
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseTab("costs")}
                  className={`glass-tab ${showcaseTab === "costs" ? "active" : ""}`}
                >
                  Cost Engine
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseTab("elastic")}
                  className={`glass-tab ${showcaseTab === "elastic" ? "active" : ""}`}
                >
                  Elasticity
                </button>
              </div>

              <Link
                href="/dashboard"
                className="glass-btn glass-btn--primary glass-btn--sm"
              >
                Open Live App
              </Link>
            </div>

            <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {showcaseTab === "overview" && (
                <>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Service Model
                    </div>
                    <div className="text-xl font-medium text-[var(--text-primary)] mt-1">
                      IaaS • PaaS • SaaS
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Deployment Model
                    </div>
                    <div className="text-xl font-medium text-[var(--text-primary)] mt-1">
                      Public / Private / Hybrid / Community
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Persistence
                    </div>
                    <div className="text-xl font-medium text-[var(--text-primary)] mt-1">
                      Supabase PostgreSQL
                    </div>
                  </div>
                </>
              )}
              {showcaseTab === "costs" && (
                <>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      IaaS Small / Med / Large
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      ₹4 / ₹8 / ₹16 hr
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Reserved Discount
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      40% Off All VMs
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      On-Premise Server
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      ₹2,40,000 / 36 mo
                    </div>
                  </div>
                </>
              )}
              {showcaseTab === "elastic" && (
                <>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      PaaS Effective Cap.
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      105 req/s @ 70%
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Demand · 24 hours
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      1 Hour Provisioning
                    </div>
                  </div>
                  <div className="p-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                    <div className="text-xs text-[var(--text-secondary)]">
                      SLA Tracking
                    </div>
                    <div className="text-xl font-medium tabular-nums text-[var(--text-primary)] mt-1">
                      Breach Hours &amp; Waste %
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: "01",
                title: "Configure Workload",
                desc: "Choose an ABES template or enter 24 hourly request rates, users, storage, egress, and OS/campus constraints.",
              },
              {
                step: "02",
                title: "Compare & Simulate",
                desc: "Inspect deterministic service/deployment recommendations, 5-way monthly costs, and 1-hour-delayed elasticity.",
              },
              {
                step: "03",
                title: "Persist & Share",
                desc: "Save scenarios to Supabase PostgreSQL, share via /scenario/[id], compare side-by-side, and export PDF reports.",
              },
            ].map((item) => (
              <div key={item.step} className="glass-card">
                <span className="mono-badge tabular-nums">{item.step}</span>
                <h3 className="mt-4 text-base font-medium text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-12">
          <div className="glass-card glass-card--panel text-center py-12 px-6">
            <h2
              className="font-medium text-[var(--text-primary)] tracking-[-0.025em]"
              style={{ fontSize: "var(--type-page)" }}
            >
              Ready to Size Your Cloud Architecture?
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
              100% stateless simulation on Vercel Hobby &amp; Supabase Free.
              Zero real cloud provisioning.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/workload"
                className="glass-btn glass-btn--primary glass-btn--lg"
              >
                Start with CloudWise
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--text-secondary)]" />
            <span>CloudWise • ABES Cloud Hackathon 2026 Problem 2</span>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/how-we-decide"
              className="hover:text-[var(--text-primary)]"
            >
              How We Decide
            </Link>
            <Link
              href="/scenarios"
              className="hover:text-[var(--text-primary)]"
            >
              Saved Scenarios
            </Link>
            <Link href="/api-docs" className="hover:text-[var(--text-primary)]">
              REST API
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
