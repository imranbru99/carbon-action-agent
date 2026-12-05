import { headers } from "next/headers";
import { DeskShell } from "@/components/shells";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { robots: { index: false, follow: false } };

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const path = (await headers()).get("x-pathname") || "";
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <DeskShell user={user} path={path} unread={unread}>
      <div id="main">{children}</div>
    </DeskShell>
  );
}
