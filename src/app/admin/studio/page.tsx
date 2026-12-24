import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import StudioShell from "./StudioShell";

export default async function StudioPage() {
  if (!(await isAdmin())) redirect("/admin");
  return <StudioShell />;
}
