import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { permissions: true, _count: { select: { users: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="Access"
        title="Roles"
        lede={
          can(actor, "roles.write")
            ? "Admin can change the permission set. The staff role cannot receive deletion or role editing."
            : "You can read roles. Editing them is closed for staff."
        }
      />
      <div className="stack">
        {roles.map((role) => (
          <article key={role.id} className="panel">
            <h2>{role.name}</h2>
            <p>{role.description}</p>
            <p className="muted">
              {role._count.users} people · {role.permissions.length} permissions
            </p>
            {can(actor, "roles.write") ? (
              <Link className="btn" href={`/admin/roles/${role.id}`}>
                Edit {role.name}
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}
