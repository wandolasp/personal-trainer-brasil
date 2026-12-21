import { NextResponse } from "next/server";
import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
const databasePath = path.join(process.cwd(), "data", "personal-trainer-brasil.sqlite");

function getDatabase() {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.exec(`CREATE TABLE IF NOT EXISTS professional_leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
    city TEXT NOT NULL, neighborhood TEXT, specialty TEXT NOT NULL, cref TEXT, consent_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_review', created_at TEXT NOT NULL
  )`);
  return database;
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  const database = getDatabase();
  const lead = database.prepare("SELECT id, name, email, phone, city, neighborhood, specialty, cref, status FROM professional_leads WHERE id = ?").get(id);
  if (!lead) { database.close(); return NextResponse.json({ error: "Cadastro não encontrado." }, { status: 404 }); }
  database.prepare("UPDATE professional_leads SET status = 'archived' WHERE id = ?").run(id);
  database.close();
  return NextResponse.json({ ok: true, lead });
}
