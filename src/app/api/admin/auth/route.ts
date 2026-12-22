import { NextResponse } from "next/server";
import { createAdminSession, cookieName } from "@/lib/admin";

export async function POST(request: Request) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return NextResponse.json({ error: "ADMIN_TOKEN não configurado." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.token !== "string" || body.token !== expected) return NextResponse.json({ error: "Token administrativo inválido." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  const session = createAdminSession();
  response.cookies.set(cookieName, session.value, session.options);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", { ...{ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" }, maxAge: 0 });
  return response;
}
