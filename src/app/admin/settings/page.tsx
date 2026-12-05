import Link from "next/link";
import { SettingsForm } from "@/components/admin-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const [companyName, supportEmail, flag] = await Promise.all([
    getSetting("companyName", "Low Watt Week"),
    getSetting("supportEmail", "hello@lowwatt.test"),
    getSetting("actionsEnabled", "true"),
  ]);
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Install"
        lede="actionsEnabled gates stored cuts. Factors live beside this page and use the same yard."
      />
      <SavedNote flag={one((await searchParams).saved)} text="Settings saved." />
      <SettingsForm companyName={companyName} supportEmail={supportEmail} actionsOn={flag === "true"} />
      <p style={{ marginTop: "1rem" }}>
        <Link className="btn btn-ghost" href="/admin/factors">
          Edit grams per unit
        </Link>
      </p>
    </>
  );
}
