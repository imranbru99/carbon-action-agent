import { NextResponse } from "next/server";
import { ACTIVITY_META, isActivity } from "@/lib/activities";
import { canReadEntries } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { gramsForEntry, loadFactors } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!canReadEntries(user)) return new NextResponse("Forbidden.", { status: 403 });

  const scope = new URL(request.url).searchParams.get("scope");
  const all = scope === "all";
  if (all && !can(user, "export.entries")) return new NextResponse("Forbidden.", { status: 403 });

  const [entries, factors] = await Promise.all([
    prisma.entry.findMany({
      where: all ? {} : { userId: user.id },
      include: { user: { select: { email: true } } },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
    }),
    loadFactors(),
  ]);

  const rows = [
    ["occurredOn", "activity", "quantity", "unit", "grams", "note", "email"],
    ...entries.map((entry) => [
      isoDate(entry.occurredOn),
      entry.activity,
      entry.quantity,
      isActivity(entry.activity) ? ACTIVITY_META[entry.activity].unit : "",
      gramsForEntry(entry, factors),
      entry.note,
      entry.user.email,
    ]),
  ];

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${all ? "low-watt-all" : "low-watt-mine"}.csv"`,
    },
  });
}
