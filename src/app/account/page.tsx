import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { AUTH_CONFIGURED } from "@/lib/config";
import { PLAN_LIMITS, PRICES, TRIAL_MINUTES, accessFor, usagePeriod, type Access } from "@/lib/plans";
import { STRIPE_CONFIGURED } from "@/lib/stripe";
import { DownloadPicker } from "@/components/DownloadPicker";
import { AccountTabs } from "@/components/AccountTabs";
import { SaveSource } from "@/components/Source";
import { saveSource, addTrialCard, deleteAccount, openBillingPortal, revokeDevice, startCheckout } from "./actions";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default function AccountPage(props: PageProps<"/account">) {
  return (
    <section className="mx-auto max-w-4xl px-5 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Your account</h1>
        <AccountTabs here="account" />
      </div>
      {AUTH_CONFIGURED ? (
        <Suspense fallback={<p className="mt-8 text-slate">Loading…</p>}>
          <AccountContent searchParams={props.searchParams} />
        </Suspense>
      ) : (
        <p className="mt-6 text-slate">Accounts open at launch on December 28.</p>
      )}
    </section>
  );
}

async function AccountContent({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const params = await searchParams;
  const user = await getUser();
  if (!user) redirect("/login?next=/account");

  const db = supabaseAdmin();
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).single();
  const access = accessFor(profile);
  const isPro = access === "pro";
  const [{ data: usage }, { data: devices }] = await Promise.all([
    db.from("usage").select("ai_answers, listen_seconds").eq("user_id", user.id).eq("period", usagePeriod(isPro ? "pro" : "trial")).maybeSingle(),
    db
      .from("device_tokens")
      .select("id, device_name, platform, created_at, last_used_at")
      .eq("user_id", user.id)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }),
  ]);

  const limits = PLAN_LIMITS[isPro ? "pro" : "trial"];
  const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—");

  return (
    <div className="mt-8 space-y-6">
      {profile?.source === null && <SaveSource save={saveSource} />}
      {params.checkout === "success" && (
        <p className="rounded-2xl bg-success/10 px-5 py-4 text-sm font-medium text-success">
          Payment received. Pro unlocks in the app within a minute. Thank you!
        </p>
      )}
      {params.checkout === "already" && (
        <p className="rounded-2xl bg-mist px-5 py-4 text-sm font-medium text-ink">
          You already have an active Pro subscription, so we didn&apos;t start a new one. Manage it with Billing below.
        </p>
      )}

      {params.card === "saved" && access === "needs_card" && (
        <p className="rounded-2xl bg-mist px-5 py-4 text-sm font-medium text-ink">
          Card received. We&apos;re confirming it with Stripe. <Link href="/account" className="text-cue underline">Refresh</Link> in a few seconds.
        </p>
      )}

      {!isPro && <NextStep access={access} />}

      <div className="grid gap-5 md:grid-cols-2">
        <article className="rounded-3xl p-7 ring-1 ring-black/10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-grey">Plan</h2>
          <p className="mt-2 text-2xl font-bold">{PLAN_NAME[access]}</p>
          <p className="mt-1 text-sm text-slate">Signed in as {user.email}</p>
          {isPro && (
            <p className="mt-3 text-sm text-slate">
              {profile?.cancel_at_period_end ? "Ends" : "Renews"} on {fmtDate(profile?.current_period_end)}
              {profile?.billing_interval ? ` · billed ${profile.billing_interval}ly` : ""}
              {profile?.subscription_status === "past_due" && (
                <span className="mt-1 block font-medium text-red-600">Your last payment failed. Update your card to keep Pro.</span>
              )}
            </p>
          )}
          {profile?.stripe_customer_id && access !== "needs_card" && (
            <form action={openBillingPortal} className="mt-5">
              <button className="rounded-full bg-mist px-5 py-2.5 text-sm font-semibold hover:bg-lavender">Manage billing & invoices</button>
            </form>
          )}
        </article>

        <article className="rounded-3xl p-7 ring-1 ring-black/10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-grey">{isPro ? "This month" : "Free session"}</h2>
          <Meter label="AI answers" used={usage?.ai_answers ?? 0} limit={limits.aiAnswers} />
          {isPro ? (
            <Meter label="Listening (hours)" used={Math.round(((usage?.listen_seconds ?? 0) / 3600) * 10) / 10} limit={limits.listenSeconds / 3600} />
          ) : (
            <Meter label="Listening (minutes)" used={Math.min(TRIAL_MINUTES, Math.round((usage?.listen_seconds ?? 0) / 60))} limit={TRIAL_MINUTES} />
          )}
        </article>
      </div>

      {!isPro && (
        <article id="upgrade" className="rounded-3xl bg-ink p-7 text-white">
          <h2 className="text-xl font-bold">Go Pro</h2>
          <p className="mt-1 text-white/70">
            Live listening (30 h/month), 1,000 AI answers, answers from your docs, summaries and follow-up emails.
          </p>
          {STRIPE_CONFIGURED ? (
            <div className="mt-5 flex flex-wrap gap-3">
              <form action={startCheckout}>
                <input type="hidden" name="interval" value="monthly" />
                <button className="rounded-full bg-cue px-5 py-3 font-semibold hover:bg-cue-dark">
                  {PRICES.proMonthly.label} {PRICES.proMonthly.period}
                </button>
              </form>
              <form action={startCheckout}>
                <input type="hidden" name="interval" value="yearly" />
                <button className="rounded-full bg-white px-5 py-3 font-semibold text-ink hover:bg-lavender">
                  {PRICES.proYearly.label} {PRICES.proYearly.period}
                </button>
              </form>
            </div>
          ) : (
            <p className="mt-4 text-sm text-white/60">Payments open at launch.</p>
          )}
          <p className="mt-4 text-xs text-white/50">Secure checkout by Stripe. Cancel anytime from this page.</p>
        </article>
      )}

      <article className="rounded-3xl p-7 ring-1 ring-black/10">
        <h2 className="text-lg font-semibold">Download the app</h2>
        <div className="mt-4">
          <DownloadPicker />
        </div>
        <p className="mt-3 text-sm text-slate">After installing, click “Sign in” in the app. It opens this site to connect.</p>
      </article>

      <article className="rounded-3xl p-7 ring-1 ring-black/10">
        <h2 className="text-lg font-semibold">Signed-in devices</h2>
        {devices && devices.length > 0 ? (
          <ul className="mt-4 divide-y divide-black/5">
            {devices.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span>
                  <span className="font-medium">{d.device_name}</span>
                  <span className="text-grey"> · {d.platform || "desktop"} · added {fmtDate(d.created_at)} · last used {fmtDate(d.last_used_at)}</span>
                </span>
                <form action={revokeDevice}>
                  <input type="hidden" name="id" value={d.id} />
                  <button className="rounded-full px-3 py-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50">Sign out</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate">No devices yet.</p>
        )}
      </article>

      <form action="/auth/signout" method="post">
        <button className="text-sm font-medium text-slate underline hover:text-ink">Sign out of the website</button>
      </form>

      <article className="rounded-3xl p-7 ring-1 ring-red-200">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-red-600">Delete account</h2>
        <p className="mt-2 text-sm text-slate">
          Cancels your subscription right away (no refund for the current period), signs out every device and permanently deletes
          your account, usage data and any notes shown on the web. Notes, documents and meetings in the desktop app stay on your computer until you uninstall it.
        </p>
        {params.delete === "confirm" && <p className="mt-3 text-sm font-medium text-red-600">Type DELETE to confirm.</p>}
        {params.delete === "failed" && (
          <p className="mt-3 text-sm font-medium text-red-600">Something went wrong. Please try again or email hello@invisicue.com.</p>
        )}
        <form action={deleteAccount} className="mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="confirm-delete" className="sr-only">
            Type DELETE to confirm
          </label>
          <input
            id="confirm-delete"
            name="confirm"
            autoComplete="off"
            placeholder="Type DELETE"
            className="rounded-full px-4 py-2 text-sm ring-1 ring-black/15"
          />
          <button className="rounded-full px-5 py-2 text-sm font-semibold text-red-600 ring-1 ring-red-300 hover:bg-red-50">
            Delete my account
          </button>
        </form>
      </article>
    </div>
  );
}

const PLAN_NAME: Record<Access, string> = {
  pro: "Pro",
  trial: "Free session running",
  trial_ready: "Free session ready",
  trial_over: "Free session used",
  needs_card: "No plan yet",
  card_used: "No plan yet",
};

/** The one thing to do next, at the top of the page. */
function NextStep({ access }: { access: Access }) {
  const copy: Record<Exclude<Access, "pro">, { title: string; body: string }> = {
    needs_card: {
      title: "Get your free 30 minutes",
      body: "Save a card to unlock one session with every feature. You won't be charged now or when it ends.",
    },
    card_used: {
      title: "This card already had a free session",
      body: "Each card gets one. Try a different card, or choose Pro below.",
    },
    trial_ready: {
      title: "Your free 30 minutes are ready",
      body: "Install the app, sign in, and press Start when your call begins. The clock runs until the 30 minutes are up.",
    },
    trial: { title: "Your free session is running", body: "Everything in Pro is on. When it ends, nothing is charged." },
    trial_over: { title: "Your free 30 minutes are up", body: "Nothing was charged. Choose Pro below to keep going." },
  };
  if (access === "pro") return null;
  return (
    <article className="rounded-3xl bg-lavender p-7">
      <h2 className="text-xl font-bold">{copy[access].title}</h2>
      <p className="mt-1 max-w-xl text-slate">{copy[access].body}</p>
      {(access === "needs_card" || access === "card_used") &&
        (STRIPE_CONFIGURED ? (
          <form action={addTrialCard} className="mt-5">
            <button className="rounded-full bg-cue px-6 py-3 font-semibold text-white hover:bg-cue-dark">
              {access === "card_used" ? "Try another card" : "Save a card and unlock"}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate">Free sessions open at launch.</p>
        ))}
    </article>
  );
}

function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));
  return (
    <div className="mt-4">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-slate">
          {used} / {limit}
        </span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-mist">
        <div className="h-2 rounded-full bg-cue" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
