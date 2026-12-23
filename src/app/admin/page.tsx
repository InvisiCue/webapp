import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DayBars } from "@/components/DayBars";
import { isAdmin } from "@/lib/admin";
import { duration, lastDays } from "@/lib/days";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Business", robots: { index: false, follow: false } };

type Stats = {
  signups: number; cards: number; started: number; everPaid: number; proMonthly: number; proYearly: number; cancelling: number; pastDue: number; active7: number;
  answers30: Record<"ask" | "suggest" | "screen" | "summary" | "followup" | "listenSeconds", number>;
  signupsByDay: Record<string, number>;
  sources: { source: string; signups: number; paid: number }[];
  versions: { version: string; platform: string; devices: number }[];
};

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <Suspense fallback={<p className="text-slate">Loading…</p>}>
        <Content />
      </Suspense>
    </section>
  );
}

async function Content() {
  const user = await getUser();
  if (!isAdmin(user)) notFound(); // looks like any missing page to everyone else
  const { data, error } = await supabaseAdmin().rpc("admin_stats");
  if (error || !data) return <p className="text-slate">The numbers aren&apos;t set up yet. Run supabase/migrations/0002_dashboard.sql in Supabase → SQL Editor.</p>;
  const s = data as Stats;
  const mrr = s.proMonthly * 19 + s.proYearly * 15;
  const funnel = [["Signed up", s.signups], ["Saved a card", s.cards], ["Started the free session", s.started], ["Paid for Pro", s.everPaid]] as const;
  const os: Record<string, string> = { darwin: "Mac", win32: "Windows", linux: "Linux" };
  const card = "rounded-3xl p-6 ring-1 ring-black/10";
  const a = s.answers30;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Business</h1>
      <p className="mt-1 text-slate">Only you can see this. Totals only, never anyone&apos;s notes or calls.</p>
      <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Monthly revenue", `$${mrr.toLocaleString("en-US")}`, "Before Stripe fees and discounts"],
          ["Pro users", String(s.proMonthly + s.proYearly), `${s.proMonthly} monthly, ${s.proYearly} yearly`],
          ["Leaving", String(s.cancelling), `${s.pastDue} with a failed payment`],
          ["Active this week", String(s.active7), "Used AI or listening"],
        ].map(([k, v, hint]) => (
          <div key={k} className={card}>
            <dt className="text-sm text-slate">{k}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight">{v}</dd>
            <dd className="mt-1 text-xs text-grey">{hint}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-semibold">From sign-up to paying</h2>
          <ul className="mt-5 space-y-3.5">
            {funnel.map(([label, n]) => (
              <li key={label} className="text-sm">
                <span className="flex justify-between"><span>{label}</span><span className="tabular-nums text-slate">{n}{s.signups ? ` (${Math.round((n / s.signups) * 100)}%)` : ""}</span></span>
                <span className="mt-1.5 block h-2 rounded-r bg-cue" style={{ width: n ? `max(4px, ${(n / Math.max(s.signups, 1)) * 100}%)` : 0 }} aria-hidden />
              </li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="font-semibold">Sign-ups per day</h2>
          <DayBars days={lastDays(30, s.signupsByDay)} unit={["sign-up", "sign-ups"]} empty="No sign-ups in the last 30 days." />
        </section>
        <Table title="Where sign-ups come from" head={["Source", "Sign-ups", "Paid"]} rows={s.sources.map((r) => [r.source, r.signups, r.paid])} />
        <Table
          title="What people use, last 30 days"
          head={["Feature", "Times"]}
          rows={[["What to say", a.suggest], ["Typed questions", a.ask], ["Screenshot answers", a.screen], ["Summaries", a.summary], ["Follow-ups", a.followup], ["Listening", duration(a.listenSeconds)]]}
        />
        <Table title="App versions in use" head={["Version", "System", "Devices"]} rows={s.versions.map((v) => [v.version, os[v.platform] ?? "Unknown", v.devices])} />
      </div>
    </>
  );
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="rounded-3xl p-6 ring-1 ring-black/10">
      <h2 className="font-semibold">{title}</h2>
      {rows.length ? (
        <table className="mt-3 w-full text-left text-sm">
          <thead className="text-slate"><tr>{head.map((h, i) => <th key={h} scope="col" className={`py-2 font-medium ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.join()} className="border-t border-black/5">{r.map((c, i) => <td key={i} className={`py-2.5 tabular-nums ${i ? "text-right" : ""}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mt-3 text-sm text-slate">Nothing yet.</p>
      )}
    </section>
  );
}
