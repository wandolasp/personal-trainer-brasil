import { cities } from "@/data/places";
import { trainers as demoTrainers, type Trainer } from "@/data/trainers";
import { getDatabase } from "@/lib/database";

type DatabaseConnection = ReturnType<typeof getDatabase>;
type LeadRecord = {
  id: number;
  name: string;
  city: string;
  neighborhood: string | null;
  specialty: string;
  cref: string | null;
};
type ProfileRecord = LeadRecord & {
  slug: string;
  state: string;
  goals_json: string;
  format: string;
  price: string;
  rating: string;
  reviews: number;
  initials: string;
  tone: "coral" | "blue" | "green";
  availability: string;
  bio: string;
  cref: string;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function slugify(value: string) {
  return normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "PT";
}

function toneFor(id: number): "coral" | "blue" | "green" {
  return (["coral", "blue", "green"] as const)[id % 3];
}

function cityState(city: string) {
  return cities.find((item) => normalize(item.name) === normalize(city))?.state || "";
}

function parseGoals(value: string, specialty: string) {
  try {
    const goals = JSON.parse(value) as unknown;
    if (Array.isArray(goals) && goals.every((goal) => typeof goal === "string")) return goals;
  } catch {
    // Fall back to the submitted specialty when older rows have invalid JSON.
  }
  return [specialty];
}

function toTrainer(profile: ProfileRecord): Trainer {
  return {
    slug: profile.slug,
    name: profile.name,
    city: profile.city,
    state: profile.state,
    neighborhood: profile.neighborhood || "",
    specialty: profile.specialty,
    goals: parseGoals(profile.goals_json, profile.specialty),
    format: profile.format,
    price: profile.price,
    rating: profile.rating,
    reviews: profile.reviews,
    initials: profile.initials,
    tone: profile.tone,
    cref: profile.cref === "Verificado" ? "Verificado" : "Informado",
    bio: profile.bio,
    availability: profile.availability,
  };
}

function readPublishedProfiles(database: DatabaseConnection) {
  return database.prepare(`
    SELECT id, lead_id, slug, name, city, state, neighborhood, specialty, goals_json,
      format, price, rating, reviews, initials, tone, cref, bio, availability
    FROM professional_profiles
    WHERE status = 'published'
    ORDER BY published_at DESC, id DESC
  `).all() as ProfileRecord[];
}

export function getPublishedTrainers(): Trainer[] {
  const database = getDatabase();
  try {
    const published = readPublishedProfiles(database).map(toTrainer);
    const publishedSlugs = new Set(published.map((trainer) => trainer.slug));
    return [...published, ...demoTrainers.filter((trainer) => !publishedSlugs.has(trainer.slug))];
  } finally {
    database.close();
  }
}

export function getTrainer(slug: string) {
  return getPublishedTrainers().find((trainer) => trainer.slug === slug);
}

export function getCityTrainers(city: string) {
  return getPublishedTrainers().filter((trainer) => normalize(trainer.city) === normalize(city));
}

export function publishLeadProfile(database: DatabaseConnection, leadId: number, status: string) {
  const lead = database.prepare(`
    SELECT id, name, city, neighborhood, specialty, cref
    FROM professional_leads
    WHERE id = ?
  `).get(leadId) as LeadRecord | undefined;
  if (!lead) return null;

  const now = new Date().toISOString();
  const nextStatus = status === "approved" ? "published" : status === "archived" ? "archived" : "draft";
  const publishedAt = nextStatus === "published" ? now : null;
  const current = database.prepare("SELECT slug FROM professional_profiles WHERE lead_id = ?").get(leadId) as { slug: string } | undefined;
  const slug = current?.slug || uniqueProfileSlug(database, slugify(lead.name));
  const state = cityState(lead.city);
  const profile = {
    leadId,
    slug,
    name: lead.name,
    city: lead.city,
    state,
    neighborhood: lead.neighborhood || "",
    specialty: lead.specialty,
    goalsJson: JSON.stringify([lead.specialty]),
    initials: initials(lead.name),
    tone: toneFor(lead.id),
    cref: lead.cref ? "Informado" : "Informado",
    bio: `Perfil publicado a partir das informações enviadas por ${lead.name}. Converse sobre sua rotina, objetivo e condições de atendimento antes de começar.`,
    publishedAt,
    now,
    status: nextStatus,
  };

  database.prepare(`
    INSERT INTO professional_profiles (
      lead_id, slug, name, city, state, neighborhood, specialty, goals_json,
      initials, tone, cref, bio, status, published_at, created_at, updated_at
    ) VALUES (@leadId, @slug, @name, @city, @state, @neighborhood, @specialty, @goalsJson,
      @initials, @tone, @cref, @bio, @status, @publishedAt, @now, @now)
    ON CONFLICT(lead_id) DO UPDATE SET
      name = excluded.name,
      city = excluded.city,
      state = excluded.state,
      neighborhood = excluded.neighborhood,
      specialty = excluded.specialty,
      goals_json = excluded.goals_json,
      initials = excluded.initials,
      tone = excluded.tone,
      cref = excluded.cref,
      bio = excluded.bio,
      status = excluded.status,
      published_at = excluded.published_at,
      updated_at = excluded.updated_at
  `).run(profile);

  return database.prepare("SELECT slug, status, published_at FROM professional_profiles WHERE lead_id = ?").get(leadId);
}

function uniqueProfileSlug(database: DatabaseConnection, baseSlug: string) {
  const safeBase = baseSlug || "personal-trainer";
  let slug = safeBase;
  let suffix = 2;
  while (database.prepare("SELECT 1 FROM professional_profiles WHERE slug = ?").get(slug)) {
    slug = `${safeBase}-${suffix}`;
    suffix += 1;
  }
  return slug;
}
