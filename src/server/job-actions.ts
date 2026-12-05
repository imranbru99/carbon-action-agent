"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueCarbonWeek, processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { parseWindow } from "@/lib/validators";
import { requireDesk } from "@/server/session";

export async function enqueueWeekJob(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "jobs.process")) return { error: "Your role cannot queue CARBON_WEEK." };

  const userId = String(formData.get("userId") || "");
  const window = parseWindow(String(formData.get("from") || ""), String(formData.get("to") || ""));
  if (!window.ok) return { error: window.error };

  const person = await prisma.user.findFirst({ where: { id: userId, active: true } });
  if (!person) return { error: "Choose an active person." };

  const job = await enqueueCarbonWeek(person.id, actor.id, window.from, window.to);
  if (!job) return { error: "That week is already queued for this person." };
  await writeAudit(actor.id, "job.enqueue", "Job", job.id, `Queued CARBON_WEEK for ${person.email}.`);
  revalidatePath("/admin/jobs");
  redirect("/admin/jobs?saved=queued");
}

export async function runDueJobs() {
  const actor = await requireDesk();
  if (!can(actor, "jobs.process")) redirect("/forbidden");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/actions");
  revalidatePath("/ledger");
  redirect(`/admin/jobs?processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}
