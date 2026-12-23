// Made-up settings for the smoke test. They override .env.local, so real accounts are never touched.
export const SUPABASE_PORT = 54399;
export const SITE_PORT = 3199;
export const ANON = "smoke-anon-key";
export const env = {
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${SUPABASE_PORT}`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: ANON,
  SUPABASE_SERVICE_ROLE_KEY: "smoke-service-key",
  STRIPE_SECRET_KEY: "sk_test_smoke",
  STRIPE_WEBHOOK_SECRET: "whsec_smoke",
  GEMINI_API_KEY: "smoke-gemini-key",
  ASSEMBLYAI_API_KEY: "smoke-assembly-key",
  NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${SITE_PORT}`,
  NEXT_PUBLIC_LAUNCH_MODE: "live",
  ADMIN_EMAILS: "boss@example.com",
};
