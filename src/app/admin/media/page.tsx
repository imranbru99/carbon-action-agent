import { MediaForm } from "@/components/content-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, one } from "@/lib/format";
import { deleteMedia } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro
        kicker="Register"
        title="Media"
        lede="These rows name a path and a mime type. They are a register, not uploaded files, and they are not credit certificates."
      />
      <SavedNote flag={one((await searchParams).saved)} text="Register updated." />
      <MediaForm />
      <table className="ledger" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Path</th>
            <th>Added</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                {asset.name}
                <br />
                <span className="muted">{asset.note}</span>
              </td>
              <td>
                {asset.path}
                <br />
                <span className="muted">{asset.mime}</span>
              </td>
              <td>{formatDay(asset.createdAt)}</td>
              <td>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={asset.id} />
                  <button className="btn btn-ghost" type="submit">
                    Remove
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
