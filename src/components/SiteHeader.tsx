"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Cloud, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { LiquidGlassDropdown } from "@/components/ui/LiquidGlass";

const EXPLORE_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/recommendation", label: "Recommendation" },
  { href: "/cost-comparison", label: "Cost Comparison" },
  { href: "/simulator", label: "Elasticity Simulator" },
];

const RESOURCE_LINKS = [
  { href: "/how-we-decide", label: "How We Decide" },
  { href: "/api-docs", label: "API Docs" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [openMenu, setOpenMenu] = useState<"explore" | "resources" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    function onPointerDown(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const isExploreActive = EXPLORE_LINKS.some((l) => pathname === l.href);
  const isResourcesActive = RESOURCE_LINKS.some((l) => pathname === l.href);

  return (
    <div className="sticky top-4 z-50 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
      <header
        ref={headerRef}
        className={`w-full rounded-full border backdrop-blur-2xl px-5 sm:px-6 h-14 flex items-center justify-between gap-4 transition-all duration-200 ${
          scrolled
            ? "border-[var(--border-panel)] bg-[var(--surface-dialog)] shadow-[var(--shadow-md)]"
            : "border-[var(--border-glass)] bg-[var(--surface-sidebar)] shadow-[var(--shadow-sm)]"
        }`}
      >
        {/* Wordmark */}
        <Link
          href="/"
          onClick={closeAll}
          aria-label="CloudWise Home"
          className="inline-flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight shrink-0"
        >
          <span className="w-8 h-8 rounded-[10px] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center shrink-0 shadow-[var(--shadow-xs)]">
            <Cloud className="w-4 h-4" strokeWidth={1.85} />
          </span>
          <span className="text-sm font-medium tracking-tight">CloudWise</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1"
        >
          <Link
            href="/workload"
            onClick={closeAll}
            aria-current={pathname === "/workload" ? "page" : undefined}
            className="site-nav-link"
          >
            Plan
          </Link>

          {/* Explore Dropdown */}
          <LiquidGlassDropdown
            label="Explore"
            active={isExploreActive}
            open={openMenu === "explore"}
            onToggle={() =>
              setOpenMenu((prev) => (prev === "explore" ? null : "explore"))
            }
          >
            {EXPLORE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={closeAll}
                aria-current={pathname === item.href ? "page" : undefined}
                className="block px-3 py-2 rounded-[10px] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] aria-[current=page]:text-[var(--text-primary)] aria-[current=page]:bg-[var(--bg-active)]"
              >
                {item.label}
              </Link>
            ))}
          </LiquidGlassDropdown>

          <Link
            href="/scenarios"
            onClick={closeAll}
            aria-current={
              pathname === "/scenarios" || pathname.startsWith("/scenario/")
                ? "page"
                : undefined
            }
            className="site-nav-link"
          >
            Saved
          </Link>

          <Link
            href="/compare"
            onClick={closeAll}
            aria-current={pathname === "/compare" ? "page" : undefined}
            className="site-nav-link"
          >
            Compare
          </Link>

          {/* Resources Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "resources"}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === "resources" ? null : "resources",
                )
              }
              className="site-nav-link"
              data-active={isResourcesActive || undefined}
            >
              <span>Resources</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  openMenu === "resources" ? "rotate-180" : ""
                }`}
              />
            </button>
            {openMenu === "resources" && (
              <div
                role="menu"
                className="absolute left-0 mt-2 w-48 rounded-[14px] border border-[var(--border-panel)] bg-[var(--surface-dialog)] backdrop-blur-xl shadow-[var(--shadow-md)] p-1.5"
              >
                {RESOURCE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={closeAll}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="block px-3 py-2 rounded-[10px] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] aria-[current=page]:text-[var(--text-primary)] aria-[current=page]:bg-[var(--bg-active)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <Link
            href="/account"
            onClick={closeAll}
            aria-current={pathname === "/account" ? "page" : undefined}
            className="hidden sm:inline-flex site-nav-link"
          >
            Account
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

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:!hidden glass-icon-btn"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Disclosure Menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden w-full mt-2 glass-card p-4 space-y-1"
        >
          {[
            { href: "/workload", label: "Plan Workload" },
            ...EXPLORE_LINKS,
            { href: "/scenarios", label: "Saved Scenarios" },
            { href: "/compare", label: "Compare Scenarios" },
            ...RESOURCE_LINKS,
            { href: "/account", label: "Account" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeAll}
              aria-current={pathname === item.href ? "page" : undefined}
              className="block px-3 py-2.5 rounded-[10px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] aria-[current=page]:text-[var(--text-primary)] aria-[current=page]:bg-[var(--bg-active)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
