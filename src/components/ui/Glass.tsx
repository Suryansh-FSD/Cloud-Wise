"use client";

import React from "react";

export function GlassCard({
  children,
  interactive = false,
  panel = false,
  className = "",
}: {
  children: React.ReactNode;
  interactive?: boolean;
  panel?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`glass-card ${panel ? "glass-card--panel" : ""} ${
        interactive ? "glass-card--interactive" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassButton({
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

export function GlassInput({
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

export function GlassSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <label className="glass-switch" aria-label={ariaLabel}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="glass-switch__thumb" />
    </label>
  );
}

export function GlassLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="glass-loader" aria-label={label}>
        <span />
        <span />
        <span />
        <span />
      </div>
      <span className="text-xs text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}
