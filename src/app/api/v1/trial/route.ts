import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { BLOCKED, TRIAL_MINUTES } from "@/lib/plans";
import { allow, tooMany } from "@/lib/rate-limit";

/** POST /api/v1/trial — starts the free 30-minute session. The database makes sure it can only start once. */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  if (!allow(`trial:${user.userId}`, 6)) return tooMany();
  if (user.access === "pro") return Response.json({ access: "pro", trialEndsAt: null });
  if (user.access !== "trial_ready" && user.access !== "trial") {
    return Response.json({ error: BLOCKED[user.access], access: user.access, upgrade: true }, { status: 402 });
  }
  const { data: endsAt, error } = await supabaseAdmin().rpc("start_trial", { p_user: user.userId, p_minutes: TRIAL_MINUTES });
  if (error || !endsAt) return Response.json({ error: "Could not start your session. Try again." }, { status: 500 });
  return Response.json({ access: "trial", trialEndsAt: endsAt }, { headers: { "cache-control": "no-store" } });
}
