export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import AccountPage from "@/app/components/AccountPage";

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { prisma } = await import("@/lib/prisma");

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
  });
  if (!user) redirect("/api/logout");
  if (!user.emailVerified) redirect("/auth/verify-pending");

  const { checkout } = await searchParams;

  return (
    <AccountPage
      userName={user.name}
      email={user.email}
      initialPlanTier={user.planTier}
      checkoutStatus={checkout === "success" ? ("success" as const) : null}
    />
  );
}
