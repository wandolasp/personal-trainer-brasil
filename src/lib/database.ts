import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databaseDirectory = path.join(process.cwd(), "data");
const databasePath = path.join(databaseDirectory, "personal-trainer-brasil.sqlite");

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
      FOREIGN KEY (lead_id) REFERENCES professional_leads(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_professional_leads_status ON professional_leads(status);
    CREATE INDEX IF NOT EXISTS idx_professional_profiles_status ON professional_profiles(status);
    CREATE INDEX IF NOT EXISTS idx_professional_profiles_city ON professional_profiles(city);
  `);
  return database;
}

export function getDatabasePath() {
  return databasePath;
}
