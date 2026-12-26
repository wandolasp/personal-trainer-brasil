import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ptb_admin";
const sessionLifetimeSeconds = 60 * 60 * 8;

function getSecret() {
  return process.env.ADMIN_TOKEN || "";
}

function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

function createSession() {
  const payload = `${Date.now() + sessionLifetimeSeconds * 1000}`;
  return `${payload}.${sign(payload)}`;
}

function validSession(session: string | undefined) {
  if (!session || !getSecret()) return false;
  const [expires, signature] = session.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  const expected = sign(expires);
  if (signature.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export function adminCookieOptions() {
  return { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: sessionLifetimeSeconds };
}

export function createAdminSession() {
  return { value: createSession(), options: adminCookieOptions() };
}

export async function isAdmin() {
  const session = (await cookies()).get(cookieName)?.value;
  return validSession(session);
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : new URL(request.url).origin;
    return originUrl.origin === configuredOrigin;
  } catch {
    return false;
  }
}

export function safeTokenEqual(expected: string, received: string) {
  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);
  return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
}

export { cookieName };
