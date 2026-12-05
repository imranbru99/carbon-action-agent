import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({
    include: { permissions: { include: { permission: true } } },
    orderBy: { name: "asc" },
  });
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <>
      <PageIntro kicker="Access" title="Permission matrix" lede="A mark means the role holds that key. Admin also passes every check in code." />
      <div style={{ overflowX: "auto" }}>
        <table className="ledger">
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => (
                <th key={role.id}>{role.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>
                  <strong>{permission.name}</strong>
                  <br />
                  <span className="muted">{permission.key}</span>
                </td>
                {roles.map((role) => {
                  const held = role.permissions.some((row) => row.permissionId === permission.id);
                  return <td key={role.id}>{held ? "Yes" : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
