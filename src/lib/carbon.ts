import { ACTIVITIES, ACTIVITY_ORDER, type Activity, isActivity } from "@/lib/activities";

export type ActivityTotal = {
  activity: Activity;
  grams: number;
  quantity: number;
};

export type WeekCut = {
  activity: Activity;
  grams: number;
  totalGrams: number;
  suggestion: string;
  tied: boolean;
};

export function gramsFor(quantity: number, gramsPerUnit: number) {
  if (!Number.isFinite(quantity) || !Number.isFinite(gramsPerUnit)) return 0;
  if (quantity <= 0 || gramsPerUnit < 0) return 0;
  return Math.round(quantity * gramsPerUnit);
}

export function totalsByActivity(
  entries: { activity: string; quantity: number }[],
  factors: { activity: string; gramsPerUnit: number }[],
): ActivityTotal[] {
  const map = new Map(factors.map((factor) => [factor.activity, factor.gramsPerUnit]));
  return ACTIVITIES.map((activity) => {
    const rows = entries.filter((entry) => entry.activity === activity);
    const quantity = rows.reduce((sum, row) => sum + (Number.isFinite(row.quantity) ? row.quantity : 0), 0);
    const grams = rows.reduce((sum, row) => sum + gramsFor(row.quantity, map.get(activity) ?? 0), 0);
    return { activity, quantity, grams };
  });
}

export function totalGrams(totals: ActivityTotal[]) {
  return totals.reduce((sum, row) => sum + row.grams, 0);
}

export function largestCategory(totals: ActivityTotal[]) {
  const positive = totals.filter((row) => row.grams > 0);
  if (positive.length === 0) return null;
  return positive.reduce((best, row) => {
    if (row.grams > best.grams) return row;
    if (row.grams < best.grams) return best;
    return ACTIVITY_ORDER.indexOf(row.activity) < ACTIVITY_ORDER.indexOf(best.activity) ? row : best;
  });
}

export function suggestionFor(activity: Activity) {
  if (activity === "flight") return "One fewer flight.";
  if (activity === "car_km") return "A transit day.";
  if (activity === "meat_meal") return "One plant meal in place of meat.";
  return "One quieter evening on the meter.";
}

export function weekCut(totals: ActivityTotal[]): WeekCut | null {
  const largest = largestCategory(totals);
  if (!largest) return null;
  const peers = totals.filter((row) => row.grams === largest.grams && row.grams > 0);
  return {
    activity: largest.activity,
    grams: largest.grams,
    totalGrams: totalGrams(totals),
    suggestion: suggestionFor(largest.activity),
    tied: peers.length > 1,
  };
}

export function factorList() {
  return ACTIVITIES.map((activity) => activity);
}

export function assertActivity(value: string): Activity {
  if (!isActivity(value)) throw new Error("Unknown activity.");
  return value;
}
