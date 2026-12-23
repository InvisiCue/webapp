import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { publishedPost } from "@/lib/blog";

export const alt = "InvisiCue blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await publishedPost(slug);
  const bold = await readFile(join(process.cwd(), "src/app/fonts/InterDisplay-Bold.otf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "radial-gradient(circle at 88% 8%, rgba(107,91,255,0.6) 0%, #12131A 55%)", color: "#fff", padding: 72, position: "relative", overflow: "hidden", fontFamily: "Inter Display" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: "#6B5BFF", display: "flex", position: "relative" }}>
              <div style={{ position: "absolute", left: 22, top: 13, width: 32, height: 25, borderRadius: 6, background: "rgba(255,255,255,0.32)" }} />
              <div style={{ position: "absolute", left: 13, top: 23, width: 32, height: 25, borderRadius: 6, background: "#fff" }} />
            </div>
            <span style={{ color: "#8A8FA3" }}>Invisi</span>
            <span style={{ marginLeft: -18 }}>Cue</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            <span>{post?.title ?? "InvisiCue blog"}</span>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#A3A6B8" }}>
            invisicue.com/blog
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Inter Display", data: bold, weight: 700, style: "normal" }] },
  );
}
