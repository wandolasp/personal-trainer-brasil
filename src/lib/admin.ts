import { cookies } from "next/headers";

export async function isAdmin() {
  const expected = process.env.ADMIN_TOKEN;
  const current = (await cookies()).get("ptb_admin")?.value;
  return Boolean(expected && current && current === expected);
}
