import Link from "next/link";
import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";
import { isDeskRole } from "@/lib/permissions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/bits";

const PUBLIC = [
  ["/", "Home"],
  ["/method", "Method"],
  ["/activities", "Activities"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/faq", "Questions"],
  ["/contact", "Contact"],
];

const DESK = [
  ["/ledger", "Ledger"],
  ["/entries", "Entries"],
  ["/car", "Car"],
  ["/flights", "Flights"],
  ["/meals", "Meals"],
  ["/power", "Power"],
  ["/week", "Seven days"],
  ["/actions", "Cuts"],
  ["/compare", "Compare"],
  ["/factors", "Factors"],
  ["/guide", "Guide"],
  ["/export", "CSV"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
];

const YARD = [
  ["/admin", "Yard"],
  ["/admin/entries", "Entries"],
  ["/admin/factors", "Factors"],
  ["/admin/actions", "Cuts"],
  ["/admin/charts", "Charts"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/messages", "Messages"],
  ["/admin/media", "Media"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
];

function current(path: string, href: string) {
  if (href === "/" || href === "/ledger" || href === "/admin") return path === href ? "page" : undefined;
  return path === href || path.startsWith(`${href}/`) ? "page" : undefined;
}

export function SiteHeader({ user, path, companyName }: { user: SessionUser | null; path: string; companyName: string }) {
  return (
    <header className="ribbon">
      <div className="ribbon-row">
        <Wordmark />
        <span className="sr-only">{companyName}</span>
        <nav className="public-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} className="nav-text" href={href} aria-current={current(path, href)}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href={isDeskRole(user.role) ? "/admin" : "/ledger"}>
              Open the book
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <div>
          <strong>Low Watt Week</strong>
          <p className="muted">A household log of grams. The week names one cut. Credits are not for sale.</p>
          <p className="muted">
            Questions about this install: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link href="/handbook">Handbook</Link>
          <Link href="/no-credits">No credits</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/about">About</Link>
        </nav>
      </div>
    </footer>
  );
}

function SignOut() {
  return (
    <form action={logout}>
      <button className="btn btn-ghost" type="submit">
        Sign out
      </button>
    </form>
  );
}

export function DeskShell({
  user,
  path,
  unread,
  children,
}: {
  user: SessionUser;
  path: string;
  unread: number;
  children: React.ReactNode;
}) {
  return (
    <div className="book">
      <aside className="spine">
        <Wordmark href="/ledger" />
        <p className="muted" style={{ color: "#d5e4d6" }}>
          {user.name}
        </p>
        <nav aria-label="Week book">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href)}>
              {label}
              {href === "/notifications" && unread > 0 ? ` (${unread})` : ""}
            </Link>
          ))}
          {isDeskRole(user.role) ? (
            <Link className="nav-link" href="/admin">
              Yard office
            </Link>
          ) : null}
        </nav>
        <div className="stack" style={{ marginTop: "1rem" }}>
          <ThemeToggle />
          <SignOut />
        </div>
      </aside>
      <div className="page">
        <div className="pad">{children}</div>
      </div>
    </div>
  );
}

export function AdminShell({
  user,
  path,
  children,
}: {
  user: SessionUser;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <div className="yard">
      <aside className="spine">
        <Wordmark href="/admin" />
        <p style={{ color: "#d5e4d6" }}>{user.role === "ADMIN" ? "Admin" : "Staff"}</p>
        <nav aria-label="Yard">
          {YARD.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href)}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/ledger">
            Back to the book
          </Link>
        </nav>
        <div className="stack" style={{ marginTop: "1rem" }}>
          <SignOut />
        </div>
      </aside>
      <div>
        <div className="yard-top">
          <strong>{user.name}</strong>
          <ThemeToggle />
        </div>
        <div className="page">
          <div className="pad">{children}</div>
        </div>
      </div>
    </div>
  );
}
