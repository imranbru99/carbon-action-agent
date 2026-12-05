"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditEntry, canWriteAll, canWriteEntries, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { weekBounds } from "@/lib/dates";
import { enqueueCarbonWeek } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { parseEntry } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/ledger");
  revalidatePath("/entries");
  revalidatePath("/car");
  revalidatePath("/flights");
  revalidatePath("/meals");
  revalidatePath("/power");
  revalidatePath("/week");
  revalidatePath("/compare");
  revalidatePath("/actions");
  revalidatePath("/admin");
  revalidatePath("/admin/entries");
  revalidatePath("/admin/charts");
}

export async function saveEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteEntries(actor)) return { error: "Your role cannot add entries." };

  const parsed = parseEntry(formData);
  if (!parsed.ok) return { error: parsed.error };

  const factor = await prisma.factor.findUnique({ where: { activity: parsed.data.activity } });
  if (!factor) return { error: "That activity has no factor yet. Set grams per unit before logging it." };

  const id = String(formData.get("id") || "");
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who has an active account." };

  if (id) {
    const existing = await prisma.entry.findUnique({ where: { id } });
    if (!existing) return { error: "That entry is no longer in the book." };
    if (!canEditEntry(actor, existing.userId)) return { error: "You can edit only your own entries." };
    const userId = canWriteAll(actor) ? ownerId : existing.userId;
    await prisma.entry.update({
      where: { id },
      data: { ...parsed.data, userId },
    });
    await writeAudit(actor.id, "entry.update", "Entry", id, `${parsed.data.activity} on ${parsed.data.occurredOn.toDateString()}.`);
    refresh();
    redirect(`/entries/${id}?saved=1`);
  }

  const created = await prisma.entry.create({
    data: { ...parsed.data, userId: ownerId },
  });
  await writeAudit(actor.id, "entry.create", "Entry", created.id, `${parsed.data.activity} logged.`);
  refresh();
  redirect(`/entries/${created.id}?saved=1`);
}

export async function deleteEntry(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/entries/${id}?error=confirm`);
  const existing = await prisma.entry.findUnique({ where: { id } });
  if (!existing) redirect("/entries");
  if (!canEditEntry(actor, existing.userId)) redirect("/forbidden");
  await prisma.entry.delete({ where: { id } });
  await writeAudit(actor.id, "entry.delete", "Entry", id, `Removed a ${existing.activity} entry.`);
  refresh();
  redirect("/entries?saved=1");
}

export async function queueMyWeek() {
  const actor = await requireUser();
  if (!can(actor, "jobs.process")) redirect("/forbidden");
  const { from, to } = weekBounds();
  const job = await enqueueCarbonWeek(actor.id, actor.id, from, to);
  await writeAudit(actor.id, "job.enqueue", "Job", job?.id ?? null, "Queued CARBON_WEEK for the signed-in week.");
  if (!job) redirect("/actions?error=queued");
  redirect("/actions?saved=queued");
}
