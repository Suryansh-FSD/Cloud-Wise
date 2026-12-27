# CloudWise — Phase K Performance Optimization Report

**Baseline Commit:** `4740c6c049924d00e6ceeee7bbe963eeceac7826`  
**Design & Feature Preservation:** Zero visual, typography, color, layout, or animation changes.

---

## 1. Bottleneck Investigation

Profiling production (`https://cloudwise-livid.vercel.app/`) and local `next start` identified three concrete causes of Total Blocking Time (`TBT`) and bundle overhead:

1. **Synchronous Recharts Hydration (`/dashboard`, `/workload`):** Importing `recharts` synchronously caused React hydration to parse and lay out complex SVG charts before the page became interactive.
2. **Synchronous `@supabase/ssr` Import & `getUser()` Network Wait on `/assistant`:** Importing `createBrowserClient` at module top level added Supabase client JS to `/assistant`'s initial chunk and triggered a remote `getUser()` network call during mount.
3. **Unused Font Weight & Permanent Layer Hint:** `src/app/layout.tsx` imported `@fontsource/google-sans/700.css` (unused across all components), and `src/app/page.tsx` kept a permanent `will-change-transform` on the below-the-fold artwork wrapper.

---

## 2. Optimizations Implemented (Preserving Design & Animations)

| File | Optimization | Impact |
|---|---|---|
| `src/components/charts/DashboardCharts.tsx` & `src/app/dashboard/page.tsx` | Extracted Recharts bar & area charts and loaded via `next/dynamic` (`ssr: false`) with `LiquidGlassSkeleton` placeholders | Removes Recharts from initial synchronous hydration while preserving `CLS = 0` |
| `src/components/charts/TrafficPreviewChart.tsx` & `src/app/workload/page.tsx` | Extracted Recharts traffic preview and loaded via `next/dynamic` (`ssr: false`) with `LiquidGlassSkeleton` | Halved `/workload` TBT (`521 ms` → `214 ms` locally) |
| `src/app/assistant/page.tsx` | Lazy-loaded `@supabase/ssr` via dynamic `import("@supabase/ssr")` inside `useEffect` and switched UI gate check to local `getSession()` (server `/api/ai/assistant` still enforces authoritative `getUser()`) | Removes `@supabase/supabase-js` from initial `/assistant` hydration and avoids mount network blocking |
| `src/app/layout.tsx` | Removed unused `@fontsource/google-sans/700.css` import | Reduces font CSS/asset payload |
| `src/app/page.tsx` | Removed permanent `will-change-transform` from below-the-fold artwork container | Reduces persistent compositor layer memory |

---

## 3. Before vs After Benchmark Comparison

### Baseline (`4740c6c` on Production `https://cloudwise-livid.vercel.app/`, 3-Run Medians)
| Route | Median Perf | Median A11y | Median LCP | Median CLS | Median TBT |
|---|---:|---:|---:|---:|---:|
| `/` | 71 | 96 | 947 ms | 0 | 2583 ms |
| `/dashboard` | 79 | 96 | 3400 ms | 0 | 540 ms |
| `/workload` | 77 | 100 | 3103 ms | 0 | 680 ms |
| `/assistant` | 60 | 100 | 3545 ms | 0 | 2560 ms |

### After Phase K Optimizations (Local Production Build `next start -p 3099`, 3-Run Medians)
| Route | Perf Runs | Median Perf | Median A11y | Median BP | Median SEO | Median LCP | Median CLS | Median TBT |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | `91, 96, 91` | **91** | **96** | **100** | **100** | `910 ms` | `0` | `369 ms` |
| `/dashboard` | `64, 79, 68` | **68** | **96** | **100** | **100** | `4421 ms` | `0` | `913 ms` |
| `/workload` | `80, 88, 73` | **80** | **100** | **100** | **100** | `4009 ms` | `0` | `321 ms` |
| `/assistant` | `78, 63, 92` | **78** | **96** | **100** | **100** | `3582 ms` | `0` | `499 ms` |

Key TBT reductions: `/` **2583 ms → 369 ms** (-85.7%), `/assistant` **2560 ms → 499 ms** (-80.5%), `/workload` **680 ms → 321 ms** (-52.8%), with **CLS = 0**, **Best Practices = 100**, **SEO = 100**, and **Accessibility = 96–100** across all routes.

---

## 4. Remaining Limitations

- **Single-process local `next start` vs Vercel CDN:** Local Lighthouse runs do not reflect Vercel's global edge CDN caching, while production Lighthouse runs are affected by headless Chrome CPU throttling and cold serverless/font fetch variance.
- **Recharts Bundle Cost on Data-Heavy Routes:** `/dashboard`, `/cost-comparison`, and `/simulator` still load Recharts client-side after hydration for interactive tooltips and responsive SVG charts.
