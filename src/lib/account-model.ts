import { z } from "zod";
export const roles = [
  "MLS student",
  "SIWES intern",
  "Medical laboratory scientist",
  "Lecturer",
  "Other",
] as const;
export const profileSchema = z.object({
  firstName: z.string().max(60).default(""),
  lastName: z.string().max(80).default(""),
  role: z.enum(roles).default("MLS student"),
  institution: z.string().max(160).default(""),
  level: z.string().max(30).default(""),
  department: z.string().default(""),
  bench: z.string().default(""),
  avatar: z.string().default(""),
  completed: z.boolean().default(false),
});
export type Profile = z.infer<typeof profileSchema>;
export const emptyProfile = (): Profile => profileSchema.parse({});
export const recordSchema = z.object({
  kind: z.enum([
    "profile",
    "bookmark",
    "card",
    "session",
    "note",
    "setup",
    "viewed",
    "reviewed",
    "setting",
    "archive",
  ]),
  key: z.string().max(240),
  value: z.unknown(),
  deleted: z.boolean(),
  updated_ms: z.number().int().nonnegative(),
  device: z.string().max(100),
});
export type SyncRecord = z.infer<typeof recordSchema>;
export type Records = Record<string, SyncRecord>;
export const recordKey = (r: Pick<SyncRecord, "kind" | "key">) =>
  `${r.kind}:${r.key}`;
export function mergeRecords(a: Records, incoming: SyncRecord[]): Records {
  const result = { ...a };
  for (const raw of incoming) {
    const parsed = recordSchema.safeParse(raw);
    if (!parsed.success) continue;
    const r = parsed.data,
      key = recordKey(r),
      old = result[key];
    if (
      !old ||
      r.updated_ms > old.updated_ms ||
      (r.updated_ms === old.updated_ms && r.device > old.device)
    )
      result[key] = r;
  }
  return result;
}
export function greeting(
  firstName: string | undefined,
  signedIn: boolean,
  hour = new Date().getHours(),
) {
  if (!signedIn) return "Welcome to bench.";
  const name = firstName?.trim();
  return `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}${name ? `, ${name}` : ""}`;
}
export function authMessage(error: unknown): string {
  const e = error as { code?: string; status?: number; message?: string };
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    return "You’re offline. Your manuals and saved work are still available. Reconnect to sign in or sync.";
  if (e?.status === 429 || /rate|too many/i.test(e?.code || ""))
    return "Too many attempts. Please wait a few minutes before trying again.";
  if (/weak_password/.test(e?.code || ""))
    return "Choose a stronger password with at least 8 characters. Follow any additional password requirements shown by your provider.";
  if (/email_not_confirmed/.test(e?.code || ""))
    return "Verify your email first. You can resend the verification message below.";
  if (/user_already_exists|email_exists/.test(e?.code || ""))
    return "This email cannot be registered again. Try signing in, Google, or password reset.";
  if (/invalid_credentials/.test(e?.code || ""))
    return "Email or password not accepted. If you used Google, continue with Google; after signing in you can link accounts in Profile.";
  if (
    /identity_already_exists|identity_not_found|email_conflict/.test(
      e?.code || "",
    )
  )
    return "Sign in with your original provider first, then use Link Google in Profile. Accounts are never merged on email alone by this app.";
  if (/access_denied/.test(e?.code || ""))
    return "Google sign-in was cancelled. Continue as a guest or try again.";
  if (/expired|refresh_token|session_not_found/.test(e?.code || ""))
    return "Sign in again to resume syncing. Your saved work remains available offline.";
  return "The account service could not complete this request. Check your connection and try again. Your local work is safe.";
}
