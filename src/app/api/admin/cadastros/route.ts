import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getDatabase } from "@/lib/database";
import { publishLeadProfile } from "@/lib/directory";
import { isSameOrigin } from "@/lib/admin";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const database = getDatabase();
  try {
    const leads = database.prepare(`
      SELECT l.id, l.name, l.email, l.phone, l.city, l.neighborhood, l.specialty, l.cref,
        l.status, l.created_at, p.slug AS profile_slug, p.status AS profile_status,
        p.published_at
      FROM professional_leads l
      LEFT JOIN professional_profiles p ON p.lead_id = l.id
      ORDER BY l.id DESC
    `).all();
    return NextResponse.json({ leads });
  } finally {
    database.close();
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = body?.status;
  const allowed = ["pending_review", "approved", "rejected", "archived"];
  if (!Number.isInteger(id) || !allowed.includes(status)) return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });

  const database = getDatabase();
  try {
    const update = database.transaction(() => {
      const result = database.prepare("UPDATE professional_leads SET status = ? WHERE id = ?").run(status, id);
      if (!result.changes) return null;
      const profile = publishLeadProfile(database, id, status);
      return { result, profile };
    })();
    if (!update) return NextResponse.json({ error: "Cadastro não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, profile: update.profile });
  } finally {
    database.close();
  }
}
