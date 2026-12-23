import { cacheLife } from "next/cache";
import { posts, type Post } from "./posts";

/** Posts that are out today, newest first. Days change at midnight in India. Re-checked every hour, so scheduled posts appear without a new deploy. */
export async function publishedPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return posts.filter((p) => p.date <= today).sort((a, b) => b.date.localeCompare(a.date));
}

export async function publishedPost(slug: string) {
  return (await publishedPosts()).find((p) => p.slug === slug);
}
