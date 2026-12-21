export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { isCreditPacksEnabled } from "@/lib/feature-flags";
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

  const creditPacksEnabled = isCreditPacksEnabled();

  return (
    <AccountPage
      userName={user.name}
      email={user.email}
      initialPlanTier={user.planTier}
      isGifted={user.isGifted}
      giverDisplayName={user.giverDisplayName}
      checkoutStatus={creditPacksEnabled && checkout === "success" ? ("success" as const) : null}
      creditPacksEnabled={creditPacksEnabled}
    />
  );
}
