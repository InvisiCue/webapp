"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { randomToken, sha256Hex } from "@/lib/crypto";

/** Creates a one-time code bound to the app's PKCE challenge and hands it to the app via invisicue:// */
export async function approveDesktop(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/login");

  const state = String(formData.get("state") || "");
  const challenge = String(formData.get("code_challenge") || "");
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(state) || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) redirect("/account");

  const code = randomToken("", 32);
  const { error } = await supabaseAdmin().from("desktop_auth_codes").insert({
    code_hash: sha256Hex(code),
    user_id: user.id,
    code_challenge: challenge,
    expires_at: new Date(Date.now() + 5 * 60_000).toISOString(),
  });
  if (error) redirect("/account");

  redirect(`/desktop/done?${new URLSearchParams({ code, state })}`);
}
