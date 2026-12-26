import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/database";
import { getProfileContact } from "@/lib/directory";
import { getClientKey, isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export async function POST(request: Request) {
  if (isRateLimited(`contato:${getClientKey(request)}`)) return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429 });
  try {
    const body = await request.json();
    if (JSON.stringify(body).length > 20000) return NextResponse.json({ error: "A solicitação excede o tamanho permitido." }, { status: 413 });
    const slug = clean(body.slug);
    const studentName = clean(body.name);
    const studentEmail = clean(body.email).toLowerCase();
    const studentPhone = clean(body.phone);
    const message = clean(body.message);
    const consent = body.consent === true;
    if (!slug) return NextResponse.json({ error: "Perfil não informado." }, { status: 400 });
    if (!studentName || studentName.length < 2) return NextResponse.json({ error: "Informe seu nome." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(studentEmail)) return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    if (!studentPhone || studentPhone.length < 8) return NextResponse.json({ error: "Informe um telefone ou WhatsApp válido." }, { status: 400 });
    if (!message || message.length < 10) return NextResponse.json({ error: "Conte brevemente o que você procura." }, { status: 400 });
    if (!consent) return NextResponse.json({ error: "Autorize o contato para enviar a solicitação." }, { status: 400 });

    const profile = getProfileContact(slug);
    if (!profile) return NextResponse.json({ error: "Perfil não encontrado ou indisponível." }, { status: 404 });
    const createdAt = new Date().toISOString();
    const database = getDatabase();
    try {
      const result = database.prepare(`
        INSERT INTO contact_requests (profile_slug, profile_name, student_name, student_email, student_phone, message, consent_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(slug, profile.name, studentName, studentEmail, studentPhone, message, createdAt, createdAt);
      const digits = profile.phone.replace(/\D/g, "");
      const nationalNumber = digits.startsWith("55") ? digits.slice(2) : digits;
      const whatsappUrl = profile.whatsappOptIn && nationalNumber.length >= 10 ? `https://wa.me/55${nationalNumber}?text=${encodeURIComponent(`Olá, ${profile.name}! Meu nome é ${studentName}. ${message}`)}` : null;
      return NextResponse.json({ id: result.lastInsertRowid.toString(), status: "new", whatsappUrl }, { status: 201 });
    } finally {
      database.close();
    }
  } catch {
    return NextResponse.json({ error: "Não foi possível enviar a solicitação agora." }, { status: 500 });
  }
}
