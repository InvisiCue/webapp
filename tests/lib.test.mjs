// Unit tests for the website's core logic. Run: npm test
// Uses Node's built-in test runner and type stripping; no extra dependencies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { PLAN_LIMITS, currentPeriod, isActiveSubscription } from "../src/lib/plans.ts";
import { sha256Hex, sha256B64Url, randomToken, safeEqual } from "../src/lib/crypto.ts";
import { allow } from "../src/lib/rate-limit.ts";
import { buildPrompt } from "../src/lib/ai.ts";

// ---------- Plans ----------
test("free plan: 10 answers, no listening, no summaries", () => {
  assert.deepEqual(PLAN_LIMITS.free, { aiAnswers: 10, listenSeconds: 0, sttSessions: 0, summaries: false });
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
