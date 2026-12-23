import "server-only";
import { supabaseAdmin } from "./supabase/admin";

/** Adds to the daily counts behind the dashboards. Counting must never break a user's answer, so it only logs. */
export async function countUsage(userId: string, mode: string, seconds = 0) {
  try {
    const { error } = await supabaseAdmin().rpc("count_usage", { p_user: userId, p_mode: mode, p_seconds: seconds });
    if (error) console.warn("[usage]", error.message);
  } catch (e) {
    console.warn("[usage]", e);
  }
}
