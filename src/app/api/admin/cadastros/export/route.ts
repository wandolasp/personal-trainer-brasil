import { NextResponse } from "next/server";
import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
const databasePath = path.join(process.cwd(), "data", "personal-trainer-brasil.sqlite");

function getDatabase() {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new Database(databasePath, { readonly: true });
  return database;
}

function escapeCsv(value: unknown) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!fs.existsSync(databasePath)) return new NextResponse("", { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8" } });
  const database = getDatabase();
  const leads = database.prepare("SELECT id, name, email, phone, city, neighborhood, specialty, cref, status, consent_at, created_at FROM professional_leads ORDER BY id DESC").all() as Record<string, unknown>[];
  database.close();
  const columns = ["id", "name", "email", "phone", "city", "neighborhood", "specialty", "cref", "status", "consent_at", "created_at"];
  const csv = [columns.join(","), ...leads.map((lead) => columns.map((column) => escapeCsv(lead[column])).join(","))].join("\r\n");
  return new NextResponse(`\uFEFF${csv}`, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="cadastros-personal-trainer.csv"`, "Cache-Control": "no-store" } });
}
