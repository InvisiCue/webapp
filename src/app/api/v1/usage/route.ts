import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { countUsage } from "@/lib/usage";
import { usagePeriod } from "@/lib/plans";

/** POST /api/v1/usage — the app reports how long a listening session lasted (capped at 2 hours per report). */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { listenSeconds?: number };
  const seconds = Math.round(Number(body.listenSeconds));
  if (!Number.isFinite(seconds) || seconds <= 0) return Response.json({ ok: true });
  await supabaseAdmin().rpc("add_listen_seconds", {
    p_user: user.userId,
    p_period: usagePeriod(user.plan),
    p_seconds: Math.min(seconds, 2 * 3600),
  });
  await countUsage(user.userId, "listen", Math.min(seconds, 2 * 3600));
  return Response.json({ ok: true });
}
