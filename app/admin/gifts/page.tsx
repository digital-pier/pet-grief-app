export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import AdminGifts, { type GiftPackSummary } from "@/app/components/AdminGifts";

export default async function AdminGiftsPage() {
  await requireAdminPage();

  // Privacy rule: select aggregate code status only — never redeemedByUserId or user info.
  const packs = await prisma.giftPack.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      source: true,
      clinicName: true,
      buyerName: true,
      quantity: true,
      createdAt: true,
      codes: {
        select: { status: true },
      },
    },
  });

  const summaries: GiftPackSummary[] = packs.map((p) => {
    let redeemed = 0;
    let available = 0;
    let voided = 0;
    for (const c of p.codes) {
      if (c.status === "REDEEMED") redeemed++;
      else if (c.status === "VOID") voided++;
      else available++;
    }
    return {
      id: p.id,
      source: p.source,
      label: p.clinicName ?? p.buyerName ?? `Pack #${p.id}`,
      createdAt: p.createdAt.toISOString(),
      issued: p.codes.length,
      redeemed,
      available,
      voided,
    };
  });

  return <AdminGifts packs={summaries} />;
}
