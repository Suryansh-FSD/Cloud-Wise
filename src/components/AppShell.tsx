"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { JourneyBar } from "./JourneyBar";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { WorkspaceSidebar } from "./WorkspaceSidebar";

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

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip">
      <SiteHeader />

      <div className="relative z-10 flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-10 items-start">
          <WorkspaceSidebar />

          <main
            key={pathname}
            className="flex-1 min-w-0 w-full page-enter"
          >
            {(title || subtitle || actions) && (
              <div className="mb-8 pb-7 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
                <div className="min-w-0">
                  {title && (
                    <h1
                      className="font-medium tracking-[-0.025em] text-[var(--text-primary)] leading-[1.15]"
                      style={{ fontSize: "var(--type-page)" }}
                    >
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-[1.55] max-w-3xl">
                      {subtitle}
                    </p>
                  )}
                </div>
                {actions && (
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {actions}
                  </div>
                )}
              </div>
            )}

            {children}

            <JourneyBar />
          </main>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
