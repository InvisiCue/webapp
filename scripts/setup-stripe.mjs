// Creates everything InvisiCue needs in your Stripe account and writes the IDs into .env.local.
// Safe to run again: it finds what already exists instead of making duplicates.
//
//   npm run setup:stripe                                   test mode (uses sk_test_ key from .env.local)
//   npm run setup:stripe -- --webhook https://invisicue.com   also creates the production webhook
//   npm run setup:stripe -- --live --webhook https://invisicue.com   live mode, on launch day
import Stripe from "stripe";
import { readEnv, setEnv } from "./env-file.mjs";

const args = process.argv.slice(2);
const live = args.includes("--live");
const webhookBase = args.includes("--webhook") ? args[args.indexOf("--webhook") + 1] : null;

const key = readEnv().STRIPE_SECRET_KEY || "";
if (!/^sk_(test|live)_/.test(key) && !/^rk_(test|live)_/.test(key)) {
  console.error("Add STRIPE_SECRET_KEY to webapp/.env.local first (Stripe → Developers → API keys → Secret key).");
  process.exit(1);
}
if (key.includes("_live_") && !live) {
  console.error("That is a LIVE key. Use a test key (sk_test_...) for now, or add --live on launch day.");
  process.exit(1);
}

const stripe = new Stripe(key);
const PRODUCT_ID = "invisicue_pro";
const EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
];

async function product() {
  try {
    return await stripe.products.retrieve(PRODUCT_ID);
  } catch {
    return stripe.products.create({
      id: PRODUCT_ID,
      name: "InvisiCue Pro",
      description: "Live listening, unlimited-feeling AI answers and meeting summaries.",
    });
  }
}

async function price(lookupKey, amount, interval) {
  const found = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  if (found.data[0]) return found.data[0];
  return stripe.prices.create({
    product: PRODUCT_ID,
    currency: "usd",
    unit_amount: amount,
    recurring: { interval },
    lookup_key: lookupKey,
    nickname: lookupKey,
  });
}

const prod = await product();
const monthly = await price("invisicue_pro_monthly", 1900, "month");
const yearly = await price("invisicue_pro_yearly", 18000, "year");
console.log(`✓ Product ${prod.id}`);
console.log(`✓ Monthly price ${monthly.id} ($19/month)`);
console.log(`✓ Yearly price  ${yearly.id} ($180/year)`);

// Customer portal: cancel, switch monthly/yearly, update card, invoices.
const site = readEnv().NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const portals = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
let portal = portals.data.find((c) => c.metadata?.app === "invisicue");
if (!portal) {
  portal = await stripe.billingPortal.configurations.create({
    metadata: { app: "invisicue" },
    business_profile: { headline: "Manage your InvisiCue subscription" },
    default_return_url: `${site}/account`,
    features: {
      customer_update: { enabled: true, allowed_updates: ["email", "address", "tax_id"] },
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      subscription_update: {
        enabled: true,
        default_allowed_updates: ["price"],
        proration_behavior: "create_prorations",
        products: [{ product: PRODUCT_ID, prices: [monthly.id, yearly.id] }],
      },
    },
  });
}
console.log(`✓ Customer portal ${portal.id}`);

const updates = {
  STRIPE_PRICE_PRO_MONTHLY: monthly.id,
  STRIPE_PRICE_PRO_YEARLY: yearly.id,
  STRIPE_PORTAL_CONFIGURATION: portal.id,
};

if (webhookBase) {
  const url = `${webhookBase.replace(/\/$/, "")}/api/stripe/webhook`;
  if (!url.startsWith("https://")) throw new Error("The webhook address must start with https://");
  const existing = (await stripe.webhookEndpoints.list({ limit: 100 })).data.find((w) => w.url === url);
  if (existing) {
    console.log(`✓ Webhook already exists for ${url} (its secret is shown in Stripe → Developers → Webhooks).`);
  } else {
    const hook = await stripe.webhookEndpoints.create({ url, enabled_events: EVENTS, description: "InvisiCue plan sync" });
    console.log(`✓ Webhook ${url}`);
    console.log(`\n  Put this in Vercel as STRIPE_WEBHOOK_SECRET (shown only once):\n  ${hook.secret}\n`);
  }
}

if (!live) setEnv(updates);
console.log(live ? "\nLive mode: add these to Vercel:" : "\nSaved to webapp/.env.local:");
for (const [k, v] of Object.entries(updates)) console.log(`  ${k}=${v}`);
if (!webhookBase) {
  console.log("\nFor local testing, run in a second Terminal tab:");
  console.log("  stripe listen --forward-to localhost:3000/api/stripe/webhook");
  console.log("and put the whsec_... it prints into .env.local as STRIPE_WEBHOOK_SECRET.");
}
