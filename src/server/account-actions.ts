"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const notifyOnAction = formData.get("notifyOnAction") === "on";
  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  if (name.length < 2) return { error: "Enter the name that should sit on the book." };
  if (newPassword) {
    if (newPassword.length < 8 || newPassword.length > 72) {
      return { error: "A new password needs 8 to 72 characters." };
    }
    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!user) return { error: "That account is no longer available." };
    const match = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!match) return { error: "The current password does not match." };
  }

  await prisma.user.update({
    where: { id: actor.id },
    data: {
      name,
      phone,
      address,
      notifyOnAction,
      ...(newPassword ? { passwordHash: await bcrypt.hash(newPassword, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, "Updated the household profile.");
  revalidatePath("/profile");
  revalidatePath("/ledger");
  redirect("/profile?saved=1");
}

export async function markNoticesRead() {
  const actor = await requireUser();
  await prisma.notification.updateMany({
    where: { userId: actor.id, read: false },
    data: { read: true },
  });
  revalidatePath("/notifications");
  revalidatePath("/ledger");
  redirect("/notifications?saved=1");
}
