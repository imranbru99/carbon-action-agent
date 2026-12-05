export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap sheet prose">
      <p className="kicker">Privacy</p>
      <h1>What this install stores</h1>
      <p>
        An account holds a name, email, password hash, optional phone and address, and a role. Entries hold an activity, a
        quantity, a date, and an optional note. Contact messages hold whatever you type into the form.
      </p>
      <p>
        Sign-in uses an httpOnly cookie for seven days. The book does not run an advertising pixel and does not sell the
        log. CSV export is a download you request while signed in.
      </p>
      <p>
        Admins can delete an account, which removes that person’s entries, stored cuts, and notices. Audit rows that named
        the person keep the event and drop the link. Staff cannot delete accounts.
      </p>
    </div>
  );
}
