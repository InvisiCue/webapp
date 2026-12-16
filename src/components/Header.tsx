import Link from "next/link";
import { Logo } from "./Logo";
import { EARLY_ACCESS_FORM, nav } from "@/lib/site";
import { IS_LIVE } from "@/lib/config";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-slate md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        {IS_LIVE ? (
          <div className="flex items-center gap-4">
            <Link href="/account" className="text-sm font-medium text-slate hover:text-ink">
              Sign in
            </Link>
            <Link href="/login" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-cue">
              Get started
            </Link>
          </div>
        ) : (
          <a
            href={EARLY_ACCESS_FORM}
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-cue"
          >
            Join the waitlist
          </a>
        )}
      </div>
      <nav aria-label="Main mobile" className="flex gap-5 overflow-x-auto border-t border-black/5 px-5 py-2 text-sm text-slate md:hidden">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="whitespace-nowrap">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
