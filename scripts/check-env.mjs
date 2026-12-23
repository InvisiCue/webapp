// Shows which keys are still missing in .env.local and where to get each one.
import { readEnv } from "./env-file.mjs";

const env = readEnv();
const checks = [
  ["NEXT_PUBLIC_SUPABASE_URL", /^https:\/\/[a-z0-9]+\.supabase\.co$/, "Supabase → Project Settings → API → Project URL"],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", /^(eyJ|sb_publishable_).{20,}/, "Supabase → Project Settings → API → anon / publishable key"],
  ["SUPABASE_SERVICE_ROLE_KEY", /^(eyJ|sb_secret_).{20,}/, "Supabase → Project Settings → API → service_role / secret key"],
  ["STRIPE_SECRET_KEY", /^(sk|rk)_(test|live)_/, "Stripe → Developers → API keys → Secret key"],
  ["STRIPE_PRICE_PRO_MONTHLY", /^price_/, "run: npm run setup:stripe"],
  ["STRIPE_PRICE_PRO_YEARLY", /^price_/, "run: npm run setup:stripe"],
  ["STRIPE_WEBHOOK_SECRET", /^whsec_/, "run: stripe listen --forward-to localhost:3000/api/stripe/webhook"],
  ["GEMINI_API_KEY", /.{20,}/, "aistudio.google.com → Get API key"],
  ["ASSEMBLYAI_API_KEY", /^[a-f0-9]{32}$/i, "assemblyai.com → Dashboard → API key (only needed for Listen)"],
];

/** Turns a refused database request into the actual reason. */
async function whyNot(res, url) {
  if (res.ok) return "";
  const project = new URL(url).hostname.split(".")[0];
  const e = await res.json().catch(() => ({}));
  const code = `${res.status}${e.code ? ` ${e.code}` : ""}`;
  if (res.status === 404 || e.code === "PGRST205" || e.code === "42P01" || e.code === "42703")
    return `not found in project ${project} (${code}). Run: cat supabase/migrations/*.sql | pbcopy  then paste and Run at https://supabase.com/dashboard/project/${project}/sql/new`;
  if (e.code === "42501") return `the tables exist, but access is blocked (${code}). Paste and Run the SQL again: it now includes the permission`;
  if (res.status === 401 || res.status === 403) return `the SUPABASE_SERVICE_ROLE_KEY was refused (${code}). Copy the secret key again from project ${project}`;
  return `Supabase answered ${code}: ${String(e.message ?? "").slice(0, 120)}`;
}

/** With the keys in place, asks Supabase itself what is switched on. Prints no secrets. */
async function checkSupabase() {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  console.log("\nSign-in:");
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY } });
    if (!res.ok) return line(false, "Supabase accepts your key", `it answered ${res.status}. Copy the Project URL and anon key again`);
    const s = await res.json();
    line(s.external?.email, "Email and password", "Supabase → Authentication → Sign In / Providers → Email → turn on");
    line(s.external?.google, "Google", "Supabase → Authentication → Sign In / Providers → Google → add client ID and secret");
    line(!s.disable_signup, "New sign-ups allowed", "Supabase → Authentication → Sign In / Providers → Allow new users to sign up");
    console.log(s.mailer_autoconfirm ? "• Email confirmation is OFF: fine for testing, turn it on before launch" : "• Email confirmation is ON: new users must click a link in their inbox");
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    const headers = key.startsWith("eyJ") ? { apikey: key, authorization: `Bearer ${key}` } : { apikey: key };
    const db = await fetch(`${url}/rest/v1/profiles?select=trial_card_at&limit=1`, { headers });
    line(db.ok, "Database is set up", await whyNot(db, url));
    const dash = await fetch(`${url}/rest/v1/usage_daily?select=day&limit=1`, { headers });
    line(dash.ok, "Dashboards are set up", await whyNot(dash, url));
    line(Boolean(env.ADMIN_EMAILS), "Your /admin page", "set ADMIN_EMAILS=your email in .env.local");
  } catch {
    line(false, "Can reach Supabase", "check the Project URL and your internet connection");
  }
}

const line = (ok, text, fix) => console.log(`${ok ? "✓" : "✗"} ${text}${ok ? "" : `  →  ${fix}`}`);
const ask = (url, options = {}) => fetch(url, { ...options, signal: AbortSignal.timeout(12_000) });

/** Uses each key once, read-only, to prove it works. Costs nothing and prints no secrets. */
async function checkServices() {
  console.log("\nServices:");
  const auth = { headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } };
  for (const [name, label, amount] of [
    ["STRIPE_PRICE_PRO_MONTHLY", "Stripe: $19 monthly price", 1900],
    ["STRIPE_PRICE_PRO_YEARLY", "Stripe: $180 yearly price", 18000],
  ]) {
    try {
      const res = await ask(`https://api.stripe.com/v1/prices/${env[name]}`, auth);
      const p = await res.json();
      const why = res.status === 401 ? "the Stripe key is wrong" : res.status === 403 ? "the restricted key needs access to Prices" : "run: npm run setup:stripe (add -- --live for a live key)";
      line(res.ok && p.active && p.unit_amount === amount, label, why);
    } catch {
      line(false, label, "can't reach Stripe");
    }
  }
  try {
    const res = await ask("https://api.stripe.com/v1/webhook_endpoints?limit=100", auth);
    const hook = res.ok && (await res.json()).data.find((w) => w.url === "https://invisicue.com/api/stripe/webhook");
    line(hook && hook.status === "enabled", "Stripe: webhook for invisicue.com", res.status === 403 ? "the restricted key needs access to Webhook Endpoints" : "npm run go-live creates it");
  } catch {
    line(false, "Stripe: webhook for invisicue.com", "can't reach Stripe");
  }
  try {
    const model = env.GEMINI_MODEL || "gemini-3.8-flash";
    const res = await ask(`https://generativelanguage.googleapis.com/v1beta/models/${model}`, { headers: { "x-goog-api-key": env.GEMINI_API_KEY } });
    line(res.ok, `Gemini: ${model}`, res.status === 404 ? "this model name doesn't exist. Change GEMINI_MODEL" : "the Gemini key was refused");
  } catch {
    line(false, "Gemini", "can't reach Google");
  }
  try {
    const res = await ask("https://streaming.assemblyai.com/v3/token?expires_in_seconds=60", { headers: { authorization: env.ASSEMBLYAI_API_KEY } });
    line(res.ok, "AssemblyAI: live listening", "the key was refused, or the account needs a card on file");
  } catch {
    line(false, "AssemblyAI: live listening", "can't reach AssemblyAI");
  }
}

/** Looks at invisicue.com from the outside: is the new version up, and does it have its settings? */
async function checkLiveSite() {
  const site = "https://invisicue.com";
  console.log("\nLive site:");
  try {
    const up = (await ask(`${site}/api/v1/desktop-release`)).ok;
    line(up, "Newest version is published", "run: npm run go-live");
    if (!up) return;
    const login = await (await ask(`${site}/login`)).text();
    line(!login.includes("Accounts open at launch"), "Sign-in is switched on", "add the Supabase settings in Vercel, then redeploy");
    const hook = await ask(`${site}/api/stripe/webhook`, { method: "POST", headers: { "stripe-signature": "t=1,v1=check" }, body: "{}" });
    line((await hook.text()).includes("Invalid signature"), "Stripe secret is in Vercel", "add STRIPE_WEBHOOK_SECRET and STRIPE_SECRET_KEY in Vercel, then redeploy");
  } catch {
    line(false, "invisicue.com answers", "can't reach the site");
  }
}

let missing = 0;
for (const [name, re, hint] of checks) {
  const ok = re.test(env[name] || "");
  if (!ok) missing++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : `  →  ${hint}`}`);
}
if (checks.slice(0, 3).every(([name, re]) => re.test(env[name] || ""))) await checkSupabase();
await checkServices();
await checkLiveSite();
if (/_live_/.test(env.STRIPE_SECRET_KEY || "") && /localhost/.test(env.NEXT_PUBLIC_SITE_URL || ""))
  console.log("\n! LIVE Stripe key on localhost: payments you make here are real.");
if (env.NEXT_PUBLIC_LAUNCH_MODE !== "live") console.log('\nNote: NEXT_PUBLIC_LAUNCH_MODE is not "live", so sign-in and checkout buttons are hidden.');
console.log(missing ? `\n${missing} to go.` : "\nAll set. Run: npm run dev");
process.exit(missing ? 1 : 0);
