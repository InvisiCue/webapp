import type { MetadataRoute } from "next";
import { posts } from "@/lib/posts";
import { site } from "@/lib/site";

const UPDATED = "2026-12-13";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["", 1, "weekly"],
    ["/download", 0.9, "weekly"],
    ["/pricing", 0.9, "monthly"],
    ["/blog", 0.8, "weekly"],
    ["/security", 0.6, "monthly"],
    ["/about", 0.5, "monthly"],
    ["/contact", 0.4, "yearly"],
    ["/privacy-policy", 0.3, "yearly"],
    ["/terms", 0.3, "yearly"],
    ["/acceptable-use", 0.3, "yearly"],
    ["/cookie-policy", 0.2, "yearly"],
  ];
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({
      url: `${site.url}${path}`,
      lastModified: UPDATED,
      changeFrequency,
      priority,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
