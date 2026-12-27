import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databaseDirectory = path.join(process.cwd(), "data");
const databasePath = path.join(databaseDirectory, "personal-trainer-brasil.sqlite");

function addColumnIfMissing(database: Database.Database, table: string, column: string, definition: string) {
  const columns = database.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!columns.some((item) => item.name === column)) database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

export function getDatabase() {
  fs.mkdirSync(databaseDirectory, { recursive: true });
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS professional_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      neighborhood TEXT,
      specialty TEXT NOT NULL,
      cref TEXT,
      consent_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_review',
      contact_public INTEGER NOT NULL DEFAULT 1,
      source_import_record_id INTEGER,
      consent_type TEXT NOT NULL DEFAULT 'professional',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professional_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT '',
      neighborhood TEXT NOT NULL DEFAULT '',
      specialty TEXT NOT NULL,
      goals_json TEXT NOT NULL DEFAULT '[]',
      format TEXT NOT NULL DEFAULT 'A combinar',
      price TEXT NOT NULL DEFAULT 'A combinar',
      rating TEXT NOT NULL DEFAULT '—',
      reviews INTEGER NOT NULL DEFAULT 0,
      initials TEXT NOT NULL,
      tone TEXT NOT NULL DEFAULT 'green',
      cref TEXT NOT NULL DEFAULT 'Informado',
      bio TEXT NOT NULL DEFAULT '',
      availability TEXT NOT NULL DEFAULT 'A confirmar',
      status TEXT NOT NULL DEFAULT 'draft',
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      import_record_id INTEGER,
      claim_status TEXT NOT NULL DEFAULT 'claimed',
      cref_checked_at TEXT,
      cref_source_url TEXT NOT NULL DEFAULT '',
      source_type TEXT NOT NULL DEFAULT 'professional_submission',
      FOREIGN KEY (lead_id) REFERENCES professional_leads(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contact_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_slug TEXT NOT NULL,
      profile_name TEXT NOT NULL,
      student_name TEXT NOT NULL,
      student_email TEXT NOT NULL,
      student_phone TEXT NOT NULL,
      message TEXT NOT NULL,
      consent_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS directory_import_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      source_name TEXT NOT NULL,
      pilot_city TEXT NOT NULL DEFAULT 'São Paulo',
      pilot_state TEXT NOT NULL DEFAULT 'SP',
      pilot_neighborhood TEXT NOT NULL DEFAULT 'Belém',
      imported_count INTEGER NOT NULL DEFAULT 0,
      duplicate_count INTEGER NOT NULL DEFAULT 0,
      authorized_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS directory_import_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id INTEGER NOT NULL,
      source TEXT NOT NULL,
      source_record_id TEXT NOT NULL,
      source_name TEXT NOT NULL,
      source_url TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'São Paulo',
      state TEXT NOT NULL DEFAULT 'SP',
      neighborhood TEXT NOT NULL DEFAULT 'Belém',
      phone TEXT NOT NULL DEFAULT '',
      website TEXT NOT NULL DEFAULT '',
      cref_number TEXT NOT NULL DEFAULT '',
      cref_status TEXT NOT NULL DEFAULT 'not_checked',
      cref_checked_at TEXT,
      cref_source_url TEXT NOT NULL DEFAULT '',
      identity_match_status TEXT NOT NULL DEFAULT 'not_checked',
      claim_status TEXT NOT NULL DEFAULT 'unclaimed',
      claim_confirmed_at TEXT,
      publication_consent_at TEXT,
      notes TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      photo_authorized INTEGER NOT NULL DEFAULT 0,
      specialty TEXT NOT NULL DEFAULT 'Personal trainer',
      publication_status TEXT NOT NULL DEFAULT 'unpublished',
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (batch_id) REFERENCES directory_import_batches(id) ON DELETE RESTRICT,
      UNIQUE (source, source_record_id)
    );

    CREATE TABLE IF NOT EXISTS profile_audit_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      import_record_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      summary TEXT NOT NULL,
      actor TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL,
      FOREIGN KEY (import_record_id) REFERENCES directory_import_records(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS verification_evidence (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      import_record_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      cref_number TEXT NOT NULL DEFAULT '',
      source_url TEXT NOT NULL DEFAULT '',
      checked_at TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (import_record_id) REFERENCES directory_import_records(id) ON DELETE RESTRICT
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_professional_leads_active_email ON professional_leads(email) WHERE status != 'archived';
    CREATE INDEX IF NOT EXISTS idx_professional_leads_status ON professional_leads(status);
    CREATE INDEX IF NOT EXISTS idx_professional_profiles_status ON professional_profiles(status);
    CREATE INDEX IF NOT EXISTS idx_professional_profiles_city ON professional_profiles(city);
    CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON contact_requests(status);
    CREATE INDEX IF NOT EXISTS idx_contact_requests_profile ON contact_requests(profile_slug);
    CREATE INDEX IF NOT EXISTS idx_directory_import_records_location ON directory_import_records(city, neighborhood);
    CREATE INDEX IF NOT EXISTS idx_directory_import_records_review ON directory_import_records(cref_status, claim_status);
    CREATE INDEX IF NOT EXISTS idx_profile_audit_import_record ON profile_audit_events(import_record_id, created_at);
  `);

  addColumnIfMissing(database, "professional_leads", "bio", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(database, "professional_leads", "format", "TEXT NOT NULL DEFAULT 'A combinar'");
  addColumnIfMissing(database, "professional_leads", "price_amount", "INTEGER");
  addColumnIfMissing(database, "professional_leads", "price_period", "TEXT NOT NULL DEFAULT 'sessão'");
  addColumnIfMissing(database, "professional_leads", "availability", "TEXT NOT NULL DEFAULT 'A confirmar'");
  addColumnIfMissing(database, "professional_leads", "photo_url", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(database, "professional_leads", "goals_json", "TEXT NOT NULL DEFAULT '[]'");
  addColumnIfMissing(database, "professional_leads", "whatsapp_opt_in", "INTEGER NOT NULL DEFAULT 0");
  addColumnIfMissing(database, "professional_leads", "contact_public", "INTEGER NOT NULL DEFAULT 1");
  addColumnIfMissing(database, "professional_leads", "source_import_record_id", "INTEGER");
  addColumnIfMissing(database, "professional_leads", "consent_type", "TEXT NOT NULL DEFAULT 'professional'");
  addColumnIfMissing(database, "professional_profiles", "import_record_id", "INTEGER");
  addColumnIfMissing(database, "professional_profiles", "claim_status", "TEXT NOT NULL DEFAULT 'claimed'");
  addColumnIfMissing(database, "professional_profiles", "cref_checked_at", "TEXT");
  addColumnIfMissing(database, "professional_profiles", "cref_source_url", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(database, "professional_profiles", "source_type", "TEXT NOT NULL DEFAULT 'professional_submission'");
  addColumnIfMissing(database, "directory_import_records", "photo_url", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(database, "directory_import_records", "photo_authorized", "INTEGER NOT NULL DEFAULT 0");
  addColumnIfMissing(database, "directory_import_records", "specialty", "TEXT NOT NULL DEFAULT 'Personal trainer'");
  addColumnIfMissing(database, "directory_import_records", "publication_status", "TEXT NOT NULL DEFAULT 'unpublished'");
  addColumnIfMissing(database, "directory_import_records", "published_at", "TEXT");
  addColumnIfMissing(database, "professional_profiles", "photo_url", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(database, "professional_profiles", "price_amount", "INTEGER");
  addColumnIfMissing(database, "professional_profiles", "price_period", "TEXT NOT NULL DEFAULT 'sessão'");
  addColumnIfMissing(database, "professional_profiles", "whatsapp_opt_in", "INTEGER NOT NULL DEFAULT 0");

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_directory_import_records_publication ON directory_import_records(publication_status);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_professional_leads_import_record ON professional_leads(source_import_record_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_professional_profiles_import_record ON professional_profiles(import_record_id);
  `);

  return database;
}

export function getDatabasePath() {
  return databasePath;
}
