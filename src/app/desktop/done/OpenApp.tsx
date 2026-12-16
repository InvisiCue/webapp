"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export function OpenApp() {
  const params = useSearchParams();
  const [copied, setCopied] = useState(false);
  const href = useMemo(() => {
    const code = params.get("code") || "";
    const state = params.get("state") || "";
    if (!/^[A-Za-z0-9_-]{20,128}$/.test(code) || !/^[A-Za-z0-9_-]{16,128}$/.test(state)) return "";
    return `invisicue://auth?${new URLSearchParams({ code, state })}`;
  }, [params]);

  useEffect(() => {
    if (href) window.location.href = href;
  }, [href]);

  if (!href) return <p className="mt-6 text-sm text-red-600">This link is incomplete. Try signing in from the app again.</p>;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <a href={href} className="inline-block rounded-full bg-cue px-6 py-3 font-semibold text-white hover:bg-cue-dark">
        Open InvisiCue
      </a>
      <button
        onClick={() => void navigator.clipboard.writeText(href).then(() => setCopied(true))}
        className="rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-black/15 hover:bg-mist"
      >
        {copied ? "Copied. Paste it in the app" : "Copy link"}
      </button>
    </div>
  );
}
