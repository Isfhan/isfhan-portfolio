import type { MetadataRoute } from "next";
import { APPS } from "@/lib/apps";
import { SITE_URL } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...APPS.map((a) => ({
      url: `${SITE_URL}/${a.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: a.id === "about" || a.id === "burger-api" ? 0.9 : 0.6,
    })),
  ];
}
