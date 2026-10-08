import { useSyncExternalStore } from "react";
import { z } from "zod";
import {
  emptyProfile,
  profileSchema,
  mergeRecords,
  recordKey,
} from "./account-model";
import type { Records, SyncRecord } from "./account-model";
import { localDay, dayNumber } from './streak';
import { engagementRecord } from './engagement';
const stateSchema = z.object({
  profile: profileSchema.default(emptyProfile),
  localSetup: z.record(z.string(), z.string()).default({}),
  streakDays: z.record(z.string().refine(d => Number.isFinite(dayNumber(d))), z.literal(true)).default({}),
  engagement: z.record(z.string(), engagementRecord).default({}),
  nudgeDismissed: z.boolean().default(false),
  quizCompleted: z.boolean().default(false),
  theme: z.enum(["system", "light", "dark"]),
  textScale: z.enum(["normal", "large", "larger"]),
  pinned: z.string().nullable(),
  last: z
    .object({ id: z.string(), section: z.string(), at: z.number() })
    .nullable(),
  viewed: z.record(z.string(), z.number()),
  reviewed: z.record(z.string(), z.string()),
  bookmarks: z.array(z.string()),
  recentSearches: z.array(z.string()).max(5).default([]),
  notes: z.record(z.string(), z.string()),
  cards: z.record(
    z.string(),
    z.object({ days: z.number(), due: z.number(), weak: z.boolean() }),
  ),
  sessions: z.record(
    z.string(),
    z.object({
      version: z.string(),
      step: z.number().int().nonnegative(),
      complete: z.boolean(),
    }),
  ),
  timer: z
    .object({
      procedureId: z.string(),
      label: z.string(),
      deadline: z.number(),
      startedAt: z.number(),
    })
    .nullable(),
});
export type AppState = z.infer<typeof stateSchema>;
export const defaults: AppState = {
  profile: emptyProfile(),
  localSetup: {},
  streakDays: {},
  engagement: {},
  nudgeDismissed: false,
  quizCompleted: false,
  theme: "system",
  textScale: "normal",
  pinned: null,
  last: null,
  viewed: {},
  reviewed: {},
  bookmarks: [],
  recentSearches: [],
  notes: {},
  cards: {},
  sessions: {},
  timer: null,
};
let problem = "";
let state: AppState = defaults;
let owner = "guest";
let records: Records = {};
let device = "device";
const storageKey = () => `bench-data:${owner}`;
function loadScope() {
  const raw = localStorage.getItem(storageKey());
  const saved = raw ? JSON.parse(raw) : null;
  const legacy = owner === "guest" ? localStorage.getItem("bench-v2") : null;
  state = stateSchema.parse(
    saved?.state || (legacy ? JSON.parse(legacy) : structuredClone(defaults)),
  );
  records = mergeRecords({}, Object.values(saved?.records || {}));
}
try {
  const cached = localStorage.getItem("bench-owner");
  if (cached && /^[a-f0-9-]{36}$/.test(cached)) owner = cached;
  device = localStorage.getItem("bench-device") || crypto.randomUUID();
  localStorage.setItem("bench-device", device);
  loadScope();
} catch {
  problem =
    "Local storage is unavailable. Changes and timers may not survive closing.";
}
const listeners = new Set<() => void>();
const changes = new Set<() => void>();
export const getOwner = () => owner;
export const getRecords = () => records;
export const subscribeChanges = (fn: () => void) => {
  changes.add(fn);
  return () => {
    changes.delete(fn);
  };
};
function flatten(
  s: AppState,
): Record<string, { kind: SyncRecord["kind"]; key: string; value: unknown }> {
  const output: ReturnType<typeof flatten> = {};
  const put = (kind: SyncRecord["kind"], key: string, value: unknown) => {
    output[`${kind}:${key}`] = { kind, key, value };
  };
  s.bookmarks.forEach((id) => put("bookmark", id, true));
  for (const [field, kind] of [
    ["cards", "card"],
    ["sessions", "session"],
    ["notes", "note"],
    ["localSetup", "setup"],
    ["viewed", "viewed"],
    ["reviewed", "reviewed"],
  ] as const)
    Object.entries(s[field]).forEach(([key, value]) => put(kind, key, value));
  put("setting", "pinned", s.pinned);
  put("setting", "last", s.last);
  Object.entries(s.engagement).forEach(([key,value])=>put('setting',`engagement:${key}`,value));
  Object.entries(s.streakDays).forEach(([day,value]) => put('setting', `streak-day:${day}`, value));
  put("profile", "profile", s.profile);
  return output;
}
function recordChanges(before: AppState, after: AppState) {
  const a = flatten(before),
    b = flatten(after);
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (JSON.stringify(a[key]) === JSON.stringify(b[key])) continue;
    const item = b[key] || a[key];
    records[key] = {
      ...item,
      value: b[key]?.value ?? null,
      deleted: !b[key],
      device,
      updated_ms: Math.max(Date.now(), (records[key]?.updated_ms || 0) + 1),
    };
  }
}
function persist() {
  localStorage.setItem(storageKey(), JSON.stringify({ state, records }));
}
function notify() {
  listeners.forEach((fn) => fn());
}
export function updateState(patch: Partial<AppState>) {
  const next = stateSchema.parse({ ...state, ...patch });
  recordChanges(state, next);
  state = next;
  try {
    persist();
  } catch {
    problem =
      "Device storage could not save this change. Keep this window open; progress may be lost.";
  }
  notify();
  changes.forEach((fn) => fn());
}
// Guest state is archived inside the account before clearing the guest namespace.
// Conflicting text is retained in the archive, not silently discarded by LWW.
export function enterAccount(id: string) {
  if (owner === id) return;
  const guest = owner === "guest" ? structuredClone(state) : null;
  persist();
  owner = id;
  loadScope();
  if (guest) {
    const archive: SyncRecord = {
      kind: "archive",
      key: `guest-${device}-${Date.now()}`,
      value: guest,
      deleted: false,
      updated_ms: Date.now(),
      device,
    };
    records[recordKey(archive)] = archive;
    const combined: AppState = {
      ...state,
      bookmarks: [...new Set([...state.bookmarks, ...guest.bookmarks])],
      notes: { ...guest.notes, ...state.notes },
      cards: { ...guest.cards, ...state.cards },
      sessions: { ...guest.sessions, ...state.sessions },
      localSetup: { ...guest.localSetup, ...state.localSetup },
      engagement: { ...guest.engagement, ...state.engagement },
      viewed: { ...guest.viewed, ...state.viewed },
      reviewed: { ...guest.reviewed, ...state.reviewed },
      pinned: state.pinned || guest.pinned,
      last: state.last || guest.last,
    };
    recordChanges(state, combined);
    state = combined;
  }
  persist();
  localStorage.setItem("bench-owner", id);
  if (guest) {
    localStorage.removeItem("bench-v2");
    localStorage.removeItem("bench-data:guest");
  }
  notify();
}
export function leaveAccount(clear = false) {
  const previous = owner;
  if (!clear) persist();
  else localStorage.removeItem(storageKey());
  localStorage.removeItem("bench-owner");
  owner = "guest";
  loadScope();
  notify();
  return previous;
}
export function applyRemote(incoming: SyncRecord[], accountId: string) {
  if (owner !== accountId) return;
  for (const r of incoming) {
    const old = records[recordKey(r)];
    if (
      old &&
      ["note", "setup"].includes(r.kind) &&
      !r.deleted &&
      !old.deleted &&
      JSON.stringify(old.value) !== JSON.stringify(r.value)
    ) {
      const losing =
        r.updated_ms > old.updated_ms ||
        (r.updated_ms === old.updated_ms && r.device > old.device)
          ? old
          : r;
      const archive: SyncRecord = {
        kind: "archive",
        key: `conflict-${losing.kind}-${losing.key.slice(0, 100)}-${losing.updated_ms}-${losing.device}`,
        value: losing,
        deleted: false,
        updated_ms: losing.updated_ms,
        device: losing.device,
      };
      records[recordKey(archive)] = archive;
    }
  }
  records = mergeRecords(records, incoming);
  const next = {
    ...state,
    bookmarks: [] as string[],
    cards: {},
    sessions: {},
    notes: {},
    localSetup: {},
    streakDays: {},
    engagement: {},
    viewed: {},
    reviewed: {},
  } as AppState;
  for (const r of Object.values(records)) {
    if (r.deleted) continue;
    if (r.kind === "profile") {
      const p = profileSchema.safeParse(r.value);
      if (p.success) next.profile = p.data;
    } else if (r.kind === "bookmark") next.bookmarks.push(r.key);
    else if(r.kind==='setting'&&r.key.startsWith('engagement:')) {
      const parsed=engagementRecord.safeParse(r.value);
      if(parsed.success)next.engagement[r.key.slice(11)]=parsed.data;
    }
    else if (r.kind === 'setting' && r.key.startsWith('streak-day:')) {
      const day=r.key.slice('streak-day:'.length);
      if(r.value === true && Number.isFinite(dayNumber(day))) next.streakDays[day]=true;
    }
    else if (r.kind === "setting" && (r.key === "pinned" || r.key === "last"))
      Object.assign(next, { [r.key]: r.value });
    else {
      const field = (
        {
          card: "cards",
          session: "sessions",
          note: "notes",
          setup: "localSetup",
          viewed: "viewed",
          reviewed: "reviewed",
        } as Record<string, string>
      )[r.kind];
      if (field)
        (next as unknown as Record<string, Record<string, unknown>>)[field][
          r.key
        ] = r.value;
    }
  }
  const parsed = stateSchema.safeParse(next);
  if (!parsed.success)
    throw new Error("Invalid synced data. Local work retained.");
  state = parsed.data;
  persist();
  notify();
}
// Seed old local snapshots into the record ledger once, preserving every field.
if (!Object.keys(records).length) {
  for (const [key, item] of Object.entries(flatten(state)))
    records[key] = { ...item, deleted: false, updated_ms: 1, device };
}
export const getState = () => state;
export function recordDailyVisit(accountId: string, date = new Date()) {
  if(owner === 'guest' || owner !== accountId) return;
  const day=localDay(date);
  if(!state.streakDays[day]) updateState({streakDays:{...state.streakDays,[day]:true}});
}
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === storageKey()) {
      try {
        loadScope();
        notify();
      } catch {
        problem =
          "Could not read another tab’s changes. Reload before editing.";
      }
    }
    if (e.key === "bench-owner") {
      window.location.reload();
    }
  });
export function rememberSearch(query: string) {
  const clean = query.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!clean) return;
  updateState({
    recentSearches: [
      clean,
      ...state.recentSearches.filter(
        (q) => q.toLowerCase() !== clean.toLowerCase(),
      ),
    ].slice(0, 5),
  });
}
export const storageProblem = () => problem;
export function useStore() {
  return useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, getState);
}
