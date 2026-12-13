import Link from "next/link";

export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 132 132" aria-hidden="true" className={className}>
      <rect width="132" height="132" rx="30" fill="#6B5BFF" />
      <rect x="44" y="26" width="64" height="50" rx="11" fill="#fff" opacity="0.32" />
      <rect x="26" y="46" width="64" height="50" rx="11" fill="#fff" />
      <rect x="38" y="60" width="30" height="5" rx="2.5" fill="#6B5BFF" />
      <rect x="38" y="70" width="40" height="5" rx="2.5" fill="#6B5BFF" opacity="0.7" />
      <rect x="38" y="80" width="22" height="5" rx="2.5" fill="#6B5BFF" opacity="0.5" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight" aria-label="InvisiCue home">
      <LogoMark size={30} />
      <span className="text-lg">
        <span className="text-grey">Invisi</span>
        <span className={dark ? "text-white" : "text-ink"}>Cue</span>
      </span>
    </Link>
  );
}
