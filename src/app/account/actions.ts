"use server";

import { redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getStripe, priceFor } from "@/lib/stripe";
import { SITE_URL } from "@/lib/config";
import { accessFor, isActiveSubscription } from "@/lib/plans";

async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login?next=/account");
  return user;
}

/** Ensures the user has a Stripe customer, stored on their profile. */
async function customerFor(userId: string, email: string | undefined) {
  const db = supabaseAdmin();
  const { data: profile } = await db.from("profiles").select("stripe_customer_id").eq("id", userId).single();
  if (profile?.stripe_customer_id) return profile.stripe_customer_id as string;
  const customer = await getStripe().customers.create(
    { email, metadata: { user_id: userId } },
    { idempotencyKey: `customer-${userId}` },
  );
  await db.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", userId).is("stripe_customer_id", null);
  const { data: again } = await db.from("profiles").select("stripe_customer_id").eq("id", userId).single();
  return (again?.stripe_customer_id as string) || customer.id;
}

/** Saves a card with Stripe ($0) so the user can start their free 30-minute session. Never charges. */
export async function addTrialCard() {
  const user = await requireUser();
  const { data: profile } = await supabaseAdmin().from("profiles").select("*").eq("id", user.id).single();
  const access = accessFor(profile);
  if (access !== "needs_card" && access !== "card_used") redirect("/account");
  const session = await getStripe().checkout.sessions.create({
    mode: "setup",
    customer: await customerFor(user.id, user.email),
    client_reference_id: user.id,
    allowed_payment_method_types: ["card"],
    custom_text: {
      submit: { message: "You won't be charged today, or when your 30 minutes end. You pay only if you choose Pro." },
    },
    success_url: `${SITE_URL}/account?card=saved`,
    cancel_url: `${SITE_URL}/account?card=cancelled`,
  });
  redirect(session.url!);
}

export async function startCheckout(formData: FormData) {
  const user = await requireUser();
  const interval = formData.get("interval") === "yearly" ? "yearly" : "monthly";

  const db = supabaseAdmin();
  const { data: profile } = await db.from("profiles").select("plan, subscription_status").eq("id", user.id).single();
  if (profile?.plan === "pro" && isActiveSubscription(profile.subscription_status)) redirect("/account");

  const customer = await customerFor(user.id, user.email);
  // Ask Stripe directly too, so a paid user can never start a second subscription (e.g. before the webhook lands).
  const existing = await getStripe().subscriptions.list({ customer, status: "all", limit: 10 });
  if (existing.data.some((s) => isActiveSubscription(s.status))) redirect("/account?checkout=already");
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [{ price: priceFor(interval), quantity: 1 }],
    subscription_data: { metadata: { user_id: user.id } },
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    success_url: `${SITE_URL}/account?checkout=success`,
    cancel_url: `${SITE_URL}/account?checkout=cancelled`,
  });
  redirect(session.url!);
}

export async function openBillingPortal() {
  const user = await requireUser();
  const { data: profile } = await supabaseAdmin().from("profiles").select("stripe_customer_id").eq("id", user.id).single();
  if (!profile?.stripe_customer_id) redirect("/account");
  const portal = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${SITE_URL}/account`,
    configuration: process.env.STRIPE_PORTAL_CONFIGURATION || undefined,
  });
  redirect(portal.url);
}

export async function revokeDevice(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") || "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  await supabaseAdmin()
    .from("device_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);
  redirect("/account");
}

/**
 * Deletes the account: cancels any subscription now (no further charges), then deletes the user.
 * Profile, devices, usage and sign-in codes go with it (ON DELETE CASCADE). Stripe keeps its own
 * invoice records, which tax law requires.
 */
export async function deleteAccount(formData: FormData) {
  const user = await requireUser();
  if (String(formData.get("confirm") || "").trim() !== "DELETE") redirect("/account?delete=confirm");

  const db = supabaseAdmin();
  const { data: profile } = await db.from("profiles").select("stripe_customer_id").eq("id", user.id).single();
  if (profile?.stripe_customer_id) {
    const stripe = getStripe();
    const subs = await stripe.subscriptions.list({ customer: profile.stripe_customer_id, status: "all", limit: 20 });
    for (const sub of subs.data) {
      if (sub.status !== "canceled" && sub.status !== "incomplete_expired") await stripe.subscriptions.cancel(sub.id);
    }
  }

  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) redirect("/account?delete=failed");
  try {
    await (await createClient()).auth.signOut();
  } catch {
    // The session belonged to the deleted user; clearing it can fail harmlessly.
  }
  redirect("/");
}

/** Records how a new user found us, once. */
export async function saveSource(source: string) {
  const user = await getUser();
  const clean = String(source).toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 60);
  if (!user || !clean) return;
  await supabaseAdmin().from("profiles").update({ source: clean }).eq("id", user.id).is("source", null);
}
