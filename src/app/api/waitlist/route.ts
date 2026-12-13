import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Waitlist signup.
 * Set WAITLIST_WEBHOOK_URL (e.g. a Zapier/Make webhook, Google Apps Script, Loops or Resend endpoint)
 * to store signups. Without it, signups are only written to the server log.
 */
export async function POST(req: Request) {
  let body: { email?: unknown; source?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const source = typeof body.source === "string" ? body.source.slice(0, 40) : "unknown";
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const record = { email, source, createdAt: new Date().toISOString() };
  const hook = process.env.WAITLIST_WEBHOOK_URL;

  if (hook) {
    const res = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Couldn't save your signup. Please try again." }, { status: 502 });
    }
  } else {
    console.info("[waitlist]", record);
  }

  return NextResponse.json({ ok: true });
}
