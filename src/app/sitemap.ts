import type { MetadataRoute } from "next";
import { trainers } from "@/data/trainers";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/personal-trainer/sao-paulo-sp/`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/cadastro/`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacidade/`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/termos/`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    ...trainers.map((trainer) => ({ url: `${base}/profissional/${trainer.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
