import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PLAN_LIMITS, TRIAL_MINUTES, usagePeriod } from "@/lib/plans";
import { SITE_URL } from "@/lib/config";

/** GET /api/v1/me — who is signed in to the desktop app, their plan and this month's usage. */
export async function GET(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  const { data: usage } = await supabaseAdmin()
    .from("usage")
    .select("ai_answers, listen_seconds")
    .eq("user_id", user.userId)
    .eq("period", usagePeriod(user.plan))
    .maybeSingle();
  const limits = PLAN_LIMITS[user.plan];
  return Response.json(
    {
      email: user.email,
      plan: user.plan,
      access: user.access,
      trialEndsAt: user.trialEndsAt,
      trialMinutes: TRIAL_MINUTES,
      subscriptionStatus: user.subscriptionStatus,
      currentPeriodEnd: user.currentPeriodEnd,
      usage: { aiAnswers: usage?.ai_answers ?? 0, listenSeconds: usage?.listen_seconds ?? 0 },
      limits,
      accountUrl: `${SITE_URL}/account`,
      upgradeUrl: `${SITE_URL}/account#upgrade`,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
