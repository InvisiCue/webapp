import Link from "next/link";
import { EARLY_ACCESS_FORM } from "@/lib/site";
import { IS_LIVE } from "@/lib/config";

/** Main call to action. Waitlist mode: "Join the waitlist" (Google Form). Live mode: "Start free session" + download. */
export function WaitlistForm({ dark = false, source = "home" }: { dark?: boolean; source?: string }) {
  const primary =
    "inline-flex items-center gap-2 rounded-full bg-cue px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-cue/25 transition hover:bg-cue-dark";
  return (
    <div className="w-full max-w-xl" data-source={source}>
      {IS_LIVE ? (
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/login" className={primary}>
            Start free session <span aria-hidden>→</span>
          </Link>
          <Link
            href="/download"
            className={`rounded-full px-6 py-3.5 text-base font-semibold transition ${dark ? "text-white ring-1 ring-white/30 hover:bg-white/10" : "text-ink ring-1 ring-black/15 hover:bg-mist"}`}
          >
            Download
          </Link>
        </div>
      ) : (
        <a href={EARLY_ACCESS_FORM} className={primary}>
          Join the waitlist <span aria-hidden>→</span>
        </a>
      )}
      <p className={`mt-3 px-1 text-sm ${dark ? "text-white/60" : "text-slate"}`}>
        {IS_LIVE ? "30 minutes free. Card needed, no charge unless you choose Pro." : "1-minute form. 30-minute free session at launch. No spam, unsubscribe anytime."}
      </p>
    </div>
  );
}
