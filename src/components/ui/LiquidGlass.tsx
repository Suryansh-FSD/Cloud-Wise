"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

export function LiquidGlassCard({
  children,
  interactive = false,
  panel = false,
  specular = false,
  className = "",
}: {
  children: React.ReactNode;
  interactive?: boolean;
  panel?: boolean;
  specular?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!specular || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onPointerMove={specular ? handlePointerMove : undefined}
      className={`glass-card ${panel ? "glass-card--panel" : ""} ${
        interactive ? "glass-card--interactive" : ""
      } ${specular ? "liquid-specular" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function LiquidGlassButton({
  children,
  variant = "glass",
  size = "md",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "glass" | "primary";
  size?: "sm" | "md" | "lg";
}) {
  const variantClass = variant === "primary" ? "glass-btn--primary" : "";
  const sizeClass =
    size === "sm" ? "glass-btn--sm" : size === "lg" ? "glass-btn--lg" : "";

  return (
    <button
      {...props}
      className={`glass-btn ${variantClass} ${sizeClass} ${className}`}
    >
      {children}
    </button>
  );
}

export function LiquidGlassInput({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="glass-input-wrap">
      <input {...props} className={`glass-input ${className}`} />
      <span className="glass-input-highlight" aria-hidden="true" />
    </div>
  );
}

export function LiquidGlassDropdown({
  label,
  active,
  open,
  onToggle,
  children,
}: {
  label: string;
  active?: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={onToggle}
        className="site-nav-link"
        data-active={active || undefined}
      >
        <span>{label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 mt-2 w-52 glass-dialog glass-dialog-enter p-1.5 z-50"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function LiquidGlassModal({
  open,
  onClose,
  labelledBy,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  children: React.ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[4px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className={`glass-dialog glass-dialog-enter w-full max-w-md p-6 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

export function LiquidGlassTooltip({
  label,
  explanation,
}: {
  label: string;
  explanation: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const tooltipId = useId();
  const open = hovered || focused || pinned;

  return (
    <span
      className="relative inline-flex items-center align-middle ml-1"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={`Explain ${label}`}
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onClick={() => setPinned((v) => !v)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setPinned(false);
        }}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.85} />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="glass-dialog glass-dialog-enter absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-40 w-60 !rounded-[12px] px-3 py-2 text-xs font-normal leading-relaxed text-[var(--text-secondary)] pointer-events-none"
        >
          <span className="block font-medium text-[var(--text-primary)] mb-0.5">
            {label}
          </span>
          {explanation}
        </span>
      )}
    </span>
  );
}

export function LiquidGlassTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
}: {
  tabs: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div className="glass-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={`glass-tab ${value === tab.id ? "active" : ""}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function LiquidGlassSkeleton({
  className = "h-4 w-full",
}: {
  className?: string;
}) {
  return <div className={`glass-skeleton ${className}`} aria-hidden="true" />;
}

export function AnimatedNavigationIndicator({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`w-1.5 h-1.5 rounded-full transition-all duration-200 shrink-0 ${
        active
          ? "bg-[var(--text-primary)] scale-100 opacity-100"
          : "bg-[var(--text-muted)] scale-0 opacity-0"
      }`}
    />
  );
}

export function AnimatedMetric({
  value,
  format = (n) => n.toLocaleString("en-IN"),
}: {
  value: number;
  format?: (n: number) => string;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (
      from === value ||
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      Promise.resolve().then(() => setDisplay(value));
      return;
    }

    let raf = 0;
    const duration = 260;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className="tabular-nums">{format(display)}</span>;
}
