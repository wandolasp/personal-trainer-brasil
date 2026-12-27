import { cities } from "@/data/places";
import { trainers as demoTrainers, type Trainer } from "@/data/trainers";
import { getDatabase } from "@/lib/database";
import { canPublishImportedRecord } from "@/lib/directory-imports";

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
  price_amount: number | null;
  price_period: string;
  rating: string;
  reviews: number;
  initials: string;
  tone: "coral" | "blue" | "green";
  availability: string;
  bio: string;
  photo_url: string;
  whatsapp_opt_in: number;
  claim_status: "unclaimed" | "claim_pending" | "claimed";
  cref_checked_at: string | null;
  cref_source_url: string;
  source_type: "professional_submission" | "authorized_import";
  cref: string;
};

export type ProfileContact = {
  slug: string;
  name: string;
  phone: string;
  whatsappOptIn: boolean;
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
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
    price: profile.price_amount ? `A partir de R$ ${profile.price_amount}` : profile.price,
    priceAmount: profile.price_amount || undefined,
    pricePeriod: profile.price_period,
    rating: profile.rating,
    reviews: profile.reviews,
    initials: profile.initials,
    photoUrl: profile.photo_url || undefined,
    tone: profile.tone,
    cref: profile.cref === "Verificado" ? "Verificado" : profile.cref === "Não informado" ? "Não informado" : profile.cref === "Não conferido" ? "Não conferido" : "Informado",
    bio: profile.bio,
    availability: profile.availability,
    claimStatus: profile.claim_status,
    crefCheckedAt: profile.cref_checked_at || undefined,
    crefSourceUrl: profile.cref_source_url || undefined,
    sourceType: profile.source_type,
  };
}

function readPublishedProfiles(database: DatabaseConnection) {
  return database.prepare(`
    SELECT id, lead_id, slug, name, city, state, neighborhood, specialty, goals_json,
      format, price, price_amount, price_period, rating, reviews, initials, tone,
      cref, bio, availability, photo_url, whatsapp_opt_in, claim_status,
      cref_checked_at, cref_source_url, source_type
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

export function getProfileContact(slug: string): ProfileContact | null {
  const database = getDatabase();
  try {
    const profile = database.prepare(`
      SELECT p.slug, p.name, l.phone, p.whatsapp_opt_in
      FROM professional_profiles p
      JOIN professional_leads l ON l.id = p.lead_id
      WHERE p.slug = ? AND p.status = 'published' AND l.contact_public = 1
    `).get(slug) as { slug: string; name: string; phone: string; whatsapp_opt_in: number } | undefined;
    if (!profile) return null;
    return { slug: profile.slug, name: profile.name, phone: profile.phone, whatsappOptIn: Boolean(profile.whatsapp_opt_in) };
  } finally {
    database.close();
  }
}

export function publishImportedProfile(database: DatabaseConnection, importRecordId: number) {
  const record = database.prepare(`
    SELECT * FROM directory_import_records
    WHERE id = ?
  `).get(importRecordId) as Record<string, unknown> | undefined;
  if (!record) return { error: "Registro do piloto não encontrado." } as const;
  if (!canPublishImportedRecord({ publicationConfirmed: record.publication_status === "published" })) {
    return { error: "A publicação precisa ser confirmada pelo administrador." } as const;
  }
  const now = new Date().toISOString();
  const claimStatus = record.claim_status === "claimed" ? "claimed" : "unclaimed";
  const existingLead = database.prepare("SELECT id FROM professional_leads WHERE source_import_record_id = ?").get(importRecordId) as { id: number } | undefined;
  const leadId = existingLead?.id || Number(database.prepare(`
    INSERT INTO professional_leads (
      name, email, phone, city, neighborhood, specialty, cref, consent_at, status,
      contact_public, source_import_record_id, consent_type, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved', 0, ?, 'directory_import', ?)
  `).run(record.name, `import-${importRecordId}@internal.invalid`, record.phone || "", record.city, record.neighborhood, record.specialty || "Personal trainer", record.cref_number, now, importRecordId, now).lastInsertRowid);
  const current = database.prepare("SELECT slug FROM professional_profiles WHERE import_record_id = ?").get(importRecordId) as { slug: string } | undefined;
  const slug = current?.slug || uniqueProfileSlug(database, slugify(String(record.name)));
  const profile = {
    leadId, importRecordId, slug, name: record.name, city: record.city, state: record.state,
    neighborhood: record.neighborhood, specialty: record.specialty || "Personal trainer",
    goalsJson: JSON.stringify([record.specialty || "Personal trainer"]), initials: initials(String(record.name)),
    tone: toneFor(importRecordId), cref: record.cref_status === "active" ? "Verificado" : "Não conferido", crefCheckedAt: record.cref_checked_at,
    crefSourceUrl: record.cref_source_url, claimStatus,
    bio: "Perfil encontrado em fonte autorizada. As informações são mínimas enquanto aguardamos a confirmação do profissional.",
    format: "A confirmar", price: "A combinar", priceAmount: null, pricePeriod: "sessão",
    availability: "A confirmar", photoUrl: record.photo_authorized ? String(record.photo_url || "") : "", whatsappOptIn: 0, publishedAt: now, updatedAt: now,
  };
  if (current) {
    database.prepare(`
      UPDATE professional_profiles SET status = 'published', published_at = @publishedAt,
        updated_at = @updatedAt, cref = @cref, cref_checked_at = @crefCheckedAt,
        cref_source_url = @crefSourceUrl, claim_status = @claimStatus, photo_url = @photoUrl,
        name = @name, bio = @bio
      WHERE import_record_id = @importRecordId
    `).run(profile);
  } else {
    database.prepare(`
      INSERT INTO professional_profiles (
        lead_id, slug, name, city, state, neighborhood, specialty, goals_json, format, price,
        price_amount, price_period, initials, tone, cref, bio, availability, photo_url,
        whatsapp_opt_in, status, published_at, created_at, updated_at, import_record_id,
        claim_status, cref_checked_at, cref_source_url, source_type
      ) VALUES (@leadId, @slug, @name, @city, @state, @neighborhood, @specialty, @goalsJson,
        @format, @price, @priceAmount, @pricePeriod, @initials, @tone, @cref, @bio,
        @availability, @photoUrl, @whatsappOptIn, 'published', @publishedAt, @updatedAt,
        @updatedAt, @importRecordId, @claimStatus, @crefCheckedAt, @crefSourceUrl, 'authorized_import')
    `).run(profile);
  }
  database.prepare("UPDATE professional_leads SET contact_public = ? WHERE source_import_record_id = ?").run(claimStatus === "claimed" ? 1 : 0, importRecordId);
  database.prepare("UPDATE directory_import_records SET publication_status = 'published', published_at = ?, publication_consent_at = ? WHERE id = ?").run(now, now, importRecordId);
  database.prepare("INSERT INTO profile_audit_events (import_record_id, event_type, summary, actor, created_at) VALUES (?, 'published', ?, 'admin', ?)").run(importRecordId, "Publicado como perfil mínimo após confirmação administrativa; CREF e identidade permanecem exibidos em seus estados próprios; contato bloqueado até reivindicação.", now);
  return database.prepare("SELECT slug, status, published_at FROM professional_profiles WHERE import_record_id = ?").get(importRecordId);
}

export function publishLeadProfile(database: DatabaseConnection, leadId: number, status: string) {
  const lead = database.prepare(`
    SELECT id, name, city, neighborhood, specialty, cref, bio, format, price_amount,
      price_period, availability, photo_url, goals_json, whatsapp_opt_in
    FROM professional_leads
    WHERE id = ?
  `).get(leadId) as (LeadRecord & { bio: string; format: string; price_amount: number | null; price_period: string; availability: string; photo_url: string; goals_json: string; whatsapp_opt_in: number }) | undefined;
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
    goalsJson: lead.goals_json || JSON.stringify([lead.specialty]),
    initials: initials(lead.name),
    tone: toneFor(lead.id),
    cref: lead.cref ? "Informado" : "Não informado",
    bio: lead.bio || `Perfil publicado a partir das informações enviadas por ${lead.name}. Converse sobre sua rotina, objetivo e condições de atendimento antes de começar.`,
    format: lead.format || "A combinar",
    price: lead.price_amount ? `A partir de R$ ${lead.price_amount}` : "A combinar",
    priceAmount: lead.price_amount,
    pricePeriod: lead.price_period || "sessão",
    availability: lead.availability || "A confirmar",
    photoUrl: lead.photo_url || "",
    whatsappOptIn: lead.whatsapp_opt_in ? 1 : 0,
    publishedAt,
    now,
    status: nextStatus,
  };

  database.prepare(`
    INSERT INTO professional_profiles (
      lead_id, slug, name, city, state, neighborhood, specialty, goals_json,
      format, price, price_amount, price_period, initials, tone, cref, bio,
      availability, photo_url, whatsapp_opt_in, status, published_at, created_at, updated_at
    ) VALUES (@leadId, @slug, @name, @city, @state, @neighborhood, @specialty, @goalsJson,
      @format, @price, @priceAmount, @pricePeriod, @initials, @tone, @cref, @bio,
      @availability, @photoUrl, @whatsappOptIn, @status, @publishedAt, @now, @now)
    ON CONFLICT(lead_id) DO UPDATE SET
      name = excluded.name,
      city = excluded.city,
      state = excluded.state,
      neighborhood = excluded.neighborhood,
      specialty = excluded.specialty,
      goals_json = excluded.goals_json,
      format = excluded.format,
      price = excluded.price,
      price_amount = excluded.price_amount,
      price_period = excluded.price_period,
      initials = excluded.initials,
      tone = excluded.tone,
      cref = excluded.cref,
      bio = excluded.bio,
      availability = excluded.availability,
      photo_url = excluded.photo_url,
      whatsapp_opt_in = excluded.whatsapp_opt_in,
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
