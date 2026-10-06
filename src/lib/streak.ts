export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
// Compare calendar dates in UTC, independent of 23/25-hour daylight-saving days.
export function dayNumber(day: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
  const time = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === day ? time / 86400000 : NaN;
}
export function streakStats(days: Record<string, boolean>, today = localDay()) {
  const now = dayNumber(today);
  const visited = [...new Set(Object.keys(days).filter(d => days[d]).map(dayNumber))]
    .filter(n => Number.isFinite(n) && n <= now).sort((a,b)=>a-b);
  let longest=0, run=0, previous=-Infinity;
  for (const day of visited) { run=day===previous+1?run+1:1; longest=Math.max(longest,run); previous=day; }
  return { current: previous>=now-1?run:0, longest, today: visited.includes(now), total:visited.length };
}
