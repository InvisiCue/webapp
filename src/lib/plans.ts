/** Plan limits. Shared by the website, the API and (as data from /api/v1/me) the desktop app. */
export type PlanId = "free" | "pro";

export const PLAN_LIMITS: Record<PlanId, { aiAnswers: number; listenSeconds: number; sttSessions: number; summaries: boolean }> = {
  free: { aiAnswers: 10, listenSeconds: 0, sttSessions: 0, summaries: false },
  pro: { aiAnswers: 1000, listenSeconds: 30 * 3600, sttSessions: 200, summaries: true },
};

export const PRICES = {
  proMonthly: { label: "$19", period: "per month" },
  proYearly: { label: "$15", period: "per month, billed yearly ($180)" },
};

export function currentPeriod(d = new Date()) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isActiveSubscription(status?: string | null) {
  return status === "active" || status === "trialing" || status === "past_due";
}
