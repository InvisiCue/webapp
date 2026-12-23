"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";
import { PasswordField } from "@/components/PasswordField";

type Mode = "signin" | "signup" | "forgot";
type Note = { tone: "error" | "info"; text: string } | null;

const TITLE: Record<Mode, string> = {
  signin: "Sign in to InvisiCue",
  signup: "Create your account",
  forgot: "Reset your password",
};

/** Turns Supabase's messages into something a person can act on. */
function explain(message: string) {
  if (/invalid login credentials/i.test(message)) return "That email and password don't match. If you joined with Google, use the Google button.";
  if (/email not confirmed/i.test(message)) return "Confirm your email first. We sent you a link when you signed up.";
  if (/already registered/i.test(message)) return "You already have an account with this email. Sign in instead.";
  if (/rate limit|too many/i.test(message)) return "Too many tries. Wait a few minutes and try again.";
  if (/fetch/i.test(message)) return "Can't reach the sign-in service. Check your connection and try again.";
  return message;
}

async function googleEnabled() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
    });
    if (!res.ok) return true; // unsure: let the normal flow report it
    return ((await res.json()) as { external?: { google?: boolean } }).external?.google !== false;
  } catch {
    return true;
  }
}

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"google" | "form" | null>(null);
  const [note, setNote] = useState<Note>(
    params.get("error") ? { tone: "error", text: "That sign-in didn't finish. Please try again in this browser." } : null,
  );

  const callback = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;
  const fail = (text: string) => {
    setNote({ tone: "error", text: explain(text) });
    setBusy(null);
  };
  const go = (m: Mode) => {
    setMode(m);
    setNote(null);
  };

  async function google() {
    setBusy("google");
    setNote(null);
    if (!(await googleEnabled())) return fail("Google sign-in isn't switched on yet. Use your email and password.");
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback(next) } });
    if (error) fail(error.message);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy("form");
    setNote(null);
    const auth = createClient().auth;
    const address = email.trim();
    try {
      if (mode === "forgot") {
        const { error } = await auth.resetPasswordForEmail(address, { redirectTo: callback("/reset-password") });
        if (error) return fail(error.message);
        setNote({ tone: "info", text: "If that email has an account, a reset link is on its way. Open it in this browser." });
      } else if (mode === "signup") {
        const { data, error } = await auth.signUp({ email: address, password, options: { emailRedirectTo: callback(next) } });
        if (error) return fail(error.message);
        if (data.session) return window.location.assign(next);
        // Supabase hides whether an address is taken by returning a user with no identities.
        if (data.user && data.user.identities?.length === 0) return fail("already registered");
        setNote({ tone: "info", text: `We sent a link to ${address}. Open it in this browser to finish.` });
      } else {
        const { error } = await auth.signInWithPassword({ email: address, password });
        if (error) return fail(error.message);
        return window.location.assign(next);
      }
      setBusy(null);
    } catch (err) {
      fail(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  const button = { signin: "Sign in", signup: "Create account", forgot: "Send reset link" }[mode];

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{TITLE[mode]}</h1>
      <p className="mt-2 text-slate">
        {mode === "forgot" ? "Enter your email and we'll send you a link." : mode === "signup" ? "Your first 30 minutes are free." : "Welcome back."}
      </p>

      <div className="mt-8 space-y-6">
        {mode !== "forgot" && (
          <>
            <button
              type="button"
              onClick={() => void google()}
              disabled={busy !== null}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3 font-semibold text-ink ring-1 ring-black/15 transition hover:bg-mist disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
              </svg>
              {busy === "google" ? "Opening Google…" : "Continue with Google"}
            </button>
            <div className="flex items-center gap-3 text-sm text-grey">
              <span className="h-px flex-1 bg-black/10" /> or use your email <span className="h-px flex-1 bg-black/10" />
            </div>
          </>
        )}

        <form onSubmit={(e) => void submit(e)} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-xl px-4 py-3 ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-cue"
            />
          </div>
          {mode !== "forgot" && (
            <PasswordField
              value={password}
              onChange={setPassword}
              isNew={mode === "signup"}
              aside={
                mode === "signin" && (
                  <button type="button" onClick={() => go("forgot")} className="text-sm text-cue underline">
                    Forgot it?
                  </button>
                )
              }
            />
          )}
          {note && (
            <p role={note.tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ${note.tone === "error" ? "bg-red-50 text-red-700" : "bg-mist text-ink"}`}>
              {note.text}
            </p>
          )}
          <button
            type="submit"
            disabled={busy !== null}
            className="w-full rounded-full bg-cue px-5 py-3 font-semibold text-white transition hover:bg-cue-dark disabled:opacity-60"
          >
            {busy === "form" ? "One moment…" : button}
          </button>
        </form>

        <p className="text-center text-sm text-slate">
          {mode === "signin" ? "New here? " : mode === "signup" ? "Already have an account? " : ""}
          <button type="button" onClick={() => go(mode === "signin" ? "signup" : "signin")} className="font-semibold text-cue underline">
            {mode === "signin" ? "Create an account" : mode === "signup" ? "Sign in" : "Back to sign in"}
          </button>
        </p>
        <p className="text-center text-xs leading-5 text-grey">
          By continuing you agree to our <a href="/terms" className="underline">Terms</a> and{" "}
          <a href="/privacy-policy" className="underline">Privacy Policy</a>.
        </p>
      </div>
    </>
  );
}
