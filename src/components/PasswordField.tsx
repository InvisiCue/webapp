"use client";

import { useState } from "react";

export const MIN_PASSWORD = 8;

export function PasswordField(props: { value: string; onChange: (v: string) => void; isNew: boolean; label?: string; aside?: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="password" className="block text-sm font-medium">{props.label ?? "Password"}</label>
        {props.aside}
      </div>
      <div className="relative mt-1.5">
        <input
          id="password"
          name="password"
          type={shown ? "text" : "password"}
          required
          minLength={props.isNew ? MIN_PASSWORD : undefined}
          autoComplete={props.isNew ? "new-password" : "current-password"}
          aria-describedby={props.isNew ? "password-hint" : undefined}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          className="w-full rounded-xl py-3 pl-4 pr-16 ring-1 ring-black/15 outline-none focus:ring-2 focus:ring-cue"
        />
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-slate hover:text-ink">
          {shown ? "Hide" : "Show"}
        </button>
      </div>
      {props.isNew && <p id="password-hint" className="mt-1.5 text-xs text-grey">At least {MIN_PASSWORD} characters.</p>}
    </div>
  );
}
