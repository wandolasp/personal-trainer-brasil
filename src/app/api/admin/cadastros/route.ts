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

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const database = getDatabase();
  const leads = database.prepare("SELECT id, name, email, phone, city, neighborhood, specialty, cref, status, created_at FROM professional_leads ORDER BY id DESC").all();
  database.close();
  return NextResponse.json({ leads });
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = body?.status;
  const allowed = ["pending_review", "approved", "rejected", "archived"];
  if (!Number.isInteger(id) || !allowed.includes(status)) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  const database = getDatabase();
  const result = database.prepare("UPDATE professional_leads SET status = ? WHERE id = ?").run(status, id);
  database.close();
  if (!result.changes) return NextResponse.json({ error: "Cadastro não encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
