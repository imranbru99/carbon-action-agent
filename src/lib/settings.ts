import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function actionsEnabled() {
  return (await getSetting("actionsEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail] = await Promise.all([
    getSetting("companyName", "Low Watt Week"),
    getSetting("supportEmail", "hello@lowwatt.test"),
  ]);
  return { companyName, supportEmail };
}
