export const ACTIVITIES = ["car_km", "flight", "meat_meal", "kwh"] as const;

export type Activity = (typeof ACTIVITIES)[number];

export const ACTIVITY_ORDER: Activity[] = ["flight", "car_km", "meat_meal", "kwh"];

export const DEFAULT_FACTORS: Record<Activity, number> = {
  car_km: 170,
  flight: 186000,
  meat_meal: 7700,
  kwh: 207,
};

export const ACTIVITY_META: Record<
  Activity,
  { label: string; short: string; unit: string; unitPlural: string; noun: string; shelf: string }
> = {
  car_km: {
    label: "Car",
    short: "Car",
    unit: "km",
    unitPlural: "km",
    noun: "car kilometres",
    shelf: "/car",
  },
  flight: {
    label: "Flights",
    short: "Flights",
    unit: "flight",
    unitPlural: "flights",
    noun: "flights",
    shelf: "/flights",
  },
  meat_meal: {
    label: "Meat meals",
    short: "Meals",
    unit: "meal",
    unitPlural: "meals",
    noun: "meat meals",
    shelf: "/meals",
  },
  kwh: {
    label: "Power",
    short: "Power",
    unit: "kWh",
    unitPlural: "kWh",
    noun: "kilowatt-hours",
    shelf: "/power",
  },
};

export function isActivity(value: string): value is Activity {
  return (ACTIVITIES as readonly string[]).includes(value);
}

export function activityLabel(activity: string) {
  return isActivity(activity) ? ACTIVITY_META[activity].label : activity;
}

export function activityNoun(activity: string) {
  return isActivity(activity) ? ACTIVITY_META[activity].noun : activity;
}
