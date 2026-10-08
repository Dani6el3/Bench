import { syncAssessments } from './competency-sync';
import { supabase } from "./supabase";
import { syncPhotos } from './photo-sync';
import { getAccount, setAccount } from "./auth";
import {
  getOwner,
  getRecords,
  getState,
  applyRemote,
  subscribeChanges,
} from "./store";
import { go } from "./router";
import { recordSchema, recordKey } from "./account-model";
import type { SyncRecord } from "./account-model";
let running = false,
  started = false,
  pending: ReturnType<typeof setTimeout> | undefined;
export async function syncNow() {
  const id = getAccount().identity?.id;
  if (
    !supabase ||
    !id ||
    getOwner() !== id ||
    running ||
    !navigator.onLine ||
    getAccount().needsSignIn
  )
    return;
  running = true;
  setAccount({ sync: "Syncing in the background…" });
  try {
    const { data: session, error: sessionError } =
      await supabase.auth.getSession();
    if (sessionError || session.session?.user.id !== id) {
      setAccount({
        needsSignIn: true,
        sync: "Sign in again to sync · local work retained",
      });
      return;
    }
    const remote: SyncRecord[] = [];
    const { data: profile, error: pe } = await supabase
      .from("bench_profiles")
      .select("value,updated_ms,device")
      .eq("user_id", id)
      .maybeSingle();
    if (pe) throw pe;
    if (profile)
      remote.push(
        recordSchema.parse({
          ...profile,
          kind: "profile",
          key: "profile",
          deleted: false,
        }),
      );
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase
        .from("bench_records")
        .select("kind,key,value,deleted,updated_ms,device")
        .eq("user_id", id)
        .order("kind")
        .order("key")
        .range(offset, offset + 499);
      if (error) throw error;
      for (const row of data || []) remote.push(recordSchema.parse(row));
      if (!data || data.length < 500) break;
    }
    if (getOwner() !== id || getAccount().identity?.id !== id) return;
    const newlyRestoredProfile =
      !getState().profile.completed && profile?.value?.completed;
    applyRemote(remote, id);
    if (newlyRestoredProfile && location.hash === "#/profile") go("/");
    const server = new Map(remote.map((r) => [recordKey(r), r]));
    const writes = Object.values(getRecords()).filter((r) => {
      const other = server.get(recordKey(r));
      return (
        !other ||
        r.updated_ms > other.updated_ms ||
        (r.updated_ms === other.updated_ms && r.device > other.device)
      );
    });
    for (let i = 0; i < writes.length; i += 100) {
      if (getOwner() !== id || getAccount().identity?.id !== id) return;
      const { data: current } = await supabase.auth.getSession();
      if (current.session?.user.id !== id) return;
      const { error } = await supabase.rpc("sync_bench_records", {
        items: writes.slice(i, i + 100),
        expected_user: id,
      });
      if (error) throw error;
    }
    let photosPending=false, reviewsPending=false;
    try { await syncAssessments(id); } catch { reviewsPending=true; }
    try { await syncPhotos(id); } catch { photosPending=true; }
    if (getOwner() === id)
      setAccount({
        sync: reviewsPending ? 'Learning synced � supervisor reviews pending; check database setup or reconnect' : photosPending ? 'Learning synced · photos pending; check storage setup or reconnect' : `Synced ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · saved offline`,
      });
  } catch (error) {
    if (getOwner() === id) {
      const code = (error as { code?: string }).code;
      setAccount({
        sync:
          code === "PGRST301"
            ? "Sign in again to sync · local work retained"
            : "Sync paused · local changes retained; reconnect or check account setup",
        ...(code === "PGRST301" ? { needsSignIn: true } : {}),
      });
    }
  } finally {
    running = false;
  }
}
export function startSync() {
  if (started) return;
  started = true;
  subscribeChanges(() => {
    clearTimeout(pending);
    pending = setTimeout(() => void syncNow(), 1500);
  });
  window.addEventListener("online", () => void syncNow());
  window.addEventListener("focus", () => void syncNow());
  setInterval(() => void syncNow(), 30000);
  void syncNow();
}
