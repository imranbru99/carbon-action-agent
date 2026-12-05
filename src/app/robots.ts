import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/ledger", "/entries", "/admin", "/api/", "/profile", "/export", "/actions", "/notifications"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
