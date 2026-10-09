/** Existing viewed timestamps are local-first and already participate in account sync. */
export function recentManuals<T extends { id: string }>(manuals: T[], viewed: Record<string, number>, last: { id: string; at: number } | null): T[] {
  const when = (id: string) => Math.max(viewed[id] || 0, last?.id === id ? last.at : 0);
  return manuals.filter(p => Number.isFinite(when(p.id)) && when(p.id) > 0)
    .sort((a, b) => when(b.id) - when(a.id) || a.id.localeCompare(b.id)).slice(0, 5);
}
