"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleUserRound,
  Activity,
  BarChart3,
  BookOpen,
  Cloud,
  Code2,
  Compass,
  FolderKanban,
  GitCompare,
  LayoutDashboard,
  Moon,
  Sliders,
  Sun,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/workload", label: "Configurator", icon: Sliders },
  { href: "/recommendation", label: "Recommendation", icon: Compass },
  { href: "/cost-comparison", label: "Cost Comparison", icon: BarChart3 },
  { href: "/simulator", label: "Simulator", icon: Activity },
  { href: "/scenarios", label: "Scenarios", icon: FolderKanban },
  { href: "/compare", label: "Compare", icon: GitCompare },
  { href: "/how-we-decide", label: "How We Decide", icon: BookOpen },
  { href: "/api-docs", label: "API Docs", icon: Code2 },
];

const MOBILE_NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/workload", label: "Config", icon: Sliders },
  { href: "/cost-comparison", label: "Costs", icon: BarChart3 },
  { href: "/simulator", label: "Elastic", icon: Activity },
  { href: "/scenarios", label: "Saved", icon: FolderKanban },
];

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen">
      {/* Floating Glass Sidebar */}
      <aside className="sidebar" aria-label="Primary Navigation">
        <div className="p-4 flex items-center gap-3 border-b border-[var(--border-hairline)]">
          <Link href="/" aria-label="CloudWise Home" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center shrink-0 shadow-sm">
              <Cloud className="w-4 h-4" strokeWidth={1.85} />
            </div>
            <div className="nav-label">
              <div className="font-medium text-sm text-[var(--text-primary)] leading-none">
                CloudWise
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-1">
                ABES Advisor
              </div>
            </div>
          </Link>
        </div>

        <div className="p-3 flex-1 space-y-1">
          <div className="nav-label px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            General
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === "/scenarios" && pathname.startsWith("/scenario/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`glass-nav-item ${active ? "active" : ""}`}
              >
                <Icon strokeWidth={1.85} />
                <span className="nav-label">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="sidebar-meta p-3.5 m-3 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[11px] text-[var(--text-secondary)] space-y-1">
          <div className="font-medium text-[var(--text-primary)]">
            ABES Rate Card
          </div>
          <div>Target Util: 70%</div>
          <div>Scale Delay: 1 hour</div>
          <div>Cycle: 720 hrs / 30d</div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="app-main">
        <header className="app-header">
          <div className="min-w-0">
            {title && (
              <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)] truncate">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] truncate">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {actions}
            <Link
              className="glass-icon-btn"
              href="/account"
              aria-label="Account"
              title="Account"
            >
              <CircleUserRound size={18} />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="glass-icon-btn"
              aria-label="Toggle color theme"
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" strokeWidth={1.85} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.85} />
              )}
            </button>
          </div>
        </header>

        <main key={pathname} className="page-content page-enter">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav" aria-label="Mobile Navigation">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href === "/scenarios" && pathname.startsWith("/scenario/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                active
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.85} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
