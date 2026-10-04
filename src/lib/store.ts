import { useSyncExternalStore } from "react";
import { z } from "zod";
const stateSchema = z.object({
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
try {
  const raw = localStorage.getItem("bench-v2");
  if (raw) {
    const result = stateSchema.safeParse(JSON.parse(raw));
    if (result.success) state = result.data;
    else
      problem =
        "Stored settings could not be read. This session uses defaults.";
  }
} catch {
  problem =
    "Local storage is unavailable. Changes and timers may not survive closing.";
}
const listeners = new Set<() => void>();
export function updateState(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem("bench-v2", JSON.stringify(state));
  } catch {
    problem =
      "Device storage could not save this change. Keep this window open; progress may be lost.";
  }
  listeners.forEach((fn) => fn());
}
export const getState = () => state;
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
