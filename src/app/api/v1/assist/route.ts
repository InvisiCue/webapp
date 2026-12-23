import { authenticateDevice, unauthorized } from "@/lib/device-auth";
import { streamAssist, type AssistInput, type AssistMode } from "@/lib/ai";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { BLOCKED, PLAN_LIMITS, usagePeriod } from "@/lib/plans";
import { countUsage } from "@/lib/usage";
import { allow, tooMany } from "@/lib/rate-limit";

const MODES: AssistMode[] = ["ask", "suggest", "summary", "followup", "screen"];
const MAX_BODY = 4_000_000; // bytes (a screenshot travels as base64)
const IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_CHARS = 3_000_000; // ~2.2 MB decoded

/** POST /api/v1/assist — streams an AI answer for the desktop app. Enforces plan and monthly quota. */
export async function POST(req: Request) {
  const user = await authenticateDevice(req);
  if (!user) return unauthorized();
  if (!allow(`assist:${user.userId}`, 20)) return tooMany();

  const raw = await req.text();
  if (raw.length > MAX_BODY) return Response.json({ error: "Request too large." }, { status: 413 });
  let body: Partial<AssistInput>;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const mode = body.mode as AssistMode;
  if (!MODES.includes(mode)) return Response.json({ error: "Unknown mode." }, { status: 400 });
  if (mode === "ask" && !body.question?.trim()) return Response.json({ error: "Type a question first." }, { status: 400 });
  if ((mode === "summary" || mode === "followup" || mode === "suggest") && !body.transcript?.trim()) {
    return Response.json({ error: "Nothing has been said yet. Start listening first." }, { status: 400 });
  }
  let image: AssistInput["image"] | undefined;
  if (mode === "screen") {
    const img = body.image;
    const ok =
      img &&
      typeof img.data === "string" &&
      img.data.length > 0 &&
      img.data.length <= MAX_IMAGE_CHARS &&
      IMAGE_MIMES.includes(img.mime) &&
      /^[A-Za-z0-9+/=]+$/.test(img.data);
    if (!ok) return Response.json({ error: "Couldn't read the screenshot. Try again." }, { status: 400 });
    image = { data: img.data, mime: img.mime };
  }

  // A summary of the call that just ended still works for a few minutes after the free session.
  const wrappingUp = user.wrapUp && (mode === "summary" || mode === "followup");
  const plan = wrappingUp ? "trial" : user.plan;
  if (plan === "free" && user.access !== "pro" && user.access !== "trial") {
    return Response.json({ error: BLOCKED[user.access], access: user.access, upgrade: user.access !== "trial_ready" }, { status: 402 });
  }
  const limits = PLAN_LIMITS[plan];

  const { data: used, error } = await supabaseAdmin().rpc("consume_ai_answer", {
    p_user: user.userId,
    p_period: usagePeriod(plan),
    p_limit: limits.aiAnswers,
  });
  if (error) return Response.json({ error: "Could not check your usage. Try again." }, { status: 500 });
  if (used === -1) {
    return Response.json(
      {
        error:
          plan === "trial"
            ? "You've used every answer in your free session. Start Pro for more."
            : "You've reached this month's fair-use limit. Contact us if you need more.",
        upgrade: plan === "trial",
      },
      { status: 402 },
    );
  }

  const input: AssistInput = {
    mode,
    question: str(body.question, 2000),
    transcript: str(body.transcript, 80_000),
    notes: str(body.notes, 6000),
    meetingContext: str(body.meetingContext, 2000),
    image,
    docs: Array.isArray(body.docs)
      ? body.docs.slice(0, 8).map((d) => ({ name: str(d?.name, 120) ?? "Document", text: str(d?.text, 3000) ?? "" }))
      : undefined,
  };

  try {
    const stream = await streamAssist(input);
    await countUsage(user.userId, mode);
    return new Response(stream, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
        "x-usage-used": String(used),
        "x-usage-limit": String(limits.aiAnswers),
      },
    });
  } catch (e) {
    console.error("[assist]", e);
    return Response.json({ error: "The AI service is busy. Try again in a moment." }, { status: 503 });
  }
}

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.slice(0, max) : undefined;
}
