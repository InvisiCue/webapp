import { desktopRelease } from "@/lib/desktop-release";

/** GET /api/v1/desktop-release — which app version people may get, and how. Public: holds nothing private. */
export async function GET() {
  return Response.json(desktopRelease, { headers: { "cache-control": "public, max-age=60, s-maxage=60" } });
}
