/** Plans and access. Shared by the website, the API and (as data from /api/v1/me) the desktop app. */
export type PlanId = "free" | "trial" | "pro";

/** One free session per new user. A card is saved first ($0), and nothing is charged when it ends. */
export const TRIAL_MINUTES = 30;
/** After the session, the user can still get the summary and follow-up for the call they just had. */
export const TRIAL_WRAPUP_MINUTES = 15;

export type Limits = { aiAnswers: number; listenSeconds: number; sttSessions: number; summaries: boolean };

export const PLAN_LIMITS: Record<PlanId, Limits> = {
  free: { aiAnswers: 0, listenSeconds: 0, sttSessions: 0, summaries: false },
  trial: { aiAnswers: 60, listenSeconds: TRIAL_MINUTES * 60, sttSessions: 10, summaries: true },
  pro: { aiAnswers: 1000, listenSeconds: 30 * 3600, sttSessions: 200, summaries: true },
};

export const PRICES = {
  proMonthly: { label: "$19", period: "per month" },
  proYearly: { label: "$15", period: "per month, billed yearly ($180)" },
};

export function currentPeriod(d = new Date()) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Trial usage is counted once, not per month, and never eats into a Pro month. */
export function usagePeriod(plan: PlanId, d = new Date()) {
  return plan === "pro" ? currentPeriod(d) : "trial";
}

export function isActiveSubscription(status?: string | null) {
  return status === "active" || status === "trialing" || status === "past_due";
}

/**
 * needs_card   signed in, no card saved yet
 * card_used    this card already had a free session on another account
 * trial_ready  card saved, 30 minutes not started
 * trial        inside the 30 minutes
 * trial_over   the 30 minutes are used
 */
export type Access = "needs_card" | "card_used" | "trial_ready" | "trial" | "trial_over" | "pro";

export type AccessRow = {
  plan?: string | null;
  subscription_status?: string | null;
  trial_card_at?: string | null;
  trial_card_reused?: boolean | null;
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
};

export function accessFor(p: AccessRow | null | undefined, now = new Date()): Access {
  if (!p) return "needs_card";
  if (p.plan === "pro" && isActiveSubscription(p.subscription_status)) return "pro";
  if (p.trial_started_at) return p.trial_ends_at && new Date(p.trial_ends_at) > now ? "trial" : "trial_over";
  if (p.trial_card_at) return "trial_ready";
  return p.trial_card_reused ? "card_used" : "needs_card";
}

export function planFor(access: Access): PlanId {
  return access === "pro" ? "pro" : access === "trial" ? "trial" : "free";
}

/** True for a short time after the free session, for summary and follow-up only. */
export function inWrapUp(p: AccessRow | null | undefined, now = new Date()) {
  if (accessFor(p, now) !== "trial_over" || !p?.trial_ends_at) return false;
  return now.getTime() < new Date(p.trial_ends_at).getTime() + TRIAL_WRAPUP_MINUTES * 60_000;
}

/** What to tell someone who can't use AI features right now. */
export const BLOCKED: Record<Exclude<Access, "pro" | "trial">, string> = {
  needs_card: "Add a card to start your free 30-minute session. You won't be charged.",
  card_used: "This card has already been used for a free session. Start Pro to keep going.",
  trial_ready: "Your free 30-minute session is ready. Press Start when your call begins.",
  trial_over: "Your free 30 minutes are up. Start Pro to keep going.",
};
