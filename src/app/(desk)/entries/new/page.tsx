import { redirect } from "next/navigation";
import { EntryForm } from "@/components/entry-form";
import { PageIntro } from "@/components/bits";
import { activePeople, canWriteAll, canWriteEntries } from "@/lib/access";
import { isActivity } from "@/lib/activities";
import { isoDate } from "@/lib/dates";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "New entry" };

export default async function NewEntryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  if (!canWriteEntries(user)) redirect("/forbidden");
  const requested = one((await searchParams).activity);
  const owners = canWriteAll(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro
        kicker="New row"
        title="Add what happened."
        lede="Car kilometres and kilowatt-hours allow one decimal. Flights and meat meals are whole counts."
      />
      <EntryForm
        activity={isActivity(requested) ? requested : "car_km"}
        occurredOn={isoDate(new Date())}
        ownerId={user.id}
        owners={owners}
        canAssign={canWriteAll(user)}
      />
    </>
  );
}
