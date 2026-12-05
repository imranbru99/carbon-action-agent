import bcrypt from "bcryptjs";
import { ACTIVITIES, DEFAULT_FACTORS } from "../src/lib/activities";
import { addDays, isoDate, startOfDay, weekBounds } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { enqueueCarbonWeek, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

function daysThrough(from: Date, to: Date, today: Date) {
  const days: Date[] = [];
  for (let cursor = startOfDay(from); cursor.getTime() <= startOfDay(to).getTime(); cursor = addDays(cursor, 1)) {
    if (cursor.getTime() <= startOfDay(today).getTime()) days.push(cursor);
  }
  return days;
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.weekAction.deleteMany();
  await prisma.entry.deleteMany();
  await prisma.factor.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Low Watt Week install, including role permissions, account deletion, factors, and the job queue.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Yard desk. Edit logs, factors, and CARBON_WEEK. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Household book. Log your own car kilometres, flights, meat meals, and kilowatt-hours.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@lowwatt.test",
      passwordHash: adminHash,
      name: "Adele Voss",
      phone: "01225 430100",
      address: "4 Moss Walk, Bath",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@lowwatt.test",
      passwordHash: staffHash,
      name: "Harun Blake",
      phone: "01225 430144",
      address: "4 Moss Walk, Bath",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@lowwatt.test",
      passwordHash: userHash,
      name: "Leah Okonkwo",
      phone: "01225 430218",
      address: "18 Cream Cottages, Bath",
      roleId: userRole.id,
    },
  });

  for (const activity of ACTIVITIES) {
    await prisma.factor.create({
      data: { activity, gramsPerUnit: DEFAULT_FACTORS[activity] },
    });
  }

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Low Watt Week" },
      { key: "supportEmail", value: "hello@lowwatt.test" },
      { key: "actionsEnabled", value: "true" },
    ],
  });

  const today = startOfDay(new Date());
  const { from, to } = weekBounds(today);
  const lived = daysThrough(from, to, today);
  const pick = (index: number) => lived[Math.min(index, lived.length - 1)];

  await prisma.entry.createMany({
    data: [
      { userId: member.id, activity: "flight", quantity: 1, occurredOn: pick(0), note: "Morning flight out. Counted as one flight, not a fare." },
      { userId: member.id, activity: "flight", quantity: 1, occurredOn: pick(Math.min(3, lived.length - 1)), note: "Return flight the same week." },
      { userId: member.id, activity: "car_km", quantity: 12, occurredOn: pick(0), note: "Drive to the station." },
      { userId: member.id, activity: "car_km", quantity: 16, occurredOn: pick(Math.min(2, lived.length - 1)), note: "Errands after work." },
      { userId: member.id, activity: "car_km", quantity: 11, occurredOn: pick(Math.min(5, lived.length - 1)), note: "Saturday shop." },
      { userId: member.id, activity: "meat_meal", quantity: 1, occurredOn: pick(Math.min(1, lived.length - 1)), note: "Beef stew at home." },
      { userId: member.id, activity: "meat_meal", quantity: 1, occurredOn: pick(Math.min(4, lived.length - 1)), note: "Chicken at the table." },
      { userId: member.id, activity: "meat_meal", quantity: 1, occurredOn: pick(Math.min(5, lived.length - 1)), note: "Sausages on Saturday." },
      { userId: member.id, activity: "kwh", quantity: 7, occurredOn: pick(Math.min(1, lived.length - 1)), note: "Meter read, ordinary evening." },
      { userId: member.id, activity: "kwh", quantity: 9, occurredOn: pick(Math.min(4, lived.length - 1)), note: "Washing and the oven." },
      { userId: member.id, activity: "kwh", quantity: 6, occurredOn: pick(Math.min(5, lived.length - 1)), note: "Quiet Saturday on the meter." },
    ],
  });

  const prevFrom = addDays(from, -7);
  const prevTo = addDays(from, -1);
  await prisma.entry.createMany({
    data: [
      { userId: member.id, activity: "car_km", quantity: 80, occurredOn: prevFrom, note: "Earlier week, long commute." },
      { userId: member.id, activity: "car_km", quantity: 70, occurredOn: addDays(prevFrom, 2), note: "Earlier week, school run and shop." },
      { userId: member.id, activity: "car_km", quantity: 70, occurredOn: prevTo, note: "Earlier week, Sunday visit." },
      { userId: member.id, activity: "meat_meal", quantity: 2, occurredOn: addDays(prevFrom, 3), note: "Two meat meals, no flights that week." },
      { userId: member.id, activity: "kwh", quantity: 25, occurredOn: addDays(prevFrom, 4), note: "A colder stretch on the meter." },
    ],
  });

  await prisma.entry.createMany({
    data: [
      { userId: staff.id, activity: "car_km", quantity: 42, occurredOn: pick(0), note: "Staff sample, yard commute." },
      { userId: staff.id, activity: "car_km", quantity: 18, occurredOn: pick(Math.min(2, lived.length - 1)), note: "Staff sample, evening loop." },
      { userId: staff.id, activity: "meat_meal", quantity: 1, occurredOn: pick(Math.min(1, lived.length - 1)), note: "Staff sample meal." },
      { userId: staff.id, activity: "kwh", quantity: 12, occurredOn: pick(Math.min(4, lived.length - 1)), note: "Staff sample meter." },
    ],
  });

  const older = await enqueueCarbonWeek(member.id, admin.id, prevFrom, prevTo);
  if (!older) throw new Error("Could not queue the earlier week.");
  await processDueJobs();
  const current = await enqueueCarbonWeek(member.id, admin.id, from, to);
  if (!current) throw new Error("Could not queue the flight week.");
  await processDueJobs();

  const flightCut = await prisma.weekAction.findUnique({
    where: { userId_from_to: { userId: member.id, from, to } },
  });
  if (!flightCut || flightCut.activity !== "flight" || flightCut.suggestion !== "One fewer flight.") {
    throw new Error("The seeded current week should be dominated by flights.");
  }
  const carCut = await prisma.weekAction.findUnique({
    where: { userId_from_to: { userId: member.id, from: prevFrom, to: prevTo } },
  });
  if (!carCut || carCut.activity !== "car_km" || carCut.suggestion !== "A transit day.") {
    throw new Error("The seeded earlier week should suggest a transit day.");
  }

  await enqueueCarbonWeek(staff.id, admin.id, from, to);
  await prisma.job.create({
    data: {
      type: "CARBON_WEEK",
      payload: "{",
      status: "failed",
      attempts: 1,
      lastError: "CARBON_WEEK payload is not valid JSON.",
      createdById: admin.id,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "largest-slice",
        title: "The week names one cut",
        excerpt: "Four categories are enough. The book keeps the largest integer and writes one sentence.",
        authorName: "Adele Voss",
        published: true,
        content: article([
          "A household does not need a catalogue of forty habits. Low Watt Week asks for car kilometres, flights, meat meals, and kilowatt-hours, then multiplies each row by the factor saved in settings.",
          "Each product is rounded to a whole gram before it is added. The week total is that sum. The category with the largest integer is the one the book will mention.",
          "The sentence stays short. Flights become “One fewer flight.” Car kilometres become “A transit day.” There is no second sentence offering to buy the difference.",
        ]),
      },
      {
        slug: "flight-grams",
        title: "Why two flights dwarf the kettle",
        excerpt: "The default flight factor is per flight, so a return trip is a large integer next to a week of errands.",
        authorName: "Adele Voss",
        published: true,
        content: article([
          "The seeded flight factor is 186,000 grams per flight. Two flights are 372,000 grams before anything else is counted. Forty kilometres in a car, at 170 grams per kilometre, are 6,800 grams.",
          "That gap is the point of the book. If the flights are real, the largest slice is the flights. Skipping one of them changes the week more than a careful evening with the kettle.",
          "The factor is a household integer, not a certified inventory of a particular aircraft. Change it in the yard if you count a different kind of trip. The arithmetic stays the same: quantity times grams per unit, rounded, then compared.",
        ]),
      },
      {
        slug: "no-credits",
        title: "The book does not sell a credit",
        excerpt: "A stored cut is a sentence about a category. It is not a receipt, a retirement, or an offset.",
        authorName: "Harun Blake",
        published: true,
        content: article([
          "People sometimes want the gram total to be marked paid. Low Watt Week will not do that. There is no checkout for a credit, no tonne to retire, and no certificate that says the week was balanced by someone else.",
          "Pricing on the public site is the price of the software: the log, the export, and the yard desk. Paying it does not change a flight into a non-flight.",
          "If actionsEnabled is turned off, CARBON_WEEK finishes without writing a WeekAction. The live sum on the ledger is still just arithmetic. It is not a bill.",
        ]),
      },
      {
        slug: "monday-window",
        title: "How Monday is drawn",
        excerpt: "The week is Monday through Sunday on the server calendar, including a Sunday that has not arrived.",
        authorName: "Adele Voss",
        published: false,
        content: article([
          "The ledger uses the server’s local dates. Monday opens the window and Sunday closes it. A future Sunday simply has no rows yet.",
          "Days you do not log are skipped. They are not written down as zero. Running CARBON_WEEK again on the same Monday and Sunday updates the stored cut instead of adding a second one.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Idris Cole",
        role: "Cycle shop, Frome",
        quote: "Two flights made the rest of my week look small. The sentence was one fewer flight, which was the honest cut.",
        sortOrder: 1,
      },
      {
        name: "Naomi Park",
        role: "School kitchen, Bath",
        quote: "I wanted the car week to say take the bus once. It did. It did not try to sell me a tonne.",
        sortOrder: 2,
      },
      {
        name: "Evan Brooks",
        role: "Night shift, Wells",
        quote: "The meter rows stay in whole grams. I can see them next to a meal without a spreadsheet.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Kitchen",
        price: "£0",
        period: "month",
        description: "One household book for the four activities and the live cut.",
        features: "Own log\nLive Monday-to-Sunday sum\nPlain suggestion\nNo credit checkout",
        sortOrder: 1,
      },
      {
        name: "House",
        price: "£6",
        period: "month",
        description: "The same book with a CSV of your rows and stored week cuts.",
        features: "Everything in Kitchen\nCSV of your rows\nStored CARBON_WEEK cuts\nIn-app notices",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Yard",
        price: "£18",
        period: "month",
        description: "A staff desk for factors, the job queue, and several households.",
        features: "Shared yard\nFactor editor\nCARBON_WEEK queue\nAudit trail\nStaff cannot delete accounts",
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Moss mark",
        path: "/brand/moss-mark.svg",
        mime: "image/svg+xml",
        note: "Wordmark used on the cream ribbon.",
      },
      {
        name: "Week card",
        path: "/brand/week-card.png",
        mime: "image/png",
        note: "Sample cut card for the handbook. Not a certificate.",
      },
      {
        name: "Factor sheet",
        path: "/guides/factor-sheet.pdf",
        mime: "application/pdf",
        note: "Printable list of grams per unit. Not a credit document.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Naomi Park",
      email: "naomi@example.test",
      subject: "Can the yard change the meal factor?",
      message: "Our kitchen uses a lower integer for a chicken plate than the default beef-leaning meal. Where do we type the new whole number?",
      userId: member.id,
    },
  });

  console.log(
    `Seeded Low Watt Week. Current week ${isoDate(from)} to ${isoDate(to)} is flights at ${flightCut.grams} g. Earlier week suggests a transit day.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
