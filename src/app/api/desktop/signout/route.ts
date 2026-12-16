import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** POST /api/desktop/signout — the app revokes its own device token. */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  await supabaseAdmin().from("device_tokens").update({ revoked_at: new Date().toISOString() }).eq("id", user.tokenId);
  return Response.json({ ok: true });
}
