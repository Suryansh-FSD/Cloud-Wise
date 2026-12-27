"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function ScrollFallback() {
  const path = usePathname();
  // Recharts mounts responsive plots after measuring their containers.
  // Observe wrappers once so tooltip updates never restart the drawing.
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const plots = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("cw-plot-in");
        plots.unobserve(target);
      }
    }, { threshold: 0.12 });

    const selector = ".recharts-wrapper";
    function register(root: Element) {
      if (root.matches(selector)) plots.observe(root);
      root.querySelectorAll(selector).forEach(plot => plots.observe(plot));
    }
    register(main);
    const mounts = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement) register(node);
        }
        for (const node of record.removedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches(selector)) plots.unobserve(node);
          node.querySelectorAll(selector).forEach(plot => plots.unobserve(plot));
        }
      }
    });
    mounts.observe(main, { childList: true, subtree: true });
    return () => {
      mounts.disconnect();
      plots.disconnect();
    };
  }, [path]);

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
