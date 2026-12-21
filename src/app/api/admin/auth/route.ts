import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return NextResponse.json({ error: "ADMIN_TOKEN não configurado." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body || body.token !== expected) return NextResponse.json({ error: "Token administrativo inválido." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set("ptb_admin", expected, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("ptb_admin");
  return response;
}

export async function isAdmin() {
  const expected = process.env.ADMIN_TOKEN;
  const current = (await cookies()).get("ptb_admin")?.value;
  return Boolean(expected && current && current === expected);
}
