"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PasswordField } from "@/components/PasswordField";

export function ResetForm({ email }: { email: string }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.updateUser({ password });
    if (!error) return window.location.assign("/account");
    setError(error.message);
    setBusy(false);
  }

  return (
    <form onSubmit={(e) => void save(e)} className="mt-6 space-y-4">
      <p className="text-slate">For {email}</p>
      <PasswordField value={password} onChange={setPassword} isNew label="New password" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-cue px-5 py-3 font-semibold text-white hover:bg-cue-dark disabled:opacity-60">
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
