/**
 * Helpers for the zero-config local demo path.
 *
 * Dev-bypass auth remains gated by `isDevBypassEnabled()` in `lib/auth/access.ts`
 * (disabled when VERCEL_ENV or NODE_ENV is production).
 *
 * Demo *guidance* only hides itself on true Vercel production, so a local
 * `next start` without Supabase can still surface /chat/demo links.
 */

export function isVercelProduction(): boolean {
  return process.env.VERCEL_ENV === "production";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

/**
 * True when Supabase public env is missing and this is not Vercel production.
 * Used by `/` and `/login` to surface mock demo entry points.
 */
export function shouldOfferLocalDemo(): boolean {
  return !isVercelProduction() && !isSupabaseConfigured();
}
