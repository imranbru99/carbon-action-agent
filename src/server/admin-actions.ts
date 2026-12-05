"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACTIVITIES } from "@/lib/activities";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { adminKeepsLocks, can, permissionsForRole, STAFF_EXCLUDED } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, parseGramsPerUnit, validEmail } from "@/lib/validators";
import { requireDesk } from "@/server/session";

function refreshPeople() {
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/factors");
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "users.write")) return { error: "Your role cannot edit accounts." };

  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 160);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (actor.role !== "ADMIN" && role.name === "ADMIN") {
    return { error: "Staff cannot assign the admin role." };
  }

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail && existingEmail.id !== id) return { error: "That email is already in use." };

  if (!id) {
    if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
    const created = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        address,
        active,
        roleId,
        passwordHash: await bcrypt.hash(password, 10),
      },
    });
    await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email} as ${role.name}.`);
    refreshPeople();
    redirect(`/admin/users/${created.id}?saved=1`);
  }

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) return { error: "That account is no longer here." };
  if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") {
    return { error: "Staff cannot edit an admin account." };
  }
  if (existing.id === actor.id && !active) return { error: "You cannot deactivate the account you are using." };
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "A replacement password needs 8 to 72 characters." };
  }

  await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      phone,
      address,
      active,
      roleId,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
  refreshPeople();
  redirect(`/admin/users/${id}?saved=1`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (id === actor.id) redirect(`/admin/users/${id}?error=self`);

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  if (existing.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { roleId: existing.roleId, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }

  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${existing.email}.`);
  refreshPeople();
  redirect("/admin/users?saved=1");
}

export async function saveRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "roles.write")) return { error: "Your role cannot edit roles." };

  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) return { error: "That role is no longer here." };
  if (description.length < 8) return { error: "Describe what this role is for." };

  const selected = formData.getAll("permission").map((value) => String(value));
  const known = await prisma.permission.findMany({ where: { key: { in: selected } } });
  let keys = known.map((permission) => permission.key);
  if (role.name === "STAFF") keys = permissionsForRole("STAFF", keys);
  if (role.name === "ADMIN" && !adminKeepsLocks(keys)) {
    return { error: "The admin role keeps account deletion and role editing." };
  }

  await prisma.role.update({ where: { id }, data: { description } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  await prisma.rolePermission.createMany({
    data: known
      .filter((permission) => keys.includes(permission.key))
      .map((permission) => ({ roleId: id, permissionId: permission.id })),
  });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name}. Staff locks: ${STAFF_EXCLUDED.join(", ")}.`);
  refreshPeople();
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveFactors(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "factors.write")) return { error: "Your role cannot edit factors." };

  const next: { activity: string; grams: number }[] = [];
  for (const activity of ACTIVITIES) {
    const grams = parseGramsPerUnit(formData.get(`grams_${activity}`));
    if (grams == null) {
      return { error: "Each factor is a whole number of grams from 0 to 2,000,000." };
    }
    next.push({ activity, grams });
  }

  for (const row of next) {
    const existing = await prisma.factor.findUnique({ where: { activity: row.activity } });
    if (!existing) {
      await prisma.factor.create({ data: { activity: row.activity, gramsPerUnit: row.grams } });
    } else if (existing.gramsPerUnit !== row.grams) {
      await prisma.factor.update({ where: { activity: row.activity }, data: { gramsPerUnit: row.grams } });
    }
    await writeAudit(
      actor.id,
      "factor.update",
      "Factor",
      row.activity,
      `${row.activity} set to ${row.grams} g per unit.`,
    );
  }

  revalidatePath("/admin/factors");
  revalidatePath("/admin/settings");
  revalidatePath("/factors");
  revalidatePath("/ledger");
  revalidatePath("/method");
  redirect("/admin/factors?saved=1");
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "settings.write")) return { error: "Your role cannot edit settings." };

  const companyName = cleanText(formData.get("companyName"), 80);
  const supportEmail = cleanEmail(formData.get("supportEmail"));
  const actionsFlag = formData.get("actionsEnabled") === "on" ? "true" : "false";
  if (companyName.length < 2) return { error: "Enter the name of this install." };
  if (!validEmail(supportEmail)) return { error: "Enter a valid support email." };

  for (const [key, value] of [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["actionsEnabled", actionsFlag],
  ] as const) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  await writeAudit(actor.id, "settings.update", "Setting", "actionsEnabled", `actionsEnabled=${actionsFlag}.`);
  revalidatePath("/admin/settings");
  revalidatePath("/");
  redirect("/admin/settings?saved=1");
}
