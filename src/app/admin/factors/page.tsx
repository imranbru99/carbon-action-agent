import { FactorForm } from "@/components/admin-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { loadFactors } from "@/lib/queries";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Factors" };

export default async function AdminFactorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("factors.write");
  const factors = await loadFactors();
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Factors"
        lede="activity and gramsPerUnit. Whole grams of CO2e. These numbers feed every live total."
      />
      <SavedNote flag={one((await searchParams).saved)} text="Factors saved." />
      <FactorForm rows={factors} />
    </>
  );
}
