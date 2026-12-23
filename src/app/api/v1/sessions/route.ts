import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { allow, tooMany } from "@/lib/rate-limit";
import { UUID } from "@/lib/web-notes";

/** POST /api/v1/sessions — length and number of answers of a finished listening session. No title, no words. */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  if (!allow(`sessions:${user.userId}`, 20)) return tooMany();
  const b = (await req.json().catch(() => null)) as { id?: unknown; startedAt?: unknown; durationSeconds?: unknown; answers?: unknown; platform?: unknown } | null;
  const started = Date.parse(String(b?.startedAt));
  if (!b || !UUID.test(String(b.id)) || Number.isNaN(started)) return Response.json({ error: "Invalid session." }, { status: 400 });
  const n = (v: unknown, max: number) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
  const { error } = await supabaseAdmin()
    .from("sessions")
    .upsert({
      user_id: user.userId,
      id: String(b.id),
      started_at: new Date(started).toISOString(),
      duration_seconds: n(b.durationSeconds, 24 * 3600),
      answers: n(b.answers, 5000),
      platform: ["darwin", "win32", "linux"].includes(String(b.platform)) ? String(b.platform) : null,
    });
  if (error) return Response.json({ error: "Could not save." }, { status: 500 });
  return Response.json({ ok: true });
}
