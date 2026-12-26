import { NextResponse } from "next/server";
import { isAdmin, isSameOrigin } from "@/lib/admin";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const database = getDatabase();
  try {
    const requests = database.prepare(`
      SELECT id, profile_slug, profile_name, student_name, student_email, student_phone,
        message, status, created_at
      FROM contact_requests
      ORDER BY id DESC
    `).all();
    return NextResponse.json({ requests });
  } finally {
    database.close();
  }
}
