import { deleteSession } from "@/lib/session";
import { deleteAdminVerification } from "@/lib/admin-session";
import { redirect } from "next/navigation";

export async function GET() {
  await deleteSession();
  await deleteAdminVerification();
  redirect("/login");
}
