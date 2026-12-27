"use client";

export {
  LiquidGlassCard as GlassCard,
  LiquidGlassButton as GlassButton,
  LiquidGlassInput as GlassInput,
  LiquidGlassCard,
  LiquidGlassButton,
  LiquidGlassInput,
  LiquidGlassDropdown,
  LiquidGlassModal,
  LiquidGlassTooltip,
  LiquidGlassTabs,
  LiquidGlassSkeleton,
  AnimatedNavigationIndicator,
  AnimatedMetric,
} from "./LiquidGlass";

import React from "react";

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
