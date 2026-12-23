// Starts the built site against a tiny stand-in for Supabase and checks what matters most. About 5 seconds.
// Run: npm run test:smoke   (builds first)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { ANON, SITE_PORT, SUPABASE_PORT, env } from "./smoke-env.mjs";

const SITE = `http://127.0.0.1:${SITE_PORT}`;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const USER = { id: "11111111-1111-1111-1111-111111111111", aud: "authenticated", role: "authenticated", email: "user@example.com", email_confirmed_at: "2026-01-01T00:00:00Z", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const exp = Math.floor(Date.now() / 1000) + 3600;
const GOOD = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, exp })}.c2ln`;
let supabase, site;

const get = (path, headers = {}, options = {}) => fetch(SITE + path, { redirect: "manual", ...options, headers });
const cookie = { cookie: `sb-127-auth-token=base64-${b64({ access_token: GOOD, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user: USER })}` };

before(async () => {
  supabase = http
    .createServer((q, r) => {
      const send = (o, code = 200) => r.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(o));
      if (q.url.includes("/auth/v1/user")) return q.headers.authorization === `Bearer ${GOOD}` ? send(USER) : send({ msg: "bad token" }, 401);
      if (q.url.includes("/profiles")) return send({ id: USER.id, plan: "free", source: "direct" });
      return send(q.headers.accept?.includes("object") ? null : []);
    })
    .listen(SUPABASE_PORT);
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(SITE_PORT)], { env: { ...process.env, ...env }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) {
    if (await fetch(SITE + "/robots.txt").then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("The site did not start");
});
after(() => {
  site?.kill();
  supabase?.closeAllConnections();
  supabase?.close();
});

test("public pages open", async () => {
  for (const p of ["/", "/pricing", "/download", "/blog", "/login", "/terms", "/privacy-policy", "/sitemap.xml"]) assert.equal((await get(p)).status, 200, p);
});

test("signed out: private pages go to login and send nothing private", async () => {
  for (const p of ["/account", "/dashboard"]) {
    const r = await get(p);
    assert.equal(r.status, 307, p);
    assert.equal(new URL(r.headers.get("location"), SITE).pathname + new URL(r.headers.get("location"), SITE).search, `/login?next=${encodeURIComponent(p)}`);
    assert.ok((await r.text()).length < 100, `${p}: only the redirect address, no page`);
  }
  assert.match((await get("/reset-password")).headers.get("location"), /\/login\?error=1$/);
});

test("a made-up or expired session cookie is not enough", async () => {
  const fake = { cookie: `sb-127-auth-token=base64-${b64({ access_token: GOOD.slice(0, -4) + "AAAA", refresh_token: "r", expires_at: exp, user: USER })}` };
  assert.equal((await get("/dashboard", fake)).status, 307);
});

test("signed in: private pages open, login sends you on", async () => {
  const r = await get("/dashboard", cookie);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Recent sessions/);
  assert.match(await (await get("/account", cookie)).text(), /user@example\.com/);
  assert.match((await get("/login?next=/account", cookie)).headers.get("location"), /\/account$/);
});

test("/admin looks like a missing page to everyone else", async () => {
  for (const h of [{}, cookie]) assert.doesNotMatch(await (await get("/admin", h)).text(), /Monthly revenue/);
});

test("sign-in is switched on when Supabase is connected", async () => {
  const html = await (await get("/login")).text();
  assert.match(html, /<title>Sign in/);
  assert.doesNotMatch(html, /Accounts open at launch/);
});

test("app API refuses requests without a valid device", async () => {
  for (const [m, p] of [["GET", "/api/v1/me"], ["POST", "/api/v1/assist"], ["POST", "/api/v1/stt-token"], ["POST", "/api/v1/trial"], ["POST", "/api/v1/usage"], ["POST", "/api/v1/sessions"], ["PUT", "/api/v1/notes"]]) {
    assert.equal((await get(p, {}, { method: m, body: m === "GET" ? undefined : "{}" })).status, 401, p);
    assert.equal((await get(p, { authorization: `Bearer ivc_${"x".repeat(43)}` }, { method: m, body: m === "GET" ? undefined : "{}" })).status, 401, p);
  }
});

test("fake Stripe messages are refused", async () => {
  const r = await get("/api/stripe/webhook", { "stripe-signature": "t=1,v1=fake" }, { method: "POST", body: '{"type":"checkout.session.completed"}' });
  assert.equal(r.status, 400);
  assert.match(await r.text(), /Invalid signature/);
});

test("server keys never reach the browser", async () => {
  const html = await (await get("/login")).text();
  const files = [...html.matchAll(/\/_next\/static\/[^"'\\ ]+\.js/g)].map((m) => m[0]);
  assert.ok(files.length > 0);
  const js = (await Promise.all([...new Set(files)].map((f) => get(f).then((r) => r.text())))).join("");
  assert.ok(js.includes(ANON), "public key should be there");
  for (const k of ["SUPABASE_SERVICE_ROLE_KEY", "STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET", "GEMINI_API_KEY"]) assert.equal((js + html).includes(env[k]), false, k);
});
