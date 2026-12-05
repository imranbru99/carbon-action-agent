import { notFound } from "next/navigation";
import { RoleForm } from "@/components/admin-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Edit role" };

export default async function RoleEditPage({ params, searchParams }: Props) {
  await requirePermission("roles.write");
  const { id } = await params;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  return (
    <>
      <PageIntro kicker="Access" title={`Edit ${role.name}`} />
      <SavedNote flag={one((await searchParams).saved)} text="Role saved." />
      <RoleForm
        id={role.id}
        name={role.name}
        description={role.description}
        selected={role.permissions.map((row) => row.permission.key)}
        permissions={PERMISSIONS.map((item) => ({ ...item }))}
        locked={[...STAFF_EXCLUDED]}
      />
    </>
  );
}
