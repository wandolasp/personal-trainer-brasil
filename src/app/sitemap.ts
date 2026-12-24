import type { MetadataRoute } from "next";
import { cities, specialties } from "@/data/places";
import { getPublishedTrainers } from "@/lib/directory";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const trainers = getPublishedTrainers();
  const cityUrls = cities.flatMap((city) => {
    const cityTrainers = trainers.filter((trainer) => trainer.city === city.name);
    return [
      ...(cityTrainers.length ? [{ url: `${base}/personal-trainer/${city.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 }] : []),
      ...city.neighborhoods.filter((neighborhood) => cityTrainers.some((trainer) => trainer.neighborhood === neighborhood.name)).map((neighborhood) => ({ url: `${base}/personal-trainer/${city.slug}/${neighborhood.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.6 })),
    ];
  });
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/personal-trainer/`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/cadastro/`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/criterios/`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/privacidade/`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/termos/`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    ...cityUrls,
    ...specialties.map((specialty) => ({ url: `${base}/especialidades/${specialty.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...trainers.map((trainer) => ({ url: `${base}/profissional/${trainer.slug}/`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
