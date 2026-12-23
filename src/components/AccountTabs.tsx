import Link from "next/link";

export function AccountTabs({ here }: { here: "dashboard" | "account" }) {
  return (
    <nav aria-label="Your pages" className="inline-flex rounded-full bg-mist p-1 text-sm font-semibold">
      {(["dashboard", "account"] as const).map((p) => (
        <Link key={p} href={`/${p}`} aria-current={here === p ? "page" : undefined} className={`rounded-full px-5 py-2 ${here === p ? "bg-ink text-white" : "text-slate hover:text-ink"}`}>
          {p === "dashboard" ? "Dashboard" : "Account"}
        </Link>
      ))}
    </nav>
  );
}
