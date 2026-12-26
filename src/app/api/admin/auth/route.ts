import { NextResponse } from "next/server";
import { createAdminSession, cookieName, isSameOrigin, safeTokenEqual } from "@/lib/admin";
import { getClientKey, isRateLimited } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  if (isRateLimited(`admin-auth:${getClientKey(request)}`)) return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429 });
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return NextResponse.json({ error: "ADMIN_TOKEN não configurado." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.token !== "string" || !safeTokenEqual(expected, body.token)) return NextResponse.json({ error: "Token administrativo inválido." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  const session = createAdminSession();
  response.cookies.set(cookieName, session.value, session.options);
  return response;
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Origem não autorizada." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", { ...{ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" }, maxAge: 0 });
  return response;
}
