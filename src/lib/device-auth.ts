import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import { sha256Hex } from "./crypto";
import { accessFor, inWrapUp, planFor, type Access, type PlanId } from "./plans";

export type DeviceUser = {
  userId: string;
  tokenId: string;
  email: string | null;
  plan: PlanId;
  access: Access;
  wrapUp: boolean;
  trialEndsAt: string | null;
  subscriptionStatus: string | null;
  currentPeriodEnd: string | null;
};

export const DEVICE_TOKEN_PREFIX = "ivc_";
export const DEVICE_TOKEN_DAYS = 90;

/** Authenticates a desktop app request ("Authorization: Bearer ivc_..."). Returns null when invalid. */
export async function authenticateDevice(req: Request): Promise<DeviceUser | null> {
  const header = req.headers.get("authorization") || "";
  const match = /^Bearer (ivc_[A-Za-z0-9_-]{20,100})$/.exec(header);
  if (!match) return null;

  const db = supabaseAdmin();
  const { data: token } = await db
    .from("device_tokens")
    .select("id, user_id, expires_at, revoked_at, last_used_at")
    .eq("token_hash", sha256Hex(match[1]))
    .maybeSingle();
  if (!token || token.revoked_at || new Date(token.expires_at) < new Date()) return null;

  const { data: profile } = await db
    .from("profiles")
    .select("email, plan, subscription_status, current_period_end, trial_card_at, trial_card_reused, trial_started_at, trial_ends_at")
    .eq("id", token.user_id)
    .maybeSingle();
  if (!profile) return null;

  // Touch last_used_at at most every 10 minutes to save writes.
  if (!token.last_used_at || Date.now() - new Date(token.last_used_at).getTime() > 10 * 60_000) {
    const version = req.headers.get("x-invisicue-version") || "";
    const used = { last_used_at: new Date().toISOString() };
    const { error } = await db
      .from("device_tokens")
      .update(/^\d+\.\d+\.\d+$/.test(version) ? { ...used, app_version: version } : used)
      .eq("id", token.id);
    if (error) await db.from("device_tokens").update(used).eq("id", token.id); // before migration 0002
  }

  const access = accessFor(profile);
  return {
    userId: token.user_id,
    tokenId: token.id,
    email: profile.email,
    plan: planFor(access),
    access,
    wrapUp: inWrapUp(profile),
    trialEndsAt: profile.trial_ends_at,
    subscriptionStatus: profile.subscription_status,
    currentPeriodEnd: profile.current_period_end,
  };
}

export function unauthorized() {
  return Response.json({ error: "Please sign in again." }, { status: 401 });
}
