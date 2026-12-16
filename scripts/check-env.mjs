// Shows which keys are still missing in .env.local and where to get each one.
import { readEnv } from "./env-file.mjs";

const env = readEnv();
const checks = [
  ["NEXT_PUBLIC_SUPABASE_URL", /^https:\/\/[a-z0-9]+\.supabase\.co$/, "Supabase → Project Settings → API → Project URL"],
  ["NEXT_PUBLIC_SUPABASE_ANON_KEY", /^(eyJ|sb_publishable_).{20,}/, "Supabase → Project Settings → API → anon / publishable key"],
  ["SUPABASE_SERVICE_ROLE_KEY", /^(eyJ|sb_secret_).{20,}/, "Supabase → Project Settings → API → service_role / secret key"],
  ["STRIPE_SECRET_KEY", /^(sk|rk)_test_/, "Stripe (Test mode) → Developers → API keys → Secret key"],
  ["STRIPE_PRICE_PRO_MONTHLY", /^price_/, "run: npm run setup:stripe"],
  ["STRIPE_PRICE_PRO_YEARLY", /^price_/, "run: npm run setup:stripe"],
  ["STRIPE_WEBHOOK_SECRET", /^whsec_/, "run: stripe listen --forward-to localhost:3000/api/stripe/webhook"],
  ["GEMINI_API_KEY", /.{20,}/, "aistudio.google.com → Get API key"],
  ["ASSEMBLYAI_API_KEY", /^[a-f0-9]{32}$/i, "assemblyai.com → Dashboard → API key (only needed for Listen)"],
];

let missing = 0;
for (const [name, re, hint] of checks) {
  const ok = re.test(env[name] || "");
  if (!ok) missing++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : `  →  ${hint}`}`);
}
if (env.NEXT_PUBLIC_LAUNCH_MODE !== "live") console.log('\nNote: NEXT_PUBLIC_LAUNCH_MODE is not "live", so sign-in and checkout buttons are hidden.');
console.log(missing ? `\n${missing} to go.` : "\nAll set. Run: npm run dev");
process.exit(missing ? 1 : 0);
