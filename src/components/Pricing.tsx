import Link from "next/link";
import { EARLY_ACCESS_FORM } from "@/lib/site";
import { IS_LIVE } from "@/lib/config";

export const plans = [
  {
    name: "Free session",
    price: "$0",
    period: "30 minutes, once",
    blurb: "Try everything in Pro on one real call.",
    features: [
      "Every Pro feature for 30 minutes",
      "You choose when the clock starts",
      "Summary and follow-up for that call",
      "Card needed. No charge when it ends",
    ],
    cta: IS_LIVE ? "Start free session" : "Join the waitlist",
    href: IS_LIVE ? "/login?next=/account" : EARLY_ACCESS_FORM,
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month, or $15/month billed yearly",
    blurb: "For sales, solutions and founders on calls every day.",
    features: [
      "Private notes overlay and share check",
      "Live listening and transcript (30 hours/month)",
      "1,000 AI answers per month, with sources",
      "Answers from your own docs (PDF, Word, text)",
      "Auto-answer questions as they're asked",
      "Call summaries and follow-up email drafts",
    ],
    cta: IS_LIVE ? "Choose Pro" : "Join the waitlist",
    href: IS_LIVE ? "/login?next=/account%23upgrade" : EARLY_ACCESS_FORM,
    highlight: true,
  },
  {
    name: "Team & Enterprise",
    price: "Custom",
    period: "volume pricing",
    blurb: "For sales and solutions teams that want the same right answer from every rep.",
    features: [
      "Everything in Pro",
      "Shared team knowledge base",
      "Admin controls and disclosure defaults",
      "SSO, invoicing and security review",
      "Priority support",
    ],
    cta: "Contact us",
    href: "/contact",
    highlight: false,
  },
];

export function Pricing() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => (
        <article
          key={p.name}
          className={`flex flex-col rounded-3xl p-7 ${
            p.highlight ? "bg-ink text-white shadow-2xl shadow-cue/20 ring-2 ring-cue" : "bg-white ring-1 ring-black/10"
          }`}
        >
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            {p.name}
            {p.highlight && <span className="rounded-full bg-cue px-2.5 py-0.5 text-xs font-semibold">Most popular</span>}
          </h3>
          <p className={`mt-1 text-sm ${p.highlight ? "text-white/60" : "text-slate"}`}>{p.blurb}</p>
          <p className="mt-6 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight">{p.price}</span>
            <span className={`text-sm ${p.highlight ? "text-white/60" : "text-slate"}`}>{p.period}</span>
          </p>
          <ul className={`mt-6 flex-1 space-y-2.5 text-sm ${p.highlight ? "text-white/85" : "text-slate"}`}>
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <span className={p.highlight ? "text-cue-light" : "text-cue"} aria-hidden>✓</span>
                {f}
              </li>
            ))}
          </ul>
          <Link
            href={p.href}
            className={`mt-8 rounded-full px-5 py-3 text-center text-sm font-semibold transition ${
              p.highlight ? "bg-cue text-white hover:bg-cue-dark" : "bg-mist text-ink hover:bg-lavender"
            }`}
          >
            {p.cta}
          </Link>
        </article>
      ))}
    </div>
  );
}
