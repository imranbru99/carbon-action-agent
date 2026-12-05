import { isActivity, type Activity } from "@/lib/activities";
import { inclusiveDays, parseDay, startOfDay } from "@/lib/dates";

export type EntryInput = {
  activity: Activity;
  quantity: number;
  occurredOn: Date;
  note: string;
};

export function parseEntry(formData: FormData): { ok: true; data: EntryInput } | { ok: false; error: string } {
  const activity = String(formData.get("activity") || "");
  if (!isActivity(activity)) {
    return { ok: false, error: "Choose car kilometres, a flight, a meat meal, or kilowatt-hours." };
  }

  const quantity = Number(formData.get("quantity"));
  const occurredOn = parseDay(String(formData.get("occurredOn") || ""));
  const note = String(formData.get("note") || "").trim().slice(0, 400);

  if (!occurredOn) return { ok: false, error: "Enter the calendar date." };
  if (occurredOn.getTime() > startOfDay(new Date()).getTime()) {
    return { ok: false, error: "The date cannot be in the future." };
  }
  if (!Number.isFinite(quantity)) return { ok: false, error: "Enter a quantity." };

  if (activity === "car_km") {
    if (!oneDecimal(quantity) || quantity <= 0 || quantity > 1500) {
      return { ok: false, error: "Car kilometres are a number above 0 and up to 1,500, with at most one decimal." };
    }
    return { ok: true, data: { activity, quantity: round1(quantity), occurredOn, note } };
  }

  if (activity === "kwh") {
    if (!oneDecimal(quantity) || quantity <= 0 || quantity > 400) {
      return { ok: false, error: "Kilowatt-hours are a number above 0 and up to 400, with at most one decimal." };
    }
    return { ok: true, data: { activity, quantity: round1(quantity), occurredOn, note } };
  }

  const whole = Math.round(quantity);
  if (Math.abs(quantity - whole) > 0.001) {
    return { ok: false, error: activity === "flight" ? "Flights are a whole number." : "Meals are a whole number." };
  }
  if (activity === "flight" && (whole < 1 || whole > 4)) {
    return { ok: false, error: "Log 1 to 4 flights on a single row." };
  }
  if (activity === "meat_meal" && (whole < 1 || whole > 6)) {
    return { ok: false, error: "Log 1 to 6 meat meals on a single row." };
  }
  return { ok: true, data: { activity, quantity: whole, occurredOn, note } };
}

export function parseWindow(fromRaw: string, toRaw: string) {
  const from = parseDay(fromRaw);
  const to = parseDay(toRaw);
  if (!from || !to) return { ok: false as const, error: "Use calendar dates in YYYY-MM-DD." };
  if (from.getTime() > to.getTime()) return { ok: false as const, error: "The start date is after the end date." };
  const span = inclusiveDays(from, to);
  if (span > 31) return { ok: false as const, error: "A queued window can cover at most 31 days." };
  return { ok: true as const, from, to };
}

export function parseGramsPerUnit(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  if (!/^\d+$/.test(text)) return null;
  const grams = Number(text);
  if (!Number.isInteger(grams) || grams < 0 || grams > 2_000_000) return null;
  return grams;
}

function oneDecimal(value: number) {
  return Math.abs(value * 10 - Math.round(value * 10)) < 1e-6;
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | string | null | undefined) {
  const text = typeof value === "string" ? value : "";
  if (!text.startsWith("/") || text.startsWith("//") || text.includes("\\") || text.includes("://")) return "/ledger";
  return text;
}
