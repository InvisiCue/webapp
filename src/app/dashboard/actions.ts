"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function deleteWebNotes() {
  const user = await getUser();
  if (!user) redirect("/login?next=/dashboard");
  await supabaseAdmin().from("web_notes").delete().eq("user_id", user.id);
  redirect("/dashboard");
}
