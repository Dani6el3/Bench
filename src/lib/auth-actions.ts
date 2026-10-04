import type { SupabaseClient } from "@supabase/supabase-js";
export const resetReply =
  "If an account can receive a reset email, a link will arrive shortly. Check your inbox and spam folder.";
type Client = Pick<SupabaseClient, "auth" | "rpc">;
export async function emailAction(
  client: Client,
  mode: "signin" | "signup" | "forgot" | "reset",
  email: string,
  password: string,
  redirectTo: string,
) {
  if (mode === "forgot") {
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (
      error &&
      (error.status === 429 || error.name === "AuthRetryableFetchError")
    )
      throw error;
    return { message: resetReply, verification: false };
  }
  if (mode === "reset") {
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
    return {
      message: "Password updated. You can return to your manuals.",
      verification: false,
    };
  }
  if (mode === "signup") {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) throw error;
    return {
      message: data.session
        ? ""
        : "Check your email for a verification link. If you already have an account, sign in or reset your password.",
      verification: !data.session,
    };
  }
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return { message: "", verification: false };
}
export async function resendEmail(
  client: Client,
  email: string,
  redirectTo: string,
) {
  const { error } = await client.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}
export async function googleAction(
  client: Client,
  redirectTo: string,
  link = false,
) {
  const options = { provider: "google" as const, options: { redirectTo } };
  const { error } = link
    ? await client.auth.linkIdentity(options)
    : await client.auth.signInWithOAuth(options);
  if (error) throw error;
}
export async function revokeLocalSession(client: Client) {
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) throw error;
}
export async function deleteRemoteAccount(client: Client, id: string) {
  const { data, error } = await client.auth.getUser();
  if (error || data.user?.id !== id)
    throw new Error("Reauthentication required");
  const { error: deletion } = await client.rpc("delete_own_bench_account", {
    expected_user: id,
  });
  if (deletion) throw deletion;
}
