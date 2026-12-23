"use client";

import { useState } from "react";

/** One measure per day as bars, with a readout on hover or focus and a table for screen readers. */
export function DayBars({ days, unit, empty }: { days: { label: string; value: number }[]; unit: [string, string]; empty: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(...days.map((d) => d.value), 1);
  const total = days.reduce((a, d) => a + d.value, 0);
  const say = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? unit[0] : unit[1]}`;
  if (!total) return <p className="mt-6 text-sm text-slate">{empty}</p>;
  const shown = at === null ? null : days[at];
  return (
    <figure className="mt-3">
      <p className="h-5 text-sm text-slate" aria-live="polite">
        {shown ? `${shown.label}: ${say(shown.value)}` : `${say(total)} in ${days.length} days`}
      </p>
      <div className="mt-3 flex h-32 items-end border-b border-black/15" onMouseLeave={() => setAt(null)}>
        {days.map((d, i) => (
          <button
            key={d.label}
            type="button"
            aria-label={`${d.label}: ${say(d.value)}`}
            onMouseEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            onClick={() => setAt(i)}
            className="group flex h-full flex-1 items-end justify-center px-px outline-none"
          >
            <span
              className={`block w-full max-w-6 rounded-t bg-cue transition-opacity group-focus-visible:ring-2 group-focus-visible:ring-ink ${at !== null && at !== i ? "opacity-40" : ""}`}
              style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }}
            />
          </button>
        ))}
      </div>
      <figcaption className="mt-1.5 flex justify-between text-xs text-grey">
        <span>{days[0].label}</span>
        <span>Highest: {max.toLocaleString("en-US")}</span>
        <span>{days[days.length - 1].label}</span>
      </figcaption>
    </figure>
  );
}
