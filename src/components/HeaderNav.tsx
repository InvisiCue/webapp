"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/lib/site";

export function DesktopLinks({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-slate md:flex">
      {nav.map((item) => {
        const here = !item.href.includes("#") && pathname?.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={here ? "page" : undefined} className={`transition hover:text-ink ${here ? "text-ink underline decoration-cue decoration-2 underline-offset-8" : ""}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ActiveDesktopLinks() {
  return <DesktopLinks pathname={usePathname()} />;
}

export function MobileMenu({ showAccount }: { showAccount: boolean }) {
  const [open, setOpen] = useState(false);
  const links = showAccount ? [...nav, { href: "/account", label: "Sign in" }] : nav;
  return (
    <div className="md:hidden" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="flex size-11 items-center justify-center rounded-full hover:bg-mist"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 6h14M3 14h14" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Main mobile" className="absolute inset-x-0 top-16 border-b border-black/10 bg-white px-5 py-3 shadow-lg">
          {links.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block border-b border-black/5 py-3.5 text-base font-medium last:border-0">
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
