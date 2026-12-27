"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { GlassCard, GlassButton, GlassInput } from "@/components/ui/Glass";
import Link from "next/link";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const client = url && key ? createBrowserClient(url, key) : null;

export default function Account() {
  const [user, setUser] = useState<string>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [signup, setSignup] = useState(false);
  useEffect(() => {
    let active = true;
    if (typeof window !== "undefined") {
      const err = new URLSearchParams(window.location.search).get("error");
      if (err) {
        Promise.resolve().then(() => {
          if (active) {
            setMessage(
              "Google sign-in could not be completed. Please try again.",
            );
          }
        });
      }
    }
    if (!client) return () => { active = false; };
    const { data } = client.auth.onAuthStateChange((_, session) =>
      setUser(session?.user.email),
    );
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function signInWithGoogle() {
    if (!client) return;
    setMessage("");
    setBusy(true);
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) {
        setMessage(error.message);
        setBusy(false);
      }
    } catch {
      setMessage("Could not start Google sign-in. Please retry.");
      setBusy(false);
    }
  }
  async function submit(
    mode: "login" | "signup" | "recover" | "update" | "logout",
  ) {
    if (!client) return;
    setMessage("");
    setBusy(true);
    const redirectTo = location.origin + "/account";
    try {
      const auth = client.auth;
      const result = await (mode === "logout"
        ? auth.signOut()
        : mode === "update"
          ? auth.updateUser({ password })
          : mode === "recover"
            ? auth.resetPasswordForEmail(email, { redirectTo })
            : mode === "signup"
              ? auth.signUp({
                  email,
                  password,
                  options: { emailRedirectTo: redirectTo },
                })
              : auth.signInWithPassword({ email, password }));
      if (result.error) {
        setMessage(result.error.message);
        return;
      }
      setPassword("");
      setMessage(
        {
          login: "Signed in.",
          signup: "Check your email if confirmation is required.",
          recover:
            "If registered, check your email. Open the link here and choose a new password.",
          update: "Password updated.",
          logout: "Signed out.",
        }[mode],
      );
    } catch {
      setMessage("Could not reach sign-in. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AppShell title="Account" subtitle="Private scenario library">
      <div className="max-w-lg mx-auto py-4">
        <GlassCard panel className="space-y-5">
          <div>
            <h2 className="type-card-title">
              {user
                ? "Your workspace"
                : signup
                  ? "Create an account"
                  : "Welcome back"}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-[1.55]">
              {user ||
                "Explore freely. Sign in to save, compare and share your workloads."}
            </p>
          </div>
          {!client ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Account access needs Supabase configuration. You can still run
              simulations.
            </p>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(user ? "update" : signup ? "signup" : "login");
              }}
            >
              {!user && (
                <div>
                  <label htmlFor="account-email" className="type-field-label">
                    Email
                  </label>
                  <GlassInput
                    id="account-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              )}
              <div>
                <label htmlFor="account-password" className="type-field-label">
                  {user ? "New password" : "Password"}
                </label>
                <GlassInput
                  id="account-password"
                  type="password"
                  minLength={8}
                  required
                  autoComplete={
                    user || signup ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-3">
                <GlassButton disabled={busy} variant="primary" type="submit">
                  {user
                    ? "Update password"
                    : signup
                      ? "Create account"
                      : "Sign in"}
                </GlassButton>
                {!user && (
                  <>
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
                      <span>OR</span>
                      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
                    </div>
                    <GlassButton
                      type="button"
                      disabled={busy}
                      onClick={signInWithGoogle}
                    >
                      Continue with Google
                    </GlassButton>
                  </>
                )}
              </div>
              <div className="flex gap-4 flex-wrap text-sm">
                {user ? (
                  <>
                    <Link href="/scenarios">Open library ↗</Link>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => submit("logout")}
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setSignup(!signup)}>
                      {signup ? "Use existing account" : "Create account"}
                    </button>
                    <button
                      type="button"
                      disabled={!email || busy}
                      onClick={() => submit("recover")}
                    >
                      Reset password
                    </button>
                  </>
                )}
              </div>
              <p role="status">{message}</p>
            </form>
          )}
        </GlassCard>
      </div>
    </AppShell>
  );
}
