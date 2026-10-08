import { googleAction, revokeLocalSession } from "./auth-actions";
import { useSyncExternalStore } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, callbackUrl } from "./supabase";
import {
  enterAccount,
  getOwner,
  getState,
  leaveAccount,
  updateState,
} from "./store";
import { authMessage } from "./account-model";
import { go } from "./router";
import { restoredSessionRoute } from './auth-route';
type Identity = { id: string; givenName: string; avatar: string };
type Account = {
  identity: Identity | null;
  needsSignIn: boolean;
  recovery: boolean;
  message: string;
  sync: string;
};
let cached: Identity | null = null;
try {
  const c = JSON.parse(localStorage.getItem("bench-identity") || "null");
  if (c?.id === getOwner()) cached = c;
} catch {
  /* guest */
}
let account: Account = {
  identity: cached,
  needsSignIn: false,
  recovery: false,
  message: "",
  sync: cached ? "Saved on this device" : "Guest · local only",
};
const listeners = new Set<() => void>();
export const getAccount = () => account;
export function setAccount(patch: Partial<Account>) {
  account = { ...account, ...patch };
  listeners.forEach((fn) => fn());
}
export function useAccount() {
  return useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, getAccount);
}
export function safeAvatar(url: unknown) {
  return typeof url === "string" &&
    /^https:\/\/[^/]+\.googleusercontent\.com\//.test(url)
    ? url
    : "";
}
async function accept(user: User) {
  if (getOwner() === "guest") {
    const { copyGuestPhotos } = await import("./photos");
    await copyGuestPhotos(user.id);
  }
  enterAccount(user.id);
  const identity = {
    id: user.id,
    givenName: String(
      user.user_metadata.given_name ||
        user.user_metadata.full_name?.split(" ")[0] ||
        "",
    ),
    avatar: safeAvatar(
      user.user_metadata.avatar_url || user.user_metadata.picture,
    ),
  };
  localStorage.setItem("bench-identity", JSON.stringify(identity));
  setAccount({ identity, needsSignIn: false, message: "" });
}
let started = false;
export function startAuth() {
  if (started || !supabase) return;
  started = true;
  const params = new URLSearchParams(location.search);
  let intent = params.get("auth");
  if (params.has("error")) {
    setAccount({ message: authMessage({ code: params.get("error") }) });
    go("/auth");
  }
  const process = async (event: string, session: Session | null) => {
    try {
      if (session?.user) {
        await accept(session.user);
        const destination = restoredSessionRoute(location.hash, event, intent, account.recovery, getState().profile.completed);
        if (destination === '/auth/reset') {
          setAccount({ recovery: true });
        }
        if (destination) go(destination);
      } else if (account.identity)
        setAccount({
          needsSignIn: true,
          sync: "Sign in again to sync · local work retained",
        });
      if (intent && session) {
        history.replaceState(null, "", `${location.pathname}${location.hash}`);
        intent = null;
      }
    } catch {
      setAccount({
        message:
          "Your device could not save the account. Export your local work before trying again.",
      });
    }
  };
  let queue = Promise.resolve();
  const schedule = (event: string, session: Session | null) => {
    queue = queue.then(() => process(event, session));
  };
  supabase.auth.onAuthStateChange((event, session) => {
    setTimeout(() => schedule(event, session), 0);
  });
  void supabase.auth.getSession().then(({ data, error }) => {
    if (error)
      setAccount({ needsSignIn: !!cached, message: authMessage(error) });
    else schedule("INITIAL_SESSION", data.session);
  });
}
export async function signOut(shared = false) {
  if (shared && !navigator.onLine)
    throw new Error(
      "Reconnect to revoke this device’s session before shared-device sign-out.",
    );
  if (supabase) {
    await revokeLocalSession(supabase);
  }
  const id = getOwner();
  if (shared) {
    const { clearAccountPhotos } = await import("./photos");
    await clearAccountPhotos(id);
    const { clearAssessmentCache } = await import('./competency-sync');
    clearAssessmentCache(id);
  }
  leaveAccount(shared);
  localStorage.removeItem("bench-identity");
  setAccount({
    identity: null,
    needsSignIn: false,
    recovery: false,
    sync: "Guest · local only",
    message: "",
  });
  go("/me");
}
export async function googleSignIn(link = false) {
  if (!supabase) throw new Error("Account service is not configured.");
  if (!navigator.onLine) throw new Error("Offline");
  await googleAction(supabase, callbackUrl("google"), link);
}
