# CloudWise AI — Architecture, Security, and Fallback

CloudWise AI adds two optional, context-aware intelligence capabilities on top of the deterministic ABES Cloud engines:
1. **Natural Language Workload Parser** (`POST /api/parse-workload`, surfaced on `/workload`)
2. **Context-Aware Cloud Advisory Assistant** (`POST /api/ai/assistant`, surfaced on `/assistant`)

## 1. Provider & Free-Tier Configuration

CloudWise uses **Groq's Free Tier** OpenAI-compatible Chat Completions API (`https://api.groq.com/openai/v1/chat/completions`) with strict JSON Schema structured outputs (`response_format.type = "json_schema"`).

Server-only environment variables (never exposed via `NEXT_PUBLIC_*`):
- `GROQ_API_KEY=` — Groq API key (optional; deterministic fallback runs without it)
- `GROQ_MODEL=openai/gpt-oss-20b` — Default free-tier model supporting structured JSON outputs

Typical Groq Free Tier baselines (per organization, per model; verify live limits in `console.groq.com/settings/limits`):
- ~30 requests/minute (RPM)
- ~1,000 requests/day (RPD)
- ~8,000 tokens/minute (TPM)

No payment method or paid plan is required or enabled.

## 2. Architecture & Grounding

```text
Browser (/workload or /assistant)
  → Next.js Route Handler (/api/parse-workload or /api/ai/assistant)
  → Supabase Auth check + Durable PostgreSQL rate limit (cloudwise.ai_rate_limits)
  → Deterministic CloudWise Engines (evaluateWorkload)
  → Groq Structured JSON API (sanitized workload + engine metrics only)
  → Zod response validation
  → UI (explicit approval on /workload, safe plain-text rendering on /assistant)
```

All prices, instance counts, savings, break-even months, and SLA breach hours are computed on the server by `evaluateWorkload()` (`src/lib/estimate.ts`). The language model only explains and contextualizes those verified outputs.

## 3. Security & Privacy Controls

- **Credential Isolation:** `GROQ_API_KEY` is read exclusively in `src/lib/ai/groq-client.ts` on the server.
- **Authenticated Access:** `POST /api/ai/assistant` requires an authenticated Supabase session (`401` otherwise). `POST /api/parse-workload` uses live Groq only when authenticated and `GROQ_API_KEY` is set.
- **Durable Rate Limiting:** `cloudwise.ai_rate_limits` (`supabase/migrations/002_ai_rate_limits.sql`, `REVOKE ALL` from `anon, authenticated`) enforces 15 requests per 10-minute window per user across serverless instances (`429` with `Retry-After`).
- **Payload & Prompt-Injection Guards:** Request body byte caps (`8 KB` parser / `16 KB` assistant), Zod validation, control-character stripping, prompt-injection pattern checks, and `15s` `AbortSignal.timeout`.
- **Minimal Data Transmission:** User emails, account IDs, secrets, and unrelated saved scenarios are never sent to Groq. External AI usage is disclosed in the UI.

## 4. Deterministic Fallback Behaviour

When `GROQ_API_KEY` is unset, the user is signed out (on `/workload`), or Groq returns `429`, times out, or produces malformed output:
- Both endpoints return a deterministic rule-based response (`source: "deterministic-fallback"`, `aiUsed: false`) clearly labeled **"Rule-Based Fallback"** — never misrepresented as live AI.
- All core CloudWise workflows (`/workload`, `/recommendation`, `/cost-comparison`, `/simulator`, `/scenarios`, `/compare`, PDF export) continue operating at 100% capacity with zero AI credentials.

## 5. Verification Status (Phase I & Phase J)

- **Live Groq API:** Verified `200 OK` structured JSON-schema response from `openai/gpt-oss-20b` using server-side `GROQ_API_KEY`.
- **Automated CI Suite:** `src/lib/__tests__/ai.test.ts` (`8/8` passed) and `tests/e2e.spec.ts` (`CloudWise AI page & workload proposal approval workflow`) verify mocked Groq responses, malformed JSON, `429` rate limits, provider outages, prompt injection, `401` unauthenticated access, and deterministic fallback.
