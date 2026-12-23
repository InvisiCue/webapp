"use client";

import { useEffect } from "react";
import { sourceFrom } from "@/lib/source";

const KEY = "ivc_source";

/** Remembers, for this tab only, how the visitor arrived. */
export function RememberSource() {
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(KEY)) sessionStorage.setItem(KEY, sourceFrom(location.search, document.referrer, location.hostname));
    } catch {
      /* storage blocked */
    }
  }, []);
  return null;
}

/** Saves it once, on a new account. */
export function SaveSource({ save }: { save: (source: string) => Promise<void> }) {
  useEffect(() => {
    try {
      void save(sessionStorage.getItem(KEY) || "direct").catch(() => undefined);
    } catch {
      /* storage blocked */
    }
  }, [save]);
  return null;
}
