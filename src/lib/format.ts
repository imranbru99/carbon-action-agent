import { ACTIVITY_META, activityLabel, isActivity } from "@/lib/activities";

export function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function formatDayTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatGrams(grams: number) {
  return `${Math.round(grams).toLocaleString("en-GB")} g`;
}

export function formatQuantity(activity: string, quantity: number) {
  if (!isActivity(activity)) return String(quantity);
  const meta = ACTIVITY_META[activity];
  if (activity === "flight" || activity === "meat_meal") {
    const count = Math.round(quantity);
    return `${count.toLocaleString("en-GB")} ${count === 1 ? meta.unit : meta.unitPlural}`;
  }
  const text = quantity.toLocaleString("en-GB", { minimumFractionDigits: 0, maximumFractionDigits: 1 });
  return `${text} ${meta.unit}`;
}

export function entryTitle(activity: string, quantity: number, day: Date) {
  return `${activityLabel(activity)} · ${formatQuantity(activity, quantity)} · ${formatDay(day)}`;
}

export function one(value: string | string[] | undefined | null) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function jobStatusLabel(status: string) {
  if (status === "pending") return "Queued";
  if (status === "processing") return "Running";
  if (status === "completed") return "Done";
  if (status === "failed") return "Failed";
  return status;
}
