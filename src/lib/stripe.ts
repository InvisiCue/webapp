import "server-only";
import Stripe from "stripe";

let stripe: Stripe | null = null;

export function getStripe() {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Stripe is not configured");
    stripe = new Stripe(key, { appInfo: { name: "InvisiCue", url: "https://invisicue.com" } });
  }
  return stripe;
}

/** Prices are fixed on the server. Clients only ever choose "monthly" or "yearly". */
export function priceFor(interval: "monthly" | "yearly") {
  const id = interval === "yearly" ? process.env.STRIPE_PRICE_PRO_YEARLY : process.env.STRIPE_PRICE_PRO_MONTHLY;
  if (!id) throw new Error("Stripe price is not configured");
  return id;
}

export const STRIPE_CONFIGURED = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_PRO_MONTHLY);
