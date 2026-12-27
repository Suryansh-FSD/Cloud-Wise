"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Code2,
  Compass,
  FolderKanban,
  GitCompare,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Sliders,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatedNavigationIndicator } from "@/components/ui/LiquidGlass";

const STORAGE_KEY = "cloudwise_sidebar_collapsed";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const WORKSPACE_NAV_GROUPS: NavGroup[] = [
  {
    title: "Planning",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Configure Workload", href: "/workload", icon: Sliders },
      { label: "Recommendations", href: "/recommendation", icon: Compass },
      { label: "CloudWise AI", href: "/assistant", icon: Sparkles },
    ],
  },
  {
    title: "Analysis",
    items: [
      { label: "Cost Comparison", href: "/cost-comparison", icon: BarChart3 },
      { label: "Elasticity Simulator", href: "/simulator", icon: Activity },
    ],
  },
  {
    title: "Workspace",
    items: [
      { label: "Saved Scenarios", href: "/scenarios", icon: FolderKanban },
      { label: "Compare Scenarios", href: "/compare", icon: GitCompare },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "How We Decide", href: "/how-we-decide", icon: BookOpen },
      { label: "API Documentation", href: "/api-docs", icon: Code2 },
    ],
  },
];

function isActiveRoute(pathname: string, href: string) {
  if (href === "/scenarios" && pathname.startsWith("/scenario/")) return true;
  return pathname === href;
}

export function WorkspaceSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Hydrate saved preference or default to compact on tablet (< 1024px)
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "true") {
          setCollapsed(true);
        } else if (saved === "false") {
          setCollapsed(false);
        } else if (window.innerWidth < 1024) {
          setCollapsed(true);
        }
      } catch {
        // Ignore storage errors in restricted environments
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileDrawerOpen]);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <>
      {/* Mobile Workspace Trigger Bar (< md) */}
      <div className="md:hidden mb-4 flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="glass-btn glass-btn--sm"
          aria-label="Open workspace navigation"
          aria-expanded={mobileDrawerOpen}
        >
          <PanelLeftOpen className="w-4 h-4" />
          <span>Workspace Menu</span>
        </button>
        <span className="text-xs text-[var(--text-muted)]">
          Quick access
        </span>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {mobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside
            aria-label="Workspace navigation"
            className="drawer-slide-in relative z-10 w-[260px] max-w-[82vw] h-full overflow-y-auto bg-[var(--bg-primary)] border-r border-[var(--border-panel)] p-4 flex flex-col gap-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Workspace
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="glass-icon-btn"
                aria-label="Close workspace navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-5">
              {WORKSPACE_NAV_GROUPS.map((group) => (
                <div key={group.title}>
                  <div className="px-2 mb-1.5 text-[13px] font-medium text-[var(--text-muted)]">
                    {group.title}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActiveRoute(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-sm transition-colors ${
                            active
                              ? "bg-[var(--bg-active)] text-[var(--text-primary)] font-medium"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Desktop & Tablet Compact Sidebar (>= md) */}
      <aside
        aria-label="Workspace navigation"
        data-collapsed={collapsed ? "true" : "false"}
        className={`hidden md:flex shrink-0 flex-col sticky top-[96px] self-start max-h-[calc(100vh-116px)] overflow-y-auto rounded-[var(--radius-panel)] border border-[var(--border-sidebar)] bg-[var(--surface-sidebar)] backdrop-blur-[28px] shadow-[var(--shadow-md)] transition-[width] duration-200 ${
          collapsed ? "w-[64px] p-2.5" : "w-[240px] p-3.5"
        }`}
      >
        <div
          className={`flex items-center pb-2.5 mb-2.5 border-b border-[var(--border-hairline)] ${
            collapsed ? "justify-center" : "justify-between px-1"
          }`}
        >
          {!collapsed && (
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Quick Access
            </span>
          )}
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-7 h-7 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.85} />
            ) : (
              <PanelLeftClose className="w-4 h-4" strokeWidth={1.85} />
            )}
          </button>
        </div>

        <nav className="space-y-4">
          {WORKSPACE_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <div className="px-2 mb-1 text-[13px] font-medium text-[var(--text-muted)]">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`glass-nav-item ${
                        collapsed ? "!justify-center !px-0 w-full" : ""
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1">{item.label}</span>
                          <AnimatedNavigationIndicator active={active} />
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
