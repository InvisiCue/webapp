"use client";

import { useState, useSyncExternalStore } from "react";
import { DOWNLOADS, IS_LIVE } from "@/lib/config";
import { detectOs, type Os } from "@/lib/detect-os";
import { EARLY_ACCESS_FORM } from "@/lib/site";

const never = () => () => {};
const read = (): Os => detectOs(navigator.userAgent, navigator.maxTouchPoints);

/** Shows the right download for this computer first, with a switch for people downloading for another one. */
export function DownloadPicker({ center = false }: { center?: boolean }) {
  // The server can't know the visitor's computer, so it renders "unknown" and the browser fills it in.
  const os = useSyncExternalStore<Os>(never, read, () => "unknown");
  const [chosen, setChosen] = useState<"mac" | "windows" | null>(null);
  const shown = chosen ?? (os === "mac" || os === "windows" ? os : null);
  const align = center ? "items-center text-center" : "items-start";

  if (os === "mobile" && !chosen) {
    return (
      <div className={`flex flex-col gap-3 ${align}`}>
        <p className="font-semibold">InvisiCue runs on your computer</p>
        <p className="text-sm text-slate">Open invisicue.com/download on the Mac or Windows PC you take calls on.</p>
        <Switch shown={shown} onChoose={setChosen} />
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-4 ${align}`}>
      <Switch shown={shown} onChoose={setChosen} />
      {os === "linux" && !chosen && (
        <p className="max-w-md text-sm text-slate">
          You&apos;re on Linux, where windows can&apos;t be hidden from screen share. InvisiCue is made for Mac and Windows.
        </p>
      )}
      {shown === "mac" && (
        <Buttons
          links={[
            { label: "Download for Mac (Apple silicon)", href: DOWNLOADS.mac },
            { label: "Mac with Intel chip", href: DOWNLOADS.macIntel },
          ]}
          waitlist="Join the waitlist for Mac"
          hint="Not sure which chip? Apple menu → About This Mac. M1 or newer is Apple silicon."
        />
      )}
      {shown === "windows" && (
        <Buttons
          links={[{ label: "Download for Windows", href: DOWNLOADS.windows }]}
          waitlist="Join the waitlist for Windows"
          hint="Windows 10 (version 2004) or later, and Windows 11."
        />
      )}
      {!shown && <p className="text-sm text-slate">Choose your computer to see the right version.</p>}
    </div>
  );
}

function Switch({ shown, onChoose }: { shown: "mac" | "windows" | null; onChoose: (os: "mac" | "windows") => void }) {
  return (
    <div role="group" aria-label="Your computer" className="inline-flex rounded-full bg-mist p-1 text-sm font-semibold ring-1 ring-black/5">
      {(["mac", "windows"] as const).map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={shown === o}
          onClick={() => onChoose(o)}
          className={`rounded-full px-5 py-2 transition ${shown === o ? "bg-ink text-white" : "text-slate hover:text-ink"}`}
        >
          {o === "mac" ? "Mac" : "Windows"}
        </button>
      ))}
    </div>
  );
}

function Buttons({ links, waitlist, hint }: { links: { label: string; href: string }[]; waitlist: string; hint: string }) {
  const ready = IS_LIVE ? links.filter((l) => l.href) : [];
  const primary = "rounded-full bg-cue px-7 py-3.5 font-semibold text-white shadow-lg shadow-cue/25 transition hover:bg-cue-dark";
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {ready.length ? (
          ready.map((l, i) => (
            <a key={l.label} href={l.href} className={i === 0 ? primary : "rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-black/15 hover:bg-mist"}>
              {l.label}
            </a>
          ))
        ) : (
          <a href={EARLY_ACCESS_FORM} className={primary}>
            {waitlist}
          </a>
        )}
      </div>
      <p className="text-sm text-slate">{hint}</p>
    </>
  );
}
