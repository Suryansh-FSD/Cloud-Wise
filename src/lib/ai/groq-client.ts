import { z } from "zod";

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";
const GROQ_CHAT_COMPLETIONS_URL =
  "https://api.groq.com/openai/v1/chat/completions";

export type GroqFailureReason =
  | "no_api_key"
  | "rate_limited"
  | "timeout"
  | "provider_error"
  | "malformed_response";

export interface GroqStructuredResult<T> {
  ok: boolean;
  data?: T;
  model: string;
  reason?: GroqFailureReason;
  statusCode?: number;
}

export interface GroqJsonSchemaSpec {
  name: string;
  schema: Record<string, unknown>;
}

/**
 * Calls Groq Chat Completions with strict JSON-schema structured output.
 * Reads credentials exclusively from server-side environment variables.
 */
export async function callGroqStructured<T>(options: {
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: GroqJsonSchemaSpec;
  validator: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
  maxTokens?: number;
  fetchImpl?: typeof fetch;
}): Promise<GroqStructuredResult<T>> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

  if (!apiKey) {
    return { ok: false, model, reason: "no_api_key" };
  }

  const timeoutMs = options.timeoutMs ?? 15_000;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const combinedSignal = options.signal
    ? AbortSignal.any([options.signal, timeoutSignal])
    : timeoutSignal;

  const fetcher = options.fetchImpl ?? fetch;

  const isGptOss = model.includes("gpt-oss");
  const buildBody = (strictSchema: boolean) => {
    const body: Record<string, unknown> = {
      model,
      temperature: 0.2,
      max_completion_tokens: options.maxTokens ?? 2500,
      messages: [
        {
          role: "system",
          content: strictSchema
            ? options.systemPrompt
            : `${options.systemPrompt} Respond with valid JSON only matching the exact schema.`,
        },
        { role: "user", content: options.userPrompt },
      ],
      response_format: strictSchema
        ? {
            type: "json_schema",
            json_schema: {
              name: options.jsonSchema.name,
              strict: true,
              schema: options.jsonSchema.schema,
            },
          }
        : { type: "json_object" },
    };
    if (isGptOss) {
      body.reasoning_effort = "low";
    }
    return body;
  };

  let response: Response | null = null;
  let errorCode: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const useStrict = attempt === 0;
    try {
      response = await fetcher(GROQ_CHAT_COMPLETIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: combinedSignal,
        body: JSON.stringify(buildBody(useStrict)),
      });
    } catch (err) {
      const isAbort =
        err instanceof Error &&
        (err.name === "AbortError" || err.name === "TimeoutError");
      console.error("[CloudWise AI] Groq network/timeout error", {
        model,
        reason: isAbort ? "timeout" : "provider_error",
      });
      return {
        ok: false,
        model,
        reason: isAbort ? "timeout" : "provider_error",
      };
    }

    if (response.status === 429) {
      console.warn("[CloudWise AI] Groq rate limited", { model, status: 429 });
      return {
        ok: false,
        model,
        reason: "rate_limited",
        statusCode: 429,
      };
    }

    if (response.ok) {
      errorCode = undefined;
      break;
    }

    errorCode = undefined;
    try {
      const errBody = (await response.json()) as {
        error?: { code?: string; type?: string };
      };
      errorCode = errBody?.error?.code || errBody?.error?.type;
    } catch {
      // Ignore non-JSON error body
    }

    if (useStrict && response.status === 400 && errorCode === "json_validate_failed") {
      console.warn("[CloudWise AI] Retrying with json_object after strict schema rejection", {
        model,
      });
      continue;
    }

    console.error("[CloudWise AI] Groq HTTP error", {
      model,
      status: response.status,
      errorCode: errorCode ?? "unknown",
    });
    return {
      ok: false,
      model,
      reason: "provider_error",
      statusCode: response.status,
    };
  }

  if (!response || !response.ok) {
    return {
      ok: false,
      model,
      reason: "provider_error",
      statusCode: response?.status,
    };
  }

  let rawBody: unknown;
  try {
    rawBody = await response.json();
  } catch {
    return { ok: false, model, reason: "malformed_response" };
  }

  const content = (
    rawBody as { choices?: Array<{ message?: { content?: unknown } }> }
  )?.choices?.[0]?.message?.content;

  if (typeof content !== "string" || !content.trim()) {
    return { ok: false, model, reason: "malformed_response" };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(content);
  } catch {
    return { ok: false, model, reason: "malformed_response" };
  }

  const validated = options.validator.safeParse(parsedJson);
  if (!validated.success) {
    console.warn("[CloudWise AI] Groq response failed schema validation", {
      model,
      issueCount: validated.error.issues.length,
    });
    return { ok: false, model, reason: "malformed_response" };
  }

  return {
    ok: true,
    data: validated.data,
    model,
  };
}
