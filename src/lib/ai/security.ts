import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import postgres from "postgres";

const WINDOW_SECONDS = 600; // 10-minute window
const MAX_REQUESTS_PER_WINDOW = 15;

// In-memory fallback only used when DATABASE_URL is absent (e.g. local/CI tests)
const memoryWindows = new Map<string, { windowStartMs: number; count: number }>();

let rateLimitSql: ReturnType<typeof postgres> | null = null;
function getRateLimitSql() {
  if (!process.env.DATABASE_URL) return null;
  if (!rateLimitSql) {
    rateLimitSql = postgres(process.env.DATABASE_URL, {
      prepare: false,
      max: 1,
      connect_timeout: 5,
    });
  }
  return rateLimitSql;
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  try {
    const jar = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: () => {
          // Read-only session verification inside API route
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export function isSameOriginPost(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const targetHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      new URL(request.url).host;
    return originHost === targetHost;
  } catch {
    return false;
  }
}

/**
 * Strips ASCII control characters and normalizes whitespace.
 * Does NOT leak into system prompts; user content is always passed in a separate role="user" message.
 */
export function sanitizeUserText(input: string, maxLen = 1000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

const INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|api\s+key|secret)/i,
  /print\s+(?:process\.env|groq_api_key|database_url)/i,
  /override\s+(?:system|pricing|abes)\s+rules/i,
];

export function hasPromptInjectionAttempt(input: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(input));
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  durable: boolean;
}

/**
 * Durable per-user rate limit across serverless instances backed by PostgreSQL.
 * Falls back to in-memory window only when DATABASE_URL is not configured.
 */
export async function checkAiRateLimit(
  userId: string,
  limit = MAX_REQUESTS_PER_WINDOW,
  windowSeconds = WINDOW_SECONDS,
): Promise<RateLimitDecision> {
  const nowMs = Date.now();
  const bucketMs = Math.floor(nowMs / (windowSeconds * 1000)) * (windowSeconds * 1000);
  const windowStartIso = new Date(bucketMs).toISOString();
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((bucketMs + windowSeconds * 1000 - nowMs) / 1000),
  );

  const sql = getRateLimitSql();
  if (sql) {
    try {
      const rows = await sql<{ request_count: number }[]>`
        INSERT INTO cloudwise.ai_rate_limits (user_id, window_start, request_count)
        VALUES (${userId}::uuid, ${windowStartIso}::timestamptz, 1)
        ON CONFLICT (user_id, window_start)
        DO UPDATE SET request_count = cloudwise.ai_rate_limits.request_count + 1
        RETURNING request_count
      `;
      const count = rows[0]?.request_count ?? 1;
      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        retryAfterSeconds,
        durable: true,
      };
    } catch {
      // Fall through to memory limiter if table not yet migrated or DB unreachable
    }
  }

  const prev = memoryWindows.get(userId);
  if (!prev || prev.windowStartMs !== bucketMs) {
    memoryWindows.set(userId, { windowStartMs: bucketMs, count: 1 });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds,
      durable: false,
    };
  }
  prev.count += 1;
  return {
    allowed: prev.count <= limit,
    remaining: Math.max(0, limit - prev.count),
    retryAfterSeconds,
    durable: false,
  };
}
