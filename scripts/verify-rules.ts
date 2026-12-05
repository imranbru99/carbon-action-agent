import { ACTIVITIES, DEFAULT_FACTORS } from "../src/lib/activities";
import { gramsFor, largestCategory, suggestionFor, totalsByActivity, weekCut } from "../src/lib/carbon";
import { inclusiveDays, isoDate, weekBounds } from "../src/lib/dates";
import { STAFF_EXCLUDED, adminKeepsLocks, permissionsForRole } from "../src/lib/permissions";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const factors = ACTIVITIES.map((activity) => ({ activity, gramsPerUnit: DEFAULT_FACTORS[activity] }));

assert(gramsFor(2, 186000) === 372000, "two flights at the default factor");
assert(gramsFor(12.4, 170) === Math.round(12.4 * 170), "car grams round to an integer");
assert(Number.isInteger(gramsFor(12.4, 170)), "car grams are integers");
assert(gramsFor(0, 170) === 0, "zero quantity is zero grams");
assert(gramsFor(-3, 170) === 0, "negative quantity is zero grams");
assert(gramsFor(1.5, -1) === 0, "negative factor is zero grams");

const flightWeek = totalsByActivity(
  [
    { activity: "flight", quantity: 2 },
    { activity: "car_km", quantity: 40 },
    { activity: "meat_meal", quantity: 3 },
    { activity: "kwh", quantity: 22 },
  ],
  factors,
);
for (const row of flightWeek) {
  assert(Number.isInteger(row.grams), `${row.activity} grams stay integers`);
}
assert(largestCategory(flightWeek)?.activity === "flight", "flights dominate the sample week");
assert(weekCut(flightWeek)?.suggestion === "One fewer flight.", "flight week suggests one fewer flight");

const carWeek = totalsByActivity(
  [
    { activity: "car_km", quantity: 200 },
    { activity: "meat_meal", quantity: 1 },
    { activity: "kwh", quantity: 10 },
  ],
  factors,
);
assert(largestCategory(carWeek)?.activity === "car_km", "car kilometres can be the largest slice");
assert(suggestionFor("car_km") === "A transit day.", "car week suggests a transit day");
assert(suggestionFor("flight") === "One fewer flight.", "flight suggestion stays plain");

const split = totalsByActivity(
  [
    { activity: "car_km", quantity: 0.5 },
    { activity: "car_km", quantity: 0.5 },
  ],
  [{ activity: "car_km", gramsPerUnit: 3 }],
);
assert(split.find((row) => row.activity === "car_km")?.grams === 4, "each row rounds, then grams add");

const tied = [
  { activity: "flight" as const, grams: 100, quantity: 1 },
  { activity: "car_km" as const, grams: 100, quantity: 1 },
  { activity: "meat_meal" as const, grams: 0, quantity: 0 },
  { activity: "kwh" as const, grams: 0, quantity: 0 },
];
assert(largestCategory(tied)?.activity === "flight", "a tie still names one category");
assert(weekCut(tied.map((row) => ({ ...row, grams: 0 }))) === null, "a quiet week names no cut");

for (const activity of ACTIVITIES) {
  const text = suggestionFor(activity).toLowerCase();
  assert(!text.includes("credit"), `${activity} suggestion is not a credit`);
  assert(!text.includes("offset"), `${activity} suggestion is not an offset`);
  assert(!text.includes("buy"), `${activity} suggestion is not a purchase`);
  assert(!text.includes("purchase"), `${activity} suggestion is not a purchase`);
}

assert(STAFF_EXCLUDED.includes("users.delete"), "staff cannot delete users");
assert(STAFF_EXCLUDED.includes("roles.write"), "staff cannot edit roles");
assert(
  permissionsForRole("STAFF", ["users.delete", "roles.write", "entries.read.all"]).join(",") === "entries.read.all",
  "staff save strips the locked keys",
);
assert(adminKeepsLocks(["users.delete", "roles.write"]), "admin keeps both locks");
assert(!adminKeepsLocks(["roles.write"]), "admin cannot drop account deletion");

const saturday = new Date(2026, 11, 5);
const bounds = weekBounds(saturday);
assert(isoDate(bounds.from) === "2026-11-30", "Saturday sits in the Monday week");
assert(isoDate(bounds.to) === "2026-12-06", "the week ends on Sunday");
assert(inclusiveDays(bounds.from, bounds.to) === 7, "a week is seven dates");
assert(isoDate(weekBounds(new Date(2026, 11, 6)).from) === "2026-11-30", "Sunday belongs to the same week");
assert(isoDate(weekBounds(new Date(2026, 10, 30)).from) === "2026-11-30", "Monday opens the week");

console.log("Low Watt Week rules hold: integer grams, one cut, no credit language, staff locks stay shut.");
