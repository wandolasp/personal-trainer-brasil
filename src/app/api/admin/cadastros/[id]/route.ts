import { NextResponse } from "next/server";
import { isAdmin, isSameOrigin } from "@/lib/admin";
import { getDatabase } from "@/lib/database";

export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Props) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const rawId = body?.id || (await params).id;
  const id = Number(rawId);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "ID inválido." }, { status: 400 });

  const database = getDatabase();
  try {
    const lead = database.prepare("SELECT id, name, email, phone, city, neighborhood, specialty, cref, status FROM professional_leads WHERE id = ?").get(id);
    if (!lead) return NextResponse.json({ error: "Cadastro não encontrado." }, { status: 404 });
    database.prepare("UPDATE professional_leads SET status = 'archived' WHERE id = ?").run(id);
    database.prepare("UPDATE professional_profiles SET status = 'archived', published_at = NULL, updated_at = ? WHERE lead_id = ?").run(new Date().toISOString(), id);
    return NextResponse.json({ ok: true, lead });
  } finally {
    database.close();
  }
}
