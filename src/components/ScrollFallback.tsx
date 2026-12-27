"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollFallback() {
  const path = usePathname();
  useEffect(() => {
    if (
      CSS.supports("(animation-timeline: view()) and (animation-range: entry 0% entry 160px)") ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("cw-arrive");
        observer.unobserve(entry.target);
      }
    });
    const blocks = document.querySelectorAll(
      ".cw-feature, .cw-showcase, .cw-art, .cw-step, .cw-rise, main.page-enter .glass-card--panel"
    );
    for (const block of blocks) {
      if (block.getBoundingClientRect().top >= window.innerHeight) observer.observe(block);
    }
    return () => {
      observer.disconnect();
      for (const block of blocks) block.classList.remove("cw-arrive");
    };
  }, [path]);
  return null;
}
