import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { HeaderAuth } from "./HeaderAuth";
import { ActiveDesktopLinks, DesktopLinks, MobileMenu } from "./HeaderNav";
import { EARLY_ACCESS_FORM } from "@/lib/site";
import { IS_LIVE } from "@/lib/config";

const cta = "whitespace-nowrap rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-cue";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <Logo />
        <Suspense fallback={<DesktopLinks />}>
          <ActiveDesktopLinks />
        </Suspense>
        <div className="flex items-center gap-2 md:gap-4">
          {IS_LIVE ? (
            <Suspense fallback={<Link href="/login" className={cta}>Start free</Link>}>
              <HeaderAuth cta={cta} />
            </Suspense>
          ) : (
            <a href={EARLY_ACCESS_FORM} className={cta}>
              Join the waitlist
            </a>
          )}
          <MobileMenu showAccount={IS_LIVE} />
        </div>
      </div>
    </header>
  );
}
