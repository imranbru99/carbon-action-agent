import { notFound } from "next/navigation";
import { PostForm } from "@/components/content-forms";
import { PageIntro, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: Props) {
  await requirePermission("blog.write");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageIntro kicker="Journal" title={post.title} />
      <SavedNote flag={one((await searchParams).saved)} text="Post saved." />
      <PostForm
        id={post.id}
        title={post.title}
        slug={post.slug}
        excerpt={post.excerpt}
        content={post.content}
        authorName={post.authorName}
        published={post.published}
      />
    </>
  );
}
