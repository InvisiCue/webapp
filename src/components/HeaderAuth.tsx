"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

/** Only decides which link to show. Private pages check the real session on the server. */
const signedIn = () => /(^|; )sb-[^=]+-auth-token(\.\d+)?=/.test(document.cookie);
const never = () => () => {};

export function HeaderAuth({ cta }: { cta: string }) {
  usePathname(); // look again after moving between pages
  const yes = useSyncExternalStore(never, signedIn, () => false);
  return yes ? (
    <Link href="/dashboard" className={cta}>
      Dashboard
    </Link>
  ) : (
    <>
      <Link href="/login" className="hidden text-sm font-medium text-slate hover:text-ink md:block">
        Sign in
      </Link>
      <Link href="/login?mode=signup" className={cta}>
        Start free
      </Link>
    </>
  );
}
