import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth-forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Register" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/ledger");
  return (
    <div className="wrap sheet" style={{ maxWidth: "36rem" }}>
      <p className="kicker">Register</p>
      <h1>Start a household book.</h1>
      <p className="lede">You can log your own rows. Factors and the job queue stay with the yard.</p>
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
