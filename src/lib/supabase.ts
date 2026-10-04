import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL || "";
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
// Only public publishable/anon keys belong in the Vite client.
export const authConfigured = Boolean(
  /^https:\/\//.test(url) && key.startsWith("sb_publishable_"),
);
export const supabase = authConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    })
  : null;
export function callbackUrl(flow = "signin") {
  return `${location.origin}${location.pathname}?auth=${flow}`;
}
