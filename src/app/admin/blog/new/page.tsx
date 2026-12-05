import { PostForm } from "@/components/content-forms";
import { PageIntro } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <>
      <PageIntro kicker="Journal" title="New post" />
      <PostForm authorName={actor.name} />
    </>
  );
}
