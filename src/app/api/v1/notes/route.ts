import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { allow, tooMany } from "@/lib/rate-limit";
import { cleanNotes } from "@/lib/web-notes";

/**
 * PUT /api/v1/notes — replaces the notes this device shares with the web dashboard.
 * The app only calls this when the user turned on "Show my notes on the web". An empty list removes them all.
 */
export async function PUT(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  if (!allow(`notes:${user.userId}`, 20)) return tooMany();
  const raw = await req.text();
  if (raw.length > 4_000_000) return Response.json({ error: "Too many notes." }, { status: 413 });
  let items;
  try {
    items = cleanNotes((JSON.parse(raw) as { items?: unknown }).items);
  } catch {
    items = null;
  }
  if (!items) return Response.json({ error: "Invalid notes." }, { status: 400 });
  const { error } = await supabaseAdmin().rpc("replace_web_notes", { p_user: user.userId, p_device: user.tokenId, p_items: items });
  if (error) return Response.json({ error: "Could not save your notes." }, { status: 500 });
  return Response.json({ ok: true, saved: items.length });
}
