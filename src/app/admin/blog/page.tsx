import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal desk" };

export default async function AdminBlogPage() {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Journal" title="Posts" />
      <p>
        <Link className="btn" href="/admin/blog/new">
          New post
        </Link>
      </p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
              </td>
              <td>{post.published ? "Published" : "Draft"}</td>
              <td>{formatDay(post.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
