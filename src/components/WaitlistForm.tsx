import { EARLY_ACCESS_FORM } from "@/lib/site";

/** "Join the waitlist" button: sends visitors to the InvisiCue Early Access Google Form. */
export function WaitlistForm({ dark = false, source = "home" }: { dark?: boolean; source?: string }) {
  return (
    <div className="w-full max-w-xl" data-source={source}>
      <a
        href={EARLY_ACCESS_FORM}
        className="inline-flex items-center gap-2 rounded-full bg-cue px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-cue/25 transition hover:bg-cue-dark"
      >
        Join the waitlist <span aria-hidden>→</span>
      </a>
      <p className={`mt-3 px-1 text-sm ${dark ? "text-white/60" : "text-slate"}`}>
        1-minute form. Free plan at launch. No spam, unsubscribe anytime.
      </p>
    </div>
  );
}
