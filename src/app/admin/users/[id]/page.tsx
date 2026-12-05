import { notFound } from "next/navigation";
import { UserForm } from "@/components/admin-forms";
import { ErrorNote, PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Account" };

export default async function UserDetailPage({ params, searchParams }: Props) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const visible = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  const error = one(query.error);
  const errorText =
    error === "confirm"
      ? "Tick the box before deleting an account."
      : error === "self"
        ? "You cannot delete the account you are using."
        : error === "last-admin"
          ? "Keep at least one active admin."
          : "";

  return (
    <>
      <PageIntro kicker={person.role.name} title={person.name} lede={person.email} />
      <SavedNote flag={one(query.saved)} text="Account saved." />
      <ErrorNote text={errorText} />
      {can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN") ? (
        <UserForm
          id={person.id}
          name={person.name}
          email={person.email}
          phone={person.phone}
          address={person.address}
          roleId={person.roleId}
          active={person.active}
          roles={visible}
        />
      ) : (
        <p className="panel">Staff cannot edit an admin account.</p>
      )}
      {can(actor, "users.delete") && person.id !== actor.id ? (
        <form action={deleteUser} className="panel" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={person.id} />
          <label className="choice">
            <input type="checkbox" name="confirm" />
            <span>Delete this account and its log. This cannot be undone.</span>
          </label>
          <button className="btn btn-quiet" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Account deletion stays with an admin, and never on the account you are using.</p>
      )}
    </>
  );
}
