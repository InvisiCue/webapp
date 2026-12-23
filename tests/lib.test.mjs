// Unit tests for the website's core logic. Run: npm test
// Uses Node's built-in test runner and type stripping; no extra dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { PLAN_LIMITS, accessFor, currentPeriod, inWrapUp, isActiveSubscription, planFor, usagePeriod } from "../src/lib/plans.ts";
import { sha256Hex, sha256B64Url, randomToken, safeEqual } from "../src/lib/crypto.ts";
import { allow } from "../src/lib/rate-limit.ts";
import { safeNext } from "../src/lib/safe-next.ts";
import { desktopRelease } from "../src/lib/desktop-release.ts";
import { isAdmin } from "../src/lib/admin.ts";
import { duration, lastDays } from "../src/lib/days.ts";
import { sourceFrom } from "../src/lib/source.ts";
import { cleanNotes } from "../src/lib/web-notes.ts";
import { detectOs } from "../src/lib/detect-os.ts";
import { buildPrompt } from "../src/lib/ai.ts";

// ---------- Plans ----------
test("no card: nothing. Free session: everything, capped", () => {
  assert.deepEqual(PLAN_LIMITS.free, { aiAnswers: 0, listenSeconds: 0, sttSessions: 0, summaries: false });
  assert.deepEqual(PLAN_LIMITS.trial, { aiAnswers: 60, listenSeconds: 1800, sttSessions: 10, summaries: true });
});

test("free session: card first, then 30 minutes, then over", () => {
  const now = new Date("2026-12-28T10:00:00Z");
  const at = (m) => new Date(now.getTime() + m * 60_000).toISOString();
  const card = { plan: "free", trial_card_at: at(-60) };
  assert.equal(accessFor(null, now), "needs_card");
  assert.equal(accessFor({ plan: "free" }, now), "needs_card");
  assert.equal(accessFor({ plan: "free", trial_card_reused: true }, now), "card_used");
  assert.equal(accessFor(card, now), "trial_ready");
  assert.equal(accessFor({ ...card, trial_started_at: at(-1), trial_ends_at: at(29) }, now), "trial");
  assert.equal(accessFor({ ...card, trial_started_at: at(-30), trial_ends_at: at(0) }, now), "trial_over");
  assert.equal(accessFor({ ...card, trial_started_at: at(-30), trial_ends_at: at(0), plan: "pro", subscription_status: "active" }, now), "pro");
  assert.equal(accessFor({ plan: "pro", subscription_status: "canceled" }, now), "needs_card");
  assert.equal(planFor("trial_ready"), "free");
  assert.equal(planFor("trial_over"), "free");
});

test("summary still works for 15 minutes after the free session, not longer", () => {
  const now = new Date("2026-12-28T10:00:00Z");
  const over = (m) => ({ trial_card_at: "x", trial_started_at: "x", trial_ends_at: new Date(now.getTime() - m * 60_000).toISOString() });
  assert.equal(inWrapUp(over(14), now), true);
  assert.equal(inWrapUp(over(16), now), false);
  assert.equal(inWrapUp(over(-5), now), false);
});

test("free session usage never counts against a Pro month", () => {
  assert.equal(usagePeriod("trial"), "trial");
  assert.equal(usagePeriod("pro", new Date("2026-12-28T00:00:00Z")), "2026-12");
});

test("download page recognises the computer", () => {
  assert.equal(detectOs("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605"), "mac");
  assert.equal(detectOs("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605", 5), "mobile"); // iPad
  assert.equal(detectOs("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140"), "windows");
  assert.equal(detectOs("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile"), "mobile");
  assert.equal(detectOs("Mozilla/5.0 (Linux; Android 15) Mobile"), "mobile");
  assert.equal(detectOs("Mozilla/5.0 (X11; Linux x86_64) Chrome/140"), "linux");
});

test("pro plan: 1,000 answers, 30 hours, 200 sessions, summaries", () => {
  assert.equal(PLAN_LIMITS.pro.aiAnswers, 1000);
  assert.equal(PLAN_LIMITS.pro.listenSeconds, 30 * 3600);
  assert.equal(PLAN_LIMITS.pro.sttSessions, 200);
  assert.equal(PLAN_LIMITS.pro.summaries, true);
});

test("usage period is the UTC month, zero-padded", () => {
  assert.equal(currentPeriod(new Date("2026-12-22T08:01:00Z")), "2026-12");
  assert.equal(currentPeriod(new Date("2027-01-05T00:00:00Z")), "2027-01");
  // 11:30 PM on Jan 31 in New York is already February in UTC
  assert.equal(currentPeriod(new Date("2027-01-31T23:30:00-05:00")), "2027-02");
});

test("only paying statuses count as Pro", () => {
  for (const s of ["active", "trialing", "past_due"]) assert.equal(isActiveSubscription(s), true, s);
  for (const s of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused", "", null, undefined])
    assert.equal(isActiveSubscription(s), false, String(s));
});

// ---------- Crypto ----------
test("sha256Hex matches Node's hash", () => {
  assert.equal(sha256Hex("abc"), createHash("sha256").update("abc").digest("hex"));
  assert.equal(sha256Hex("abc").length, 64);
});

test("PKCE challenge: base64url SHA-256, 43 chars, no padding", () => {
  const verifier = "a".repeat(64);
  const challenge = sha256B64Url(verifier);
  assert.equal(challenge, createHash("sha256").update(verifier).digest("base64url"));
  assert.match(challenge, /^[A-Za-z0-9_-]{43}$/);
});

test("device tokens: prefix, URL-safe, long and unique", () => {
  const a = randomToken("ivc_");
  const b = randomToken("ivc_");
  assert.match(a, /^ivc_[A-Za-z0-9_-]{43}$/);
  assert.notEqual(a, b);
});

test("safeEqual: equal, different, different length, empty", () => {
  assert.equal(safeEqual("secret", "secret"), true);
  assert.equal(safeEqual("secret", "secreT"), false);
  assert.equal(safeEqual("secret", "secret!"), false);
  assert.equal(safeEqual("", ""), true);
});

// ---------- Rate limit ----------
test("rate limit: allows the burst, then blocks", () => {
  const key = `test:${Math.random()}`;
  for (let i = 0; i < 5; i++) assert.equal(allow(key, 5), true, `call ${i + 1}`);
  assert.equal(allow(key, 5), false);
});

test("rate limit: keys are independent", () => {
  const a = `a:${Math.random()}`;
  const b = `b:${Math.random()}`;
  assert.equal(allow(a, 1), true);
  assert.equal(allow(a, 1), false);
  assert.equal(allow(b, 1), true);
});

// ---------- AI prompt ----------
test("each mode gets its own task instructions", () => {
  assert.match(buildPrompt({ mode: "suggest", transcript: "x" }), /\*\*Say:\*\*/);
  assert.match(buildPrompt({ mode: "ask", question: "q" }), /Answer the user's QUESTION/);
  assert.match(buildPrompt({ mode: "summary", transcript: "x" }), /Action items/);
  assert.match(buildPrompt({ mode: "followup", transcript: "x" }), /Subject:/);
});

test("prompt includes context, notes, documents, transcript and question in order", () => {
  const p = buildPrompt({
    mode: "ask",
    meetingContext: "Demo for Acme",
    notes: "Mention SOC 2",
    docs: [{ name: "Pricing.pdf", text: "Pro is $19" }],
    transcript: "Do you have SSO?",
    question: "What does Pro cost?",
  });
  const order = ["MEETING CONTEXT:\n", "NOTES (", "DOCUMENTS (", "--- Pricing.pdf ---", "TRANSCRIPT (", "QUESTION:\n"].map((s) => p.indexOf(s));
  assert.ok(order.every((i) => i >= 0), "all sections present");
  assert.deepEqual([...order].sort((x, y) => x - y), order, "sections in order");
});

test("empty sections are left out", () => {
  const p = buildPrompt({ mode: "ask", question: "Hi" });
  for (const s of ["MEETING CONTEXT:", "NOTES (", "DOCUMENTS (", "TRANSCRIPT ("]) assert.equal(p.includes(s), false, s);
});

test("long inputs are capped (cost and abuse control)", () => {
  const p = buildPrompt({
    mode: "ask",
    meetingContext: "c".repeat(10_000),
    notes: "n".repeat(10_000),
    question: "q".repeat(10_000),
    docs: Array.from({ length: 20 }, (_, i) => ({ name: `Doc${i}.pdf`, text: "d".repeat(10_000) })),
  });
  assert.equal((p.match(/c/g) || []).length <= 1500 + 50, true, "meeting context ≤ 1,500");
  assert.equal(p.includes("n".repeat(4001)), false, "notes ≤ 4,000");
  assert.equal(p.includes("q".repeat(2001)), false, "question ≤ 2,000");
  assert.equal((p.match(/--- Doc\d+\.pdf ---/g) || []).length, 8, "at most 8 documents");
  assert.equal(p.includes("d".repeat(3001)), false, "each document ≤ 3,000");
});

test("live transcript keeps the most recent part; summaries get more", () => {
  const transcript = "OLD ".repeat(10_000) + "NEWEST LINE";
  const live = buildPrompt({ mode: "suggest", transcript });
  assert.ok(live.includes("NEWEST LINE"));
  assert.ok(live.length < 13_500);
  const summary = buildPrompt({ mode: "summary", transcript });
  assert.ok(summary.length > live.length);
  assert.ok(summary.includes("NEWEST LINE"));
});

test("after sign-in, only pages on this site are allowed", () => {
  assert.equal(safeNext("/account#upgrade"), "/account#upgrade");
  assert.equal(safeNext("/desktop/connect?state=a&x=1"), "/desktop/connect?state=a&x=1");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "/a\\b", "javascript:alert(1)", "", null, undefined])
    assert.equal(safeNext(bad), "/account", String(bad));
});

test("desktop release file is valid (a typo here would stop updates for everyone)", () => {
  const v = /^\d+\.\d+\.\d+$/;
  assert.match(desktopRelease.version, v);
  assert.match(desktopRelease.minVersion, v);
  assert.ok(["auto", "scheduled", "manual"].includes(desktopRelease.mode));
  if (desktopRelease.mode === "scheduled") assert.ok(!Number.isNaN(Date.parse(desktopRelease.releaseAt ?? "")), "scheduled needs releaseAt");
  const n = (x) => x.split(".").reduce((a, b) => a * 1000 + Number(b), 0);
  assert.ok(n(desktopRelease.minVersion) <= n(desktopRelease.version), "minVersion can't be newer than version");
});

test("admin page: only listed, confirmed emails", () => {
  const me = { email: "Me@x.com", email_confirmed_at: "2026-12-23" };
  assert.equal(isAdmin(me, "other@x.com, me@x.com"), true);
  assert.equal(isAdmin({ ...me, email_confirmed_at: null }, "me@x.com"), false);
  for (const list of ["", undefined, "xme@x.com", ","]) assert.equal(isAdmin(me, list), false, String(list));
  assert.equal(isAdmin(null, "me@x.com"), false);
});

test("source: tag first, then the linking site, never a full address", () => {
  assert.equal(sourceFrom("?utm_source=ProductHunt", "https://google.com/", "invisicue.com"), "producthunt");
  assert.equal(sourceFrom("", "https://www.google.com/search?q=secret", "invisicue.com"), "google.com");
  assert.equal(sourceFrom("", "https://www.invisicue.com/blog", "invisicue.com"), "direct");
  assert.equal(sourceFrom("", "", "invisicue.com"), "direct");
});

test("days: fills gaps, oldest first", () => {
  const d = lastDays(3, { "2026-12-31": 4 }, new Date("2027-01-01T05:00:00Z"));
  assert.deepEqual(d.map((x) => [x.label, x.value]), [["Dec 30", 0], ["Dec 31", 4], ["Jan 1", 0]]);
  assert.equal(duration(3900), "1 h 5 min");
});

test("web notes: bad rows dropped, long text cut", () => {
  const ok = { id: "aaaaaaaa-0000-4000-8000-000000000001", kind: "deck", title: "", body: "x".repeat(30_000), notedAt: "2026-12-23T00:00:00Z" };
  const out = cleanNotes([ok, { ...ok, id: "1" }, { ...ok, kind: "transcript" }, null]);
  assert.equal(out.length, 1);
  assert.equal(out[0].title, "Untitled");
  assert.equal(out[0].body.length, 20_000);
  assert.equal(cleanNotes("x"), null);
});
