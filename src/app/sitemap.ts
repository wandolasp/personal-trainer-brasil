import type { MetadataRoute } from "next";
import { trainers } from "@/data/trainers";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/personal-trainer/sao-paulo-sp/`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    ...trainers.map((trainer) => ({ url: `${base}/profissional/${trainer.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
