import { supabaseAdmin } from "@/lib/supabase/admin";
import { randomToken, safeEqual, sha256B64Url, sha256Hex } from "@/lib/crypto";
import { DEVICE_TOKEN_DAYS, DEVICE_TOKEN_PREFIX } from "@/lib/device-auth";
import { allow, tooMany } from "@/lib/rate-limit";

/**
 * POST /api/desktop/token — the desktop app exchanges a one-time code (from invisicue://auth) plus its
 * PKCE code_verifier for a device token. Codes expire after 5 minutes and work once.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(`token:${ip}`, 10)) return tooMany();

  const body = (await req.json().catch(() => ({}))) as {
    code?: string;
    code_verifier?: string;
    device_name?: string;
    platform?: string;
  };
  const code = typeof body.code === "string" ? body.code : "";
  const verifier = typeof body.code_verifier === "string" ? body.code_verifier : "";
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(code) || !/^[A-Za-z0-9_-]{43,128}$/.test(verifier)) {
    return Response.json({ error: "Invalid sign-in request." }, { status: 400 });
  }

  const db = supabaseAdmin();
  const codeHash = sha256Hex(code);
  // Mark used atomically so a code can never be redeemed twice.
  const { data: row } = await db
    .from("desktop_auth_codes")
    .update({ used_at: new Date().toISOString() })
    .eq("code_hash", codeHash)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("user_id, code_challenge")
    .maybeSingle();
  if (!row || !safeEqual(sha256B64Url(verifier), row.code_challenge)) {
    return Response.json({ error: "This sign-in link has expired. Please try again from the app." }, { status: 400 });
  }

  const token = randomToken(DEVICE_TOKEN_PREFIX);
  const expires = new Date(Date.now() + DEVICE_TOKEN_DAYS * 86_400_000);
  const { error } = await db.from("device_tokens").insert({
    user_id: row.user_id,
    token_hash: sha256Hex(token),
    device_name: String(body.device_name || "Desktop app").slice(0, 80),
    platform: String(body.platform || "").slice(0, 20) || null,
    expires_at: expires.toISOString(),
  });
  if (error) return Response.json({ error: "Could not sign in. Try again." }, { status: 500 });

  return Response.json({ token, expiresAt: expires.toISOString() }, { headers: { "cache-control": "no-store" } });
}
