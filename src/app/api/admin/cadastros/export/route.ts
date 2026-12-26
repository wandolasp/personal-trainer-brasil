import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getDatabase, getDatabasePath } from "@/lib/database";
import fs from "node:fs";

export const runtime = "nodejs";
const columns = ["id", "name", "email", "phone", "city", "neighborhood", "specialty", "cref", "status", "consent_at", "created_at"];

function escapeCsv(value: unknown) {
  const text = String(value ?? "");
  const safeText = /^[=+\-@]/.test(text.trimStart()) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!fs.existsSync(getDatabasePath())) return new NextResponse("", { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8" } });
  const database = getDatabase();
  try {
    const leads = database.prepare("SELECT id, name, email, phone, city, neighborhood, specialty, cref, status, consent_at, created_at FROM professional_leads ORDER BY id DESC").all() as Record<string, unknown>[];
    const csv = [columns.join(","), ...leads.map((lead) => columns.map((column) => escapeCsv(lead[column])).join(","))].join("\r\n");
    return new NextResponse(`\uFEFF${csv}`, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=\"cadastros-personal-trainer.csv\"", "Cache-Control": "no-store" } });
  } finally {
    database.close();
  }
}
