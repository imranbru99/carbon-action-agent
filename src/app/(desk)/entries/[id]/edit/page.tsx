import { notFound, redirect } from "next/navigation";
import { EntryForm } from "@/components/entry-form";
import { PageIntro } from "@/components/bits";
import { activePeople, canEditEntry, canWriteAll } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit entry" };

export default async function EditEntryPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const entry = await prisma.entry.findUnique({ where: { id } });
  if (!entry) notFound();
  if (!canEditEntry(user, entry.userId)) redirect("/forbidden");
  const owners = canWriteAll(user) ? await activePeople() : [];
  return (
    <>
      <PageIntro kicker="Edit" title="Correct the row." />
      <EntryForm
        id={entry.id}
        activity={entry.activity}
        quantity={entry.quantity}
        occurredOn={isoDate(entry.occurredOn)}
        note={entry.note}
        ownerId={entry.userId}
        owners={owners}
        canAssign={canWriteAll(user)}
      />
    </>
  );
}
