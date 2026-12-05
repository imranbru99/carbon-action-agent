import { PlanForm } from "@/components/content-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePlan } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans" };

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Software prices" title="Plans" lede="Describe the log. Do not describe a credit or an offset." />
      <SavedNote flag={one((await searchParams).saved)} text="Plans updated." />
      <div className="stack">
        {plans.map((plan) => (
          <section key={plan.id} className="panel">
            <PlanForm
              id={plan.id}
              name={plan.name}
              price={plan.price}
              period={plan.period}
              description={plan.description}
              features={plan.features}
              sortOrder={plan.sortOrder}
              highlighted={plan.highlighted}
            />
            <form action={deletePlan}>
              <input type="hidden" name="id" value={plan.id} />
              <button className="btn btn-ghost" type="submit">
                Remove plan
              </button>
            </form>
          </section>
        ))}
        <section className="panel">
          <h2>Add a plan</h2>
          <PlanForm />
        </section>
      </div>
    </>
  );
}
