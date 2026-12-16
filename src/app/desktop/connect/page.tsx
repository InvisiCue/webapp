import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { approveDesktop } from "./actions";

export const metadata: Metadata = {
  title: "Connect the desktop app",
  robots: { index: false, follow: false },
};

const STATE_RE = /^[A-Za-z0-9_-]{16,128}$/;
const CHALLENGE_RE = /^[A-Za-z0-9_-]{43}$/;

export default function ConnectPage(props: PageProps<"/desktop/connect">) {
  return (
    <section className="mx-auto max-w-md px-5 py-20 text-center">
      <Suspense fallback={<p className="text-slate">Loading…</p>}>
        <Connect searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}

async function Connect({ searchParams }: { searchParams: PageProps<"/desktop/connect">["searchParams"] }) {
  const sp = await searchParams;
  const state = typeof sp.state === "string" ? sp.state : "";
  const challenge = typeof sp.code_challenge === "string" ? sp.code_challenge : "";
  const device = typeof sp.device === "string" ? sp.device.slice(0, 60) : "your computer";

  if (!STATE_RE.test(state) || !CHALLENGE_RE.test(challenge) || sp.code_challenge_method !== "S256") {
    return (
      <>
        <h1 className="text-2xl font-bold">This link is incomplete</h1>
        <p className="mt-3 text-slate">Open InvisiCue on your computer and click “Sign in” again.</p>
      </>
    );
  }

  const user = await getUser();
  if (!user) {
    const back = `/desktop/connect?${new URLSearchParams({ state, code_challenge: challenge, code_challenge_method: "S256", device })}`;
    redirect(`/login?next=${encodeURIComponent(back)}`);
  }

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Connect InvisiCue on {device}?</h1>
      <p className="mt-3 text-slate">
        The app will be signed in as <strong className="text-ink">{user.email}</strong>. Only approve this if you just clicked “Sign in” in
        the InvisiCue app.
      </p>
      <form action={approveDesktop} className="mt-8">
        <input type="hidden" name="state" value={state} />
        <input type="hidden" name="code_challenge" value={challenge} />
        <button className="w-full rounded-full bg-cue px-5 py-3 font-semibold text-white hover:bg-cue-dark">Connect the app</button>
      </form>
      <p className="mt-4 text-xs text-grey">You can sign out any device from your account page.</p>
    </>
  );
}
