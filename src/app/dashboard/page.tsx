import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountTabs } from "@/components/AccountTabs";
import { DayBars } from "@/components/DayBars";
import { AUTH_CONFIGURED } from "@/lib/config";
import { duration, lastDays } from "@/lib/days";
import { PLAN_LIMITS, accessFor, usagePeriod } from "@/lib/plans";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { deleteWebNotes } from "./actions";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const DAYS = 14;
const KINDS = [
  ["suggest", "What to say"],
  ["ask", "Questions you typed"],
  ["screen", "Screenshot answers"],
  ["summary", "Meeting summaries"],
  ["followup", "Follow-up emails"],
] as const;
type Kind = (typeof KINDS)[number][0];
type Day = Record<Kind, number> & { day: string; listen_seconds: number };

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <AccountTabs here="dashboard" />
      </div>
      {AUTH_CONFIGURED ? (
        <Suspense fallback={<p className="mt-8 text-slate">Loading…</p>}>
          <Content />
        </Suspense>
      ) : (
        <p className="mt-6 text-slate">Accounts open at launch on December 28.</p>
      )}
    </section>
  );
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

async function Content() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");
  const db = supabaseAdmin();
  const since = daysAgo(30);
  const { data: profile } = await db.from("profiles").select("*").eq("id", user.id).single();
  const access = accessFor(profile);
  const plan = access === "pro" ? "pro" : "trial";
  const [{ data: usage }, { data: daily }, { data: sessions, count }, { data: notes }] = await Promise.all([
    db.from("usage").select("ai_answers, listen_seconds").eq("user_id", user.id).eq("period", usagePeriod(plan)).maybeSingle(),
    db.from("usage_daily").select("*").eq("user_id", user.id).gte("day", since.slice(0, 10)),
    db.from("sessions").select("id, started_at, duration_seconds, answers", { count: "exact" }).eq("user_id", user.id).gte("started_at", since).order("started_at", { ascending: false }).limit(20),
    db.from("web_notes").select("id, device_id, kind, title, body, noted_at").eq("user_id", user.id).order("noted_at", { ascending: false }).limit(100),
  ]);

  const days = (daily ?? []) as Day[];
  const answersOn = (d: Day) => KINDS.reduce((a, [k]) => a + (d[k] ?? 0), 0);
  const total = (k: Kind) => days.reduce((a, d) => a + (d[k] ?? 0), 0);
  const kinds = KINDS.map(([k, label]) => ({ label, n: total(k) })).filter((k) => k.n > 0).sort((a, b) => b.n - a.n);
  const most = Math.max(...kinds.map((k) => k.n), 1);
  const limits = PLAN_LIMITS[plan];
  const left = Math.max(0, limits.aiAnswers - (usage?.ai_answers ?? 0));
  const card = "rounded-3xl p-6 ring-1 ring-black/10";

  return (
    <div className="mt-8 space-y-5">
      {access !== "pro" && access !== "trial" && (
        <p className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-lavender px-6 py-4">
          <span className="font-medium">
            {access === "trial_ready" ? "Your free 30 minutes are ready. Press Start in the app when your call begins." : access === "trial_over" ? "Your free 30 minutes are used." : "Your first 30 minutes are free."}
          </span>
          <Link href={access === "trial_ready" ? "/download" : "/account#upgrade"} className="rounded-full bg-cue px-5 py-2.5 text-sm font-semibold text-white hover:bg-cue-dark">
            {access === "trial_ready" ? "Get the app" : access === "trial_over" ? "Choose Pro" : "Get started"}
          </Link>
        </p>
      )}

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Sessions, last 30 days", String(count ?? 0)],
          ["Listening, last 30 days", duration(days.reduce((a, d) => a + d.listen_seconds, 0))],
          ["Answers, last 30 days", days.reduce((a, d) => a + answersOn(d), 0).toLocaleString("en-US")],
          access === "pro" ? ["Answers left this month", left.toLocaleString("en-US")] : ["Answers left, free session", access === "trial_over" ? "0" : String(left)],
        ].map(([k, v]) => (
          <div key={k} className={card}>
            <dt className="text-sm text-slate">{k}</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 md:grid-cols-2">
        <section className={card}>
          <h2 className="font-semibold">Answers per day</h2>
          <DayBars days={lastDays(DAYS, Object.fromEntries(days.map((d) => [d.day, answersOn(d)])))} unit={["answer", "answers"]} empty="Your answers show up here after your first call." />
        </section>
        <section className={card}>
          <h2 className="font-semibold">What you used, last 30 days</h2>
          {kinds.length ? (
            <ul className="mt-5 space-y-3.5">
              {kinds.map((k) => (
                <li key={k.label} className="text-sm">
                  <span className="flex justify-between"><span>{k.label}</span><span className="tabular-nums text-slate">{k.n.toLocaleString("en-US")}</span></span>
                  <span className="mt-1.5 block h-2 rounded-r bg-cue" style={{ width: `max(4px, ${(k.n / most) * 100}%)` }} aria-hidden />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-slate">Nothing yet. Open the app and ask it something.</p>
          )}
        </section>
      </div>

      <section className={card}>
        <h2 className="font-semibold">Recent sessions</h2>
        {sessions?.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate"><tr>{["Date", "Length", "Answers"].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-t border-black/5">
                    <td className="py-2.5 pr-4">{new Date(s.started_at).toLocaleDateString("en-US", { dateStyle: "medium" })}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{duration(s.duration_seconds)}</td>
                    <td className="py-2.5 tabular-nums">{s.answers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate">Press Listen in the app when a call starts, and it shows up here afterwards.</p>
        )}
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-semibold">Your notes</h2>
          {notes && notes.length > 0 && (
            <form action={deleteWebNotes}>
              <button className="text-sm text-red-600 underline">Delete from the web</button>
            </form>
          )}
        </div>
        {notes?.length ? (
          <>
            <p className="mt-1 text-sm text-slate">Copies from your computer. To stop sharing them, turn off “Show my notes on the web” in the app&apos;s settings.</p>
            <ul className="mt-3 divide-y divide-black/5">
              {notes.map((n) => (
                <li key={n.device_id + n.id}>
                  <details className="group py-3">
                    <summary className="flex cursor-pointer items-baseline justify-between gap-4">
                      <span className="font-medium">{n.title}</span>
                      <span className="shrink-0 text-xs text-grey">{n.kind === "deck" ? "Speaker notes" : "Meeting"} · {new Date(n.noted_at).toLocaleDateString("en-US", { dateStyle: "medium" })}</span>
                    </summary>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate">{n.body}</p>
                  </details>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-sm leading-6 text-slate">
            Your notes are saved only on your computer. To read your speaker notes and meeting summaries here too, turn on “Show my notes on the web” in the app&apos;s settings.
          </p>
        )}
      </section>
    </div>
  );
}
