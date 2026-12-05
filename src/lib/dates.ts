export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number) {
  const next = startOfDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime()) || isoDate(date) !== value.trim()) return null;
  return date;
}

export function weekBounds(now = new Date()) {
  const day = startOfDay(now);
  const weekday = day.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const from = addDays(day, mondayOffset);
  const to = addDays(from, 6);
  return { from, to };
}

export function inclusiveDays(from: Date, to: Date) {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

export function daysBetween(from: Date, to: Date) {
  const days: Date[] = [];
  for (let cursor = startOfDay(from); cursor.getTime() <= startOfDay(to).getTime(); cursor = addDays(cursor, 1)) {
    days.push(cursor);
    if (days.length > 31) break;
  }
  return days;
}
