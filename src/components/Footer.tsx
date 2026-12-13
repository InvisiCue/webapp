import Link from "next/link";
import { Logo } from "./Logo";
import { footerNav, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">{site.shortDescription}</p>
          <div className="mt-5 flex gap-4 text-sm text-white/70">
            <a href={site.xUrl} rel="me noopener" target="_blank" className="hover:text-white">X</a>
            <a href={site.linkedinUrl} rel="noopener" target="_blank" className="hover:text-white">LinkedIn</a>
            <a href={site.productHuntUrl} rel="noopener" target="_blank" className="hover:text-white">Product Hunt</a>
          </div>
        </div>
        {Object.entries(footerNav).map(([group, links]) => (
          <nav key={group} aria-label={group}>
            <h2 className="text-sm font-semibold text-white">{group}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/60">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© 2026 InvisiCue. All rights reserved.</p>
          <p>Made for presenters. Not for interviews or exams.</p>
        </div>
      </div>
    </footer>
  );
}
