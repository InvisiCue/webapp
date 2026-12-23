/** Where a visitor came from: a utm_source tag, or the site that linked here. Never the full address. */
export function sourceFrom(search: string, referrer: string, ownHost: string) {
  const clean = (v: string) => v.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 60);
  const params = new URLSearchParams(search);
  const tag = clean(params.get("utm_source") || params.get("ref") || "");
  if (tag) return tag;
  try {
    const host = clean(new URL(referrer).hostname.replace(/^www\./, ""));
    if (host && host !== ownHost.replace(/^www\./, "")) return host;
  } catch {
    /* no referrer */
  }
  return "direct";
}
