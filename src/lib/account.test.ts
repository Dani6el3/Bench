import { test } from "node:test";
import assert from "node:assert/strict";
import {
  greeting,
  mergeRecords,
  authMessage,
  profileSchema,
} from "./account-model";
import type { SyncRecord } from "./account-model";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  emailAction,
  resendEmail,
  googleAction,
  revokeLocalSession,
  deleteRemoteAccount,
  resetReply,
} from "./auth-actions";
const record = (patch: Partial<SyncRecord> = {}): SyncRecord => ({
  kind: "note",
  key: "crossmatch",
  value: "Original",
  deleted: false,
  updated_ms: 100,
  device: "a",
  ...patch,
});
test("greeting respects local time, guests and missing names", () => {
  assert.equal(greeting("Ada", true, 9), "Good morning, Ada");
  assert.equal(greeting("Ada", true, 14), "Good afternoon, Ada");
  assert.equal(greeting("Ada", true, 20), "Good evening, Ada");
  assert.equal(greeting(undefined, true, 20), "Good evening");
  assert.equal(greeting("", false), "Welcome to bench.");
});
test("LWW merges records independently and tombstones prevent resurrected bookmarks", () => {
  const a = record(),
    b = record({ key: "urine-mcs", value: "Different note", updated_ms: 50 });
  const merged = mergeRecords({ "note:crossmatch": a }, [
    b,
    record({ updated_ms: 99, value: "stale" }),
  ]);
  assert.equal(merged["note:crossmatch"].value, "Original");
  assert.equal(merged["note:urine-mcs"].value, "Different note");
  const deleted = record({ kind: "bookmark", deleted: true, updated_ms: 200 });
  assert.equal(
    mergeRecords({ "bookmark:crossmatch": deleted }, [
      record({ kind: "bookmark", updated_ms: 150 }),
    ])["bookmark:crossmatch"].deleted,
    true,
  );
  assert.equal(
    mergeRecords({ "note:crossmatch": a }, [
      record({ device: "z", value: "tie winner" }),
    ])["note:crossmatch"].value,
    "tie winner",
  );
});
test("profile and auth feedback handle invalid input without revealing reset accounts", () => {
  assert.equal(
    profileSchema.safeParse({ role: "Administrator" }).success,
    false,
  );
  assert.match(authMessage({ code: "invalid_credentials" }), /Google/);
  assert.match(authMessage({ code: "email_not_confirmed" }), /Verify/);
  assert.match(authMessage({ status: 429 }), /wait/);
  assert.match(authMessage({ code: "weak_password" }), /stronger/);
  assert.match(authMessage({ code: "access_denied" }), /cancelled/);
  assert.match(authMessage({ code: "session_not_found" }), /saved work/);
});
test("guest merge, offline cold start, account switching and shared sign-out preserve isolation", async () => {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (k: string) => memory.get(k) || null,
      setItem: (k: string, v: string) => memory.set(k, v),
      removeItem: (k: string) => memory.delete(k),
    },
    configurable: true,
  });
  const s = await import("./store");
  s.updateState({
    notes: { crossmatch: "Guest note" },
    engagement: {"learning:2026-10-06:review":{type:"learning",day:"2026-10-06",activity:"review"}},
    bookmarks: ["crossmatch"],
    localSetup: { centrifuge: "Confirm RCF" },
  });
  const id = "00000000-0000-0000-0000-000000000001";
  s.enterAccount(id);
  assert.equal(s.getState().notes.crossmatch, "Guest note");
  assert.equal(s.getOwner(), id);
  assert.equal(s.getState().engagement["learning:2026-10-06:review"]?.type,"learning");
  assert.ok(Object.values(s.getRecords()).some((r) => r.kind === "archive"));
  s.updateState({
    profile: { ...s.getState().profile, firstName: "Ada", completed: true },
  });
  s.recordDailyVisit(id, new Date(2026,9,6));
  s.recordDailyVisit(id, new Date(2026,9,6));
  assert.deepEqual(s.getState().streakDays, {'2026-10-06':true});
  s.applyRemote([{kind:'setting',key:'streak-day:2026-10-05',value:true,deleted:false,updated_ms:5,device:'other'}],id);
  assert.deepEqual(s.getState().streakDays, {'2026-10-06':true,'2026-10-05':true});
  s.recordDailyVisit('another-account', new Date(2026,9,7));
  assert.equal(s.getState().streakDays['2026-10-07'],undefined);
  const cached = JSON.parse(memory.get(`bench-data:${id}`)!);
  assert.equal(cached.state.profile.firstName, "Ada");
  assert.equal(memory.get("bench-owner"), id);
  const coldPath = "./store.ts?cold-start-test";
  const cold = await import(coldPath);
  assert.equal(cold.getOwner(), id);
  assert.equal(cold.getState().profile.firstName, "Ada");
  assert.equal(cold.getState().notes.crossmatch, "Guest note");
  assert.equal(cold.getState().engagement["learning:2026-10-06:review"]?.type,"learning");
  assert.equal(cold.getState().streakDays["2026-10-06"],true);
  s.applyRemote([record({ updated_ms: 1, value: "Older remote note" })], id);
  assert.equal(s.getState().notes.crossmatch, "Guest note");
  s.leaveAccount();
  assert.deepEqual(s.getState().notes, {});
  assert.deepEqual(s.getState().engagement, {});
  s.recordDailyVisit(id, new Date(2026,9,7));
  assert.deepEqual(s.getState().streakDays, {});
  assert.equal(s.getState().profile.firstName, "");
  s.enterAccount(id);
  assert.equal(s.getState().profile.firstName, "Ada");
  assert.equal(s.getState().notes.crossmatch, "Guest note");
  s.leaveAccount(true);
  assert.equal(memory.has(`bench-data:${id}`), false);
  assert.equal(s.getOwner(), "guest");
});
function fakeClient(error: unknown = null, userId = "user-a") {
  const calls: { method: string; args: unknown }[] = [];
  const call = (method: string) => (args: unknown) => {
    calls.push({ method, args });
    return Promise.resolve({
      data: { session: null, user: { id: userId } },
      error,
    });
  };
  const client = {
    auth: {
      signUp: call("signup"),
      signInWithPassword: call("signin"),
      resetPasswordForEmail: call("resetEmail"),
      updateUser: call("password"),
      resend: call("verify"),
      signInWithOAuth: call("google"),
      linkIdentity: call("link"),
      signOut: call("signout"),
      getUser: call("user"),
    },
    rpc: async (name: string, args: unknown) => {
      calls.push({ method: name, args });
      return { error };
    },
  } as unknown as SupabaseClient;
  return { client, calls };
}
test("email signup requires verification; resend uses the hosted verification flow", async () => {
  const { client, calls } = fakeClient();
  const result = await emailAction(
    client,
    "signup",
    "learner@example.test",
    "fixture-pass",
    "https://bench.test/?auth=verify",
  );
  assert.equal(result.verification, true);
  assert.match(result.message, /verification/);
  await resendEmail(
    client,
    "learner@example.test",
    "https://bench.test/?auth=verify",
  );
  assert.equal(calls[0].method, "signup");
  assert.equal(calls[1].method, "verify");
  assert.deepEqual(calls[1].args, {
    type: "signup",
    email: "learner@example.test",
    options: { emailRedirectTo: "https://bench.test/?auth=verify" },
  });
});
test("signin, password errors and reset use provider session APIs", async () => {
  const { client, calls } = fakeClient();
  await emailAction(
    client,
    "signin",
    "learner@example.test",
    "fixture-pass",
    "",
  );
  await emailAction(client, "reset", "", "fixture-new-pass", "");
  assert.deepEqual(
    calls.map((c) => c.method),
    ["signin", "password"],
  );
  await assert.rejects(
    emailAction(
      fakeClient({ code: "invalid_credentials" }).client,
      "signin",
      "x@y.test",
      "wrong",
      "",
    ),
  );
  assert.equal(
    (
      await emailAction(
        client,
        "forgot",
        "missing@example.test",
        "",
        "https://bench.test/?auth=recovery",
      )
    ).message,
    resetReply,
  );
  assert.equal(
    (
      await emailAction(
        fakeClient({ code: "user_not_found" }).client,
        "forgot",
        "missing@example.test",
        "",
        "",
      )
    ).message,
    resetReply,
  );
  await assert.rejects(
    emailAction(
      fakeClient({ status: 429 }).client,
      "forgot",
      "x@y.test",
      "",
      "",
    ),
  );
});
test("Google redirect, linking and cancellation remain provider-owned", async () => {
  const { client, calls } = fakeClient();
  await googleAction(client, "https://bench.test/?auth=google");
  await googleAction(client, "https://bench.test/?auth=google", true);
  assert.deepEqual(
    calls.map((c) => c.method),
    ["google", "link"],
  );
  assert.deepEqual(calls[0].args, {
    provider: "google",
    options: { redirectTo: "https://bench.test/?auth=google" },
  });
  await assert.rejects(
    googleAction(fakeClient({ code: "access_denied" }).client, ""),
  );
});
test("signout revokes local provider session; deletion verifies identity and expected user", async () => {
  const { client, calls } = fakeClient();
  await revokeLocalSession(client);
  assert.deepEqual(calls[0], { method: "signout", args: { scope: "local" } });
  await deleteRemoteAccount(client, "user-a");
  assert.deepEqual(calls.at(-1), {
    method: "delete_own_bench_account",
    args: { expected_user: "user-a" },
  });
  const wrong = fakeClient(null, "user-b");
  await assert.rejects(deleteRemoteAccount(wrong.client, "user-a"));
  assert.equal(wrong.calls.length, 1);
});
import { restoredSessionRoute } from './auth-route';
import { localDay, streakStats } from './streak';
test('daily streaks count calendar days, gaps and leap years without future credit', () => {
  assert.equal(localDay(new Date(2026,9,6,23,59)), '2026-10-06');
  assert.deepEqual(streakStats({}, '2026-10-06'), {current:0,longest:0,today:false,total:0});
  const days={'2026-10-03':true,'2026-10-04':true,'2026-10-05':true};
  assert.equal(streakStats(days,'2026-10-06').current,3);
  assert.equal(streakStats(days,'2026-10-07').current,0);
  assert.equal(streakStats({...days,'2026-10-07':true},'2026-10-07').current,1);
  assert.equal(streakStats({...days,'2026-10-07':true},'2026-10-07').longest,3);
  assert.equal(streakStats({'2024-02-28':true,'2024-02-29':true,'2024-03-01':true},'2024-03-01').current,3);
  assert.equal(streakStats({'2026-12-31':true,'2027-01-01':true},'2027-01-01').current,2);
  assert.equal(streakStats({'2026-02-30':true,'2027-01-01':true},'2026-10-06').total,0);
});
test('restored sessions leave auth without interrupting recovery or manuals', () => {
  assert.equal(restoredSessionRoute('#/auth', 'INITIAL_SESSION', null, false, true), '/');
  assert.equal(restoredSessionRoute('#/auth', 'INITIAL_SESSION', null, false, false), '/profile');
  assert.equal(restoredSessionRoute('#/auth', 'SIGNED_IN', null, false, true), '/');
  assert.equal(restoredSessionRoute('#/p/crossmatch', 'INITIAL_SESSION', null, false, true), null);
  assert.equal(restoredSessionRoute('#/auth', 'PASSWORD_RECOVERY', null, false, true), '/auth/reset');
  assert.equal(restoredSessionRoute('#/auth/reset', 'INITIAL_SESSION', null, true, true), null);
  assert.equal(restoredSessionRoute('#/auth', 'INITIAL_SESSION', 'recovery', false, true), '/auth/reset');
  assert.equal(restoredSessionRoute('#/auth', 'TOKEN_REFRESHED', null, false, true), null);
});
