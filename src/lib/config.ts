/** Public configuration (safe in the browser). */
export const LAUNCH_MODE: "waitlist" | "live" = process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist";
export const IS_LIVE = LAUNCH_MODE === "live";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://invisicue.com").replace(/\/$/, "");

export const AUTH_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const DOWNLOADS = {
  mac: process.env.NEXT_PUBLIC_DOWNLOAD_MAC || "", // Apple silicon
  macIntel: process.env.NEXT_PUBLIC_DOWNLOAD_MAC_INTEL || "",
  windows: process.env.NEXT_PUBLIC_DOWNLOAD_WINDOWS || "",
  linux: process.env.NEXT_PUBLIC_DOWNLOAD_LINUX || "",
};
