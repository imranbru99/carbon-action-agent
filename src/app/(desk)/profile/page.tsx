import { PageIntro, SavedNote } from "@/components/bits";
import { ProfileForm } from "@/components/desk-forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <>
      <PageIntro kicker="Profile" title={user.name} lede={user.email} />
      <SavedNote flag={one((await searchParams).saved)} text="Profile saved." />
      <p className="muted">Role: {user.role}. Email changes are made in the yard.</p>
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnAction={user.notifyOnAction} />
    </>
  );
}
