import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { deleteMessage } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Message" };

export default async function MessagePage({ params }: Props) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <>
      <p className="kicker">{formatDayTime(message.createdAt)}</p>
      <h1>{message.subject}</h1>
      <article className="panel">
        <p>
          {message.name} · {message.email}
        </p>
        <p>{message.message}</p>
      </article>
      <form action={deleteMessage} style={{ marginTop: "0.8rem" }}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-quiet" type="submit">
          Remove message
        </button>
      </form>
    </>
  );
}
