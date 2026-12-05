"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { getSessionUser, requireDesk } from "@/server/session";

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const subject = cleanText(formData.get("subject"), 120);
  const message = cleanText(formData.get("message"), 4000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (subject.length < 3) return { error: "Add a subject." };
  if (message.length < 10) return { error: "Write a message of at least a short sentence." };

  const session = await getSessionUser();
  await prisma.contactMessage.create({
    data: { name, email, subject, message, userId: session?.id },
  });
  redirect("/contact?sent=1");
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "blog.write")) return { error: "Your role cannot edit the journal." };

  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = cleanText(formData.get("content"), 12000);
  const authorName = cleanText(formData.get("authorName"), 80);
  const published = formData.get("published") === "on";
  const slugInput = cleanText(formData.get("slug"), 80);
  const slug = slugify(slugInput || title);

  if (title.length < 4) return { error: "Enter a title." };
  if (excerpt.length < 12) return { error: "Enter a short excerpt." };
  if (content.length < 40) return { error: "Write the post before saving it." };
  if (authorName.length < 2) return { error: "Enter the author name." };

  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash && clash.id !== id) return { error: "That slug is already used." };

  if (!id) {
    const created = await prisma.blogPost.create({
      data: { title, slug, excerpt, content, authorName, published },
    });
    await writeAudit(actor.id, "blog.create", "BlogPost", created.id, title);
    revalidatePath("/blog");
    revalidatePath("/admin/blog");
    redirect(`/admin/blog/${created.id}?saved=1`);
  }

  await prisma.blogPost.update({
    where: { id },
    data: { title, slug, excerpt, content, authorName, published },
  });
  await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/admin/blog");
  redirect(`/admin/blog/${id}?saved=1`);
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) return { error: "Your role cannot edit quotes." };
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 500);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) return { error: "Name, role, and quote are required." };
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 99) return { error: "Sort order is a whole number from 0 to 99." };

  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
  } else {
    await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, name);
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) return { error: "Your role cannot edit plans." };
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 60);
  const price = cleanText(formData.get("price"), 20);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = cleanText(formData.get("features"), 800);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || description.length < 8) return { error: "Name, price, and description are required." };
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 99) return { error: "Sort order is a whole number from 0 to 99." };
  const lowered = `${name} ${description} ${features}`.toLowerCase();
  if (lowered.includes("carbon credit") || lowered.includes("offset")) {
    return { error: "Plans are for the log. Do not describe a credit or an offset." };
  }

  if (id) {
    await prisma.pricingPlan.update({
      where: { id },
      data: { name, price, period, description, features, sortOrder, highlighted },
    });
  } else {
    await prisma.pricingPlan.create({
      data: { name, price, period, description, features, sortOrder, highlighted },
    });
  }
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, name);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a plan.");
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) return { error: "Your role cannot edit the media register." };
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 160);
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/") || mime.length < 3) {
    return { error: "Name, a path beginning with /, and a mime type are required." };
  }
  const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", created.id, name);
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "content.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a register row.");
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requireDesk();
  if (!can(actor, "messages.read")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, "Removed a contact message.");
  revalidatePath("/admin/messages");
  redirect("/admin/messages?saved=1");
}
