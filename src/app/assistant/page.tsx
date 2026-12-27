"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Compass,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { GlassButton, GlassCard, GlassInput, LiquidGlassSkeleton } from "@/components/ui/Glass";
import { useWorkload } from "@/context/WorkloadContext";
import type { AssistantReply } from "@/lib/ai/fallback";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  reply?: AssistantReply;
}

const QUICK_PROMPTS = [
  "Why is this service and deployment model recommended for my workload?",
  "Explain my 5-way monthly cost comparison and cheapest option.",
  "How does the 1-hour scale-up delay affect SLA breaches here?",
  "What happens if traffic doubles during peak hours?",
  "Explain IaaS, PaaS, and SaaS in simple terms for a beginner.",
  "How can I reduce over-provisioning waste and monthly spend?",
];

export default function AssistantPage() {
  const { workload, estimate } = useWorkload();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    if (!supabaseUrl || !supabaseKey) {
      Promise.resolve().then(() => {
        if (active) setSignedIn(false);
      });
      return () => {
        active = false;
      };
    }
    import("@supabase/ssr").then(({ createBrowserClient }) => {
      if (!active) return;
      const client = createBrowserClient(supabaseUrl, supabaseKey);
      client.auth.getSession().then(({ data }) => {
        if (active) setSignedIn(Boolean(data.session?.user));
      });
      const { data: sub } = client.auth.onAuthStateChange((_, session) => {
        if (active) setSignedIn(Boolean(session?.user));
      });
      unsubscribe = () => sub.subscription.unsubscribe();
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  async function sendQuery(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    setErrorMsg(null);
    idSeqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${idSeqRef.current}`,
      role: "user",
      content: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const history = nextMessages
        .slice(-6, -1)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history,
          workload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            (res.status === 401
              ? "Please sign in on Account to use CloudWise AI."
              : res.status === 429
                ? "AI rate limit reached. Please wait a few minutes and try again."
                : "Unable to reach CloudWise AI right now."),
        );
        return;
      }

      const reply = data as AssistantReply;
      idSeqRef.current += 1;
      const replyId = `a-${idSeqRef.current}`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: "assistant",
          content: reply.answer,
          reply,
        },
      ]);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setErrorMsg("Request cancelled.");
      } else {
        setErrorMsg("Network error while contacting CloudWise AI.");
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function handleCancel() {
    abortRef.current?.abort();
  }

  return (
    <AppShell
      title="CloudWise AI"
      subtitle="Context-aware cloud architecture advisor grounded in your active workload and deterministic ABES calculations"
      actions={
        messages.length > 0 ? (
          <GlassButton
            size="sm"
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </GlassButton>
        ) : undefined
      }
    >
      <div className="space-y-8">
      {/* Disclosure + Active Context */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <GlassCard panel className="lg:col-span-2 flex items-start gap-3.5">
          <ShieldCheck
            className="w-5 h-5 text-[var(--text-primary)] shrink-0 mt-0.5"
            strokeWidth={1.85}
          />
          <div className="space-y-1.5 text-sm text-[var(--text-secondary)]">
            <div className="type-card-title">
              External AI Disclosure &amp; Grounded Calculations
            </div>
            <p className="max-w-[68ch] leading-[1.6]">
              Questions are sent to the external Groq API using only your active
              workload parameters and deterministic CloudWise metrics. User
              emails, secrets, and private saved scenarios are never transmitted.
              If Groq is unavailable, CloudWise falls back to a clearly labeled
              rule-based summary.
            </p>
          </div>
        </GlassCard>

        <GlassCard panel className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="type-eyebrow">
              Active Context
            </span>
            <span className="mono-badge">
              {estimate.recommendation.serviceModel.recommendedModel} •{" "}
              {estimate.recommendation.deploymentModel.recommendedModel}
            </span>
          </div>
          <div className="type-card-title truncate">
            {workload.workloadName}
          </div>
          <div className="text-sm text-[var(--text-secondary)] tabular-nums">
            {workload.users.toLocaleString("en-IN")} users · Peak{" "}
            {estimate.recommendation.peakTrafficRps} req/s · Cheapest ₹
            {estimate.costComparison.cheapestMonthlyInr.toLocaleString("en-IN")}
            /mo
          </div>
        </GlassCard>
      </div>

      {/* Authentication Gate */}
      {signedIn === false && (
        <GlassCard panel className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Compass className="w-5 h-5 text-[var(--text-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="type-card-title">
                Sign in required for CloudWise AI
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                AI requests are authenticated and rate-limited per account.
                Manual workload planning, cost comparison, and elasticity
                simulation remain available without signing in.
              </p>
            </div>
          </div>
          <Link href="/account" className="glass-btn glass-btn--primary glass-btn--sm shrink-0">
            Sign in on Account
          </Link>
        </GlassCard>
      )}

      {/* Quick Prompts */}
      <div>
        <div className="type-eyebrow mb-3">
          Suggested questions for {workload.workloadName}
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={busy || signedIn === false}
              onClick={() => sendQuery(q)}
              className="glass-btn glass-btn--sm !h-auto py-1.5 text-left"
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Thread */}
      <GlassCard panel className="space-y-4">
        {messages.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles className="w-6 h-6 mx-auto text-[var(--text-muted)]" />
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Ask CloudWise AI about your architecture
            </div>
            <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
              Ask for cost explanations, scaling trade-offs, what-if surge
              guidance, or plain-English cloud concepts.
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                data-speaker={m.role}
                className={`page-enter rounded-[16px] p-4 border ${
                  m.role === "user"
                    ? "border-[var(--border-panel)] bg-[var(--bg-subtle)] ml-auto max-w-2xl"
                    : "border-[var(--border-hairline)] bg-[var(--surface-input)] max-w-3xl"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[13px] font-medium text-[var(--text-muted)]">
                    {m.role === "user" ? "You" : "CloudWise AI"}
                  </span>
                  {m.reply && (
                    <span
                      className={`mono-badge ${
                        m.reply.aiUsed ? "mono-badge--solid" : ""
                      }`}
                    >
                      {m.reply.aiUsed
                        ? `Groq AI${m.reply.model ? ` (${m.reply.model})` : ""}`
                        : "Rule-Based Fallback"}
                    </span>
                  )}
                </div>

                <p className="text-base text-[var(--text-primary)] leading-[1.6] whitespace-pre-wrap">
                  {m.content}
                </p>

                {m.reply && (
                  <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
                    {m.reply.keyMetricsUsed.length > 0 && (
                      <div>
                        <div className="font-medium text-[var(--text-secondary)] mb-1">
                          Verified CloudWise Metrics
                        </div>
                        <ul className="space-y-0.5 text-[var(--text-muted)]">
                          {m.reply.keyMetricsUsed.map((metric) => (
                            <li key={metric}>• {metric}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {m.reply.optimizationSuggestions.length > 0 && (
                      <div>
                        <div className="font-medium text-[var(--text-secondary)] mb-1">
                          Optimization Suggestions
                        </div>
                        <ul className="space-y-0.5 text-[var(--text-muted)]">
                          {m.reply.optimizationSuggestions.map((tip) => (
                            <li key={tip}>• {tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {m.reply.whatIfHint && (
                      <div className="text-[var(--text-secondary)]">
                        <span className="font-medium">What-if next step:</span>{" "}
                        {m.reply.whatIfHint}
                      </div>
                    )}

                    <div className="text-[11px] text-[var(--text-muted)]">
                      {m.reply.notice}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div
                aria-live="polite"
                aria-label="CloudWise AI is thinking"
                className="rounded-[16px] p-4 border border-[var(--border-hairline)] bg-[var(--surface-input)] max-w-3xl space-y-2.5"
              >
                <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  CloudWise AI · Evaluating context
                  <span className="cw-thinking" aria-hidden="true"><i /><i /><i /></span>
                </div>
                <LiquidGlassSkeleton className="h-3.5 w-3/4" />
                <LiquidGlassSkeleton className="h-3.5 w-1/2" />
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[var(--border-hairline)]"
        >
          <div className="flex-1">
            <label htmlFor="ai-question-input" className="sr-only">
              Ask CloudWise AI
            </label>
            <GlassInput
              id="ai-question-input"
              type="text"
              maxLength={1500}
              disabled={busy || signedIn === false}
              placeholder={
                signedIn === false
                  ? "Sign in on Account to ask CloudWise AI..."
                  : "Ask about your architecture, costs, scaling, or cloud concepts..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          {busy ? (
            <GlassButton
              type="button"
              onClick={handleCancel}
              aria-label="Cancel AI request"
            >
              <Square className="w-3.5 h-3.5" />
              Stop
            </GlassButton>
          ) : (
            <GlassButton
              type="submit"
              variant="primary"
              disabled={!input.trim() || signedIn === false}
            >
              <Send className="w-3.5 h-3.5" />
              Ask AI
            </GlassButton>
          )}
        </form>
      </GlassCard>
      </div>
    </AppShell>
  );
}
