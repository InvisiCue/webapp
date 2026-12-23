import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { BLOCKED, PLAN_LIMITS, usagePeriod } from "@/lib/plans";
import { allow, tooMany } from "@/lib/rate-limit";

/**
 * POST /api/v1/stt-token — gives the desktop app a one-time AssemblyAI streaming token.
 * The permanent AssemblyAI key never leaves the server. Pro or the free session; capped per session and per month.
 */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  if (!allow(`stt:${user.userId}`, 6)) return tooMany();

  if (user.access !== "pro" && user.access !== "trial") {
    return Response.json({ error: BLOCKED[user.access], access: user.access, upgrade: user.access !== "trial_ready" }, { status: 402 });
  }
  const limits = PLAN_LIMITS[user.plan];
  const trialLeft = user.access === "trial" ? Math.floor((new Date(user.trialEndsAt!).getTime() - Date.now()) / 1000) : Infinity;
  // The speech service's shortest session is 60 seconds.
  if (trialLeft < 60) return Response.json({ error: BLOCKED.trial_over, access: "trial_over", upgrade: true }, { status: 402 });

  const key = process.env.ASSEMBLYAI_API_KEY;
  if (!key) return Response.json({ error: "Listening is not configured yet." }, { status: 503 });

  const { data: remaining, error } = await supabaseAdmin().rpc("consume_stt_session", {
    p_user: user.userId,
    p_period: usagePeriod(user.plan),
    p_session_limit: limits.sttSessions,
    p_seconds_limit: limits.listenSeconds,
  });
  if (error) return Response.json({ error: "Could not check your usage. Try again." }, { status: 500 });
  if (remaining === -1) {
    return Response.json({ error: user.plan === "trial" ? BLOCKED.trial_over : "You've used this month's listening hours. Contact us if you need more.", upgrade: user.plan === "trial" }, { status: 402 });
  }

  const maxSession = Math.max(60, Math.min(2 * 3600, Number(remaining), trialLeft));
  const res = await fetch(
    `https://streaming.assemblyai.com/v3/token?expires_in_seconds=60&max_session_duration_seconds=${maxSession}`,
    { headers: { authorization: key }, cache: "no-store" },
  );
  if (!res.ok) {
    console.error("[stt-token]", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "Listening service is busy. Try again." }, { status: 503 });
  }
  const { token } = (await res.json()) as { token: string };

  const params = new URLSearchParams({
    token,
    sample_rate: "16000",
    encoding: "pcm_s16le",
    speech_model: process.env.ASSEMBLYAI_SPEECH_MODEL || "assemblyai-stt-3-7-realtime",
  });
  return Response.json(
    { url: `wss://streaming.assemblyai.com/v3/ws?${params}`, maxSessionSeconds: maxSession },
    { headers: { "cache-control": "no-store" } },
  );
}
