export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import { formatGiftCode } from "@/lib/gifts";
import AdminGiftPackDetail from "@/app/components/AdminGiftPackDetail";

export default async function AdminGiftPackDetailPage({
  params,
}: {
  params: Promise<{ packId: string }>;
}) {
  await requireAdminPage();

  const { packId } = await params;
  const id = parseInt(packId, 10);
  if (isNaN(id)) notFound();

  // Privacy rule: never select redeemedByUserId, user info, or redeemedAt.
  const pack = await prisma.giftPack.findUnique({
    where: { id },
    select: {
      id: true,
      source: true,
      clinicName: true,
      buyerName: true,
      createdAt: true,
      codes: {
        select: {
          id: true,
          code: true,
          giverDisplayName: true,
          status: true,
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!pack) notFound();

  let redeemed = 0;
  let available = 0;
  let voided = 0;
  for (const c of pack.codes) {
    if (c.status === "REDEEMED") redeemed++;
    else if (c.status === "VOID") voided++;
    else available++;
  }

  return (
    <AdminGiftPackDetail
      packId={pack.id}
      label={pack.clinicName ?? pack.buyerName ?? `Pack #${pack.id}`}
      source={pack.source}
      createdAt={pack.createdAt.toISOString()}
      counts={{
        issued: pack.codes.length,
        redeemed,
        available,
        voided,
      }}
      codes={pack.codes.map((c) => ({
        id: c.id,
        formattedCode: formatGiftCode(c.code),
        giverDisplayName: c.giverDisplayName,
        status: c.status,
      }))}
    />
  );
}
