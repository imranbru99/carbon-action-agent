"use client";

import { useActionState } from "react";
import { sendContact, savePost, saveTestimonial, savePlan, saveMedia } from "@/server/content-actions";
import { ErrorNote } from "@/components/bits";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, { error: "" });
  return (
    <form action={action} className="fields panel">
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
      </div>
      <label>
        Subject
        <input name="subject" required />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} />
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}

export function PostForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, { error: "" });
  return (
    <form action={action} className="fields panel">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" required defaultValue={title || ""} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug || ""} placeholder="Filled from the title if empty" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required defaultValue={excerpt || ""} />
      </label>
      <label>
        Body
        <textarea name="content" required defaultValue={content || ""} style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" required defaultValue={authorName || ""} />
      </label>
      <label className="choice">
        <input type="checkbox" name="published" defaultChecked={published} />
        <span>Published on the public journal</span>
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}

export function TestimonialForm({
  id,
  name,
  role,
  quote,
  sortOrder,
  published,
}: {
  id?: string;
  name?: string;
  role?: string;
  quote?: string;
  sortOrder?: number;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(saveTestimonial, { error: "" });
  return (
    <form action={action} className="fields">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required defaultValue={name || ""} />
        </label>
        <label>
          Role
          <input name="role" required defaultValue={role || ""} />
        </label>
      </div>
      <label>
        Quote
        <textarea name="quote" required defaultValue={quote || ""} />
      </label>
      <label>
        Sort
        <input name="sortOrder" type="number" min={0} max={99} defaultValue={sortOrder ?? 0} />
      </label>
      <label className="choice">
        <input type="checkbox" name="published" defaultChecked={published ?? true} />
        <span>Show on the home page</span>
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Update quote" : "Add quote"}
      </button>
    </form>
  );
}

export function PlanForm({
  id,
  name,
  price,
  period,
  description,
  features,
  sortOrder,
  highlighted,
}: {
  id?: string;
  name?: string;
  price?: string;
  period?: string;
  description?: string;
  features?: string;
  sortOrder?: number;
  highlighted?: boolean;
}) {
  const [state, action, pending] = useActionState(savePlan, { error: "" });
  return (
    <form action={action} className="fields">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required defaultValue={name || ""} />
        </label>
        <label>
          Price
          <input name="price" required defaultValue={price || ""} />
        </label>
      </div>
      <label>
        Period
        <input name="period" defaultValue={period || "month"} />
      </label>
      <label>
        Description
        <textarea name="description" required defaultValue={description || ""} />
      </label>
      <label>
        Features, one per line
        <textarea name="features" defaultValue={features || ""} />
      </label>
      <label>
        Sort
        <input name="sortOrder" type="number" min={0} max={99} defaultValue={sortOrder ?? 0} />
      </label>
      <label className="choice">
        <input type="checkbox" name="highlighted" defaultChecked={highlighted} />
        <span>Highlight this plan</span>
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Update plan" : "Add plan"}
      </button>
    </form>
  );
}

export function MediaForm() {
  const [state, action, pending] = useActionState(saveMedia, { error: "" });
  return (
    <form action={action} className="fields panel">
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Mime
          <input name="mime" required placeholder="image/svg+xml" />
        </label>
      </div>
      <label>
        Path
        <input name="path" required placeholder="/brand/moss-mark.svg" />
      </label>
      <label>
        Note
        <input name="note" />
      </label>
      <ErrorNote text={state.error} />
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Add register row"}
      </button>
    </form>
  );
}
