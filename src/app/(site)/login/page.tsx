import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth-forms";
import { one } from "@/lib/format";
import { safeNext } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/ledger");
  const next = safeNext(one((await searchParams).next));
  return (
    <div className="wrap sheet" style={{ maxWidth: "36rem" }}>
      <p className="kicker">Sign in</p>
      <h1>Open your week.</h1>
      <LoginForm next={next} />
      <p>
        New household? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
