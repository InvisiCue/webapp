import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { isActiveSubscription } from "@/lib/plans";

/**
 * POST /api/stripe/webhook — the only place a user's plan changes.
 * Verifies Stripe's signature, ignores duplicate events, and always re-reads the subscription from Stripe
 * so out-of-order events can't leave a wrong plan.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Not configured", { status: 400 });

  const stripe = getStripe();
  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const db = supabaseAdmin();
  const { error: dupError } = await db.from("stripe_events").insert({ id: event.id, type: event.type });
  if (dupError) {
    if (dupError.code === "23505") return Response.json({ received: true, duplicate: true });
    return new Response("Database error", { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.mode === "subscription" && session.subscription) {
          await syncSubscription(stripe, String(session.subscription), session.client_reference_id);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
      case "customer.subscription.paused":
      case "customer.subscription.resumed":
        await syncSubscription(stripe, event.data.object.id, null);
        break;
      default:
        break;
    }
  } catch (e) {
    console.error("[stripe webhook]", event.type, e);
    // Let Stripe retry: remove the idempotency record so the retry is processed.
    await db.from("stripe_events").delete().eq("id", event.id);
    return new Response("Handler error", { status: 500 });
  }

  return Response.json({ received: true });
}

async function syncSubscription(stripe: Stripe, subscriptionId: string, userIdHint: string | null) {
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const db = supabaseAdmin();

  // Find the user: by stored customer id first, then by metadata set at checkout.
  let userId: string | null = null;
  let currentSubId: string | null = null;
  const { data: byCustomer } = await db
    .from("profiles")
    .select("id, stripe_subscription_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (byCustomer) {
    userId = byCustomer.id;
    currentSubId = byCustomer.stripe_subscription_id;
  } else userId = sub.metadata?.user_id || userIdHint;
  if (!userId) throw new Error(`No user for customer ${customerId}`);

  const item = sub.items.data[0];
  const periodEnd = item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null;
  const interval = item?.price?.recurring?.interval ?? null;
  const active = isActiveSubscription(sub.status);

  // An old subscription ending must not downgrade a user who already has a newer one.
  if (!active && currentSubId && currentSubId !== sub.id) return;

  const { error } = await db
    .from("profiles")
    .update({
      plan: active ? "pro" : "free",
      stripe_customer_id: customerId,
      stripe_subscription_id: sub.id,
      subscription_status: sub.status,
      billing_interval: interval,
      current_period_end: periodEnd,
      cancel_at_period_end: sub.cancel_at_period_end,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  if (error) throw error;
}
