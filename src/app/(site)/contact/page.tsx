import { ContactForm } from "@/components/content-forms";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/format";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sent = one((await searchParams).sent);
  const brand = await publicBrand();
  return (
    <div className="wrap sheet">
      <p className="kicker">Contact</p>
      <h1>Write to the yard.</h1>
      <p className="lede">
        Messages stay on this install for the yard to read. For the person who keeps the project, use the address on the
        about page. Install support is {brand.supportEmail}.
      </p>
      <SavedNote flag={sent} text="The message is in the yard inbox." />
      <ContactForm />
    </div>
  );
}
