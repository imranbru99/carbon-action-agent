import { TestimonialForm } from "@/components/content-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteTestimonial } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Home page" title="Quotes" />
      <SavedNote flag={one((await searchParams).saved)} text="Quotes updated." />
      <div className="stack">
        {rows.map((row) => (
          <section key={row.id} className="panel">
            <TestimonialForm
              id={row.id}
              name={row.name}
              role={row.role}
              quote={row.quote}
              sortOrder={row.sortOrder}
              published={row.published}
            />
            <form action={deleteTestimonial}>
              <input type="hidden" name="id" value={row.id} />
              <button className="btn btn-ghost" type="submit">
                Remove quote
              </button>
            </form>
          </section>
        ))}
        <section className="panel">
          <h2>Add a quote</h2>
          <TestimonialForm />
        </section>
      </div>
    </>
  );
}
