// ============================================================
//  Spotlight — Supabase browser client
//
//  Uses the project URL + anon (public) key, which are safe to ship to the
//  browser; row-level security on the `profiles`/`favorites` tables is what
//  actually scopes data to the signed-in user. Set these in .env:
//    VITE_SUPABASE_URL=https://<project-ref>.supabase.co
//    VITE_SUPABASE_ANON_KEY=<anon public key>
// ============================================================
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // Accounts are optional — the app runs fine as a guest. We warn (instead of
  // throwing) and fall back to a placeholder URL so createClient doesn't crash
  // the whole app at import time. Session reads are local (no network), so guest
  // mode just works; only sign-in/sign-up actually need a real project.
  console.warn(
    "Supabase is not configured — running in guest mode. Set VITE_SUPABASE_URL " +
    "and VITE_SUPABASE_ANON_KEY in your .env to enable accounts + favorite sync."
  );
}

export const supabase = createClient(
  url || "https://placeholder.supabase.co",
  anonKey || "public-anon-key",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
