import { UserForm } from "@/components/admin-forms";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <>
      <PageIntro kicker="Accounts" title="New account" />
      <UserForm roles={visible} />
    </>
  );
}
