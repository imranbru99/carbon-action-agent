import { headers } from "next/headers";
import { SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand, headerStore] = await Promise.all([getSessionUser(), publicBrand(), headers()]);
  const path = headerStore.get("x-pathname") || "";
  return (
    <>
      <SiteHeader user={user} path={path} companyName={brand.companyName} />
      <main id="main">{children}</main>
      <SiteFooter supportEmail={brand.supportEmail} />
    </>
  );
}
