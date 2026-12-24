import { NextResponse } from "next/server";

import { getDatabase } from "@/lib/database";
import { isAdmin } from "@/lib/admin";
import { getClientKey, isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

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

export async function POST(request: Request) {
  if (isRateLimited(`cadastro:${getClientKey(request)}`)) return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429 });
  try {
    const body = await request.json();
    if (JSON.stringify(body).length > 20_000) return NextResponse.json({ error: "O cadastro excede o tamanho permitido." }, { status: 413 });
    if (body.website) return NextResponse.json({ id: "accepted", status: "pending_review" }, { status: 201 });
    const name = clean(body.name);
    const email = clean(body.email).toLowerCase();
    const phone = clean(body.phone);
    const city = clean(body.city);
    const neighborhood = clean(body.neighborhood);
    const specialty = clean(body.specialty);
    const cref = clean(body.cref);
    const consent = body.consent === true;

    if (!name || name.length < 2) return NextResponse.json({ error: "Informe seu nome." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    if (!phone || phone.length < 8) return NextResponse.json({ error: "Informe um telefone válido." }, { status: 400 });
    if (!city) return NextResponse.json({ error: "Informe sua cidade." }, { status: 400 });
    if (!specialty) return NextResponse.json({ error: "Informe sua principal especialidade." }, { status: 400 });
    if (!consent) return NextResponse.json({ error: "A autorização de uso dos dados é necessária." }, { status: 400 });

    const database = getDatabase();
    try {
      const existing = database.prepare("SELECT id FROM professional_leads WHERE email = ? AND status != 'archived'").get(email);
      if (existing) return NextResponse.json({ error: "Já recebemos um cadastro com este e-mail." }, { status: 409 });
      const createdAt = new Date().toISOString();
      const result = database.prepare(`INSERT INTO professional_leads (name, email, phone, city, neighborhood, specialty, cref, consent_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(name, email, phone, city, neighborhood, specialty, cref, createdAt, createdAt);
      return NextResponse.json({ id: result.lastInsertRowid.toString(), status: "pending_review" }, { status: 201 });
    } finally {
      database.close();
    }
  } catch {
    return NextResponse.json({ error: "Não foi possível receber o cadastro agora." }, { status: 500 });
  }
}
