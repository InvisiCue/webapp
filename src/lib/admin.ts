/** True for the emails in ADMIN_EMAILS (comma-separated), once that address is confirmed. */
export function isAdmin(user: { email?: string | null; email_confirmed_at?: string | null } | null, list = process.env.ADMIN_EMAILS) {
  const emails = (list ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  return Boolean(user?.email && user.email_confirmed_at && emails.includes(user.email.toLowerCase()));
}
