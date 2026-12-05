import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllEntries(user: SessionUser) {
  return can(user, "entries.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "entries.write.all");
}

export function canWriteEntries(user: SessionUser) {
  return can(user, "entries.write.own") || can(user, "entries.write.all");
}

export function canReadEntries(user: SessionUser) {
  return can(user, "entries.read.own") || can(user, "entries.read.all");
}

export function entryWhere(user: SessionUser): Prisma.EntryWhereInput {
  return seesAllEntries(user) ? {} : { userId: user.id };
}

export function canEditEntry(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return can(user, "entries.write.own") && user.id === ownerId;
}

export function canViewEntry(user: SessionUser, ownerId: string) {
  if (seesAllEntries(user)) return true;
  return can(user, "entries.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}
