/** Checks notes sent by the desktop app. Pure, so it can be tested. */
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type WebNote = { id: string; kind: "deck" | "meeting"; title: string; body: string; notedAt: string };

export function cleanNotes(raw: unknown): WebNote[] | null {
  if (!Array.isArray(raw)) return null;
  const text = (v: unknown, max: number) => String(v ?? "").replaceAll("\u0000", "").slice(0, max);
  return raw.slice(0, 200).flatMap((r) => {
    const n = (r ?? {}) as Partial<WebNote>;
    const at = Date.parse(String(n.notedAt));
    if (!UUID.test(String(n.id)) || (n.kind !== "deck" && n.kind !== "meeting") || Number.isNaN(at)) return [];
    return [{ id: String(n.id), kind: n.kind, title: text(n.title, 200) || "Untitled", body: text(n.body, 20_000), notedAt: new Date(at).toISOString() }];
  });
}
