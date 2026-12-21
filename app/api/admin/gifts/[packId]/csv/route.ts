export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth-guard";
import { escapeCsvCell, formatGiftCode } from "@/lib/gifts";

// Privacy rule: CSV exports codes and status only — never family identity or redemption timestamps.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ packId: string }> },
) {
  const auth = await requireAdminApi(request, false);
  if (auth instanceof NextResponse) return auth;

  const { packId } = await params;
  const id = parseInt(packId, 10);
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid pack id" }, { status: 400 });
  }

  const pack = await prisma.giftPack.findUnique({
    where: { id },
    select: {
      id: true,
      clinicName: true,
      codes: {
        select: {
          code: true,
          giverDisplayName: true,
          status: true,
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!pack) {
    return NextResponse.json({ error: "Pack not found" }, { status: 404 });
  }

  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const header = "code,redeem_url,giver_display_name,status";
  const rows = pack.codes.map((c) =>
    [
      escapeCsvCell(formatGiftCode(c.code)),
      escapeCsvCell(`${appUrl}/gift/${c.code}`),
      escapeCsvCell(c.giverDisplayName),
      escapeCsvCell(c.status),
    ].join(","),
  );

  const csv = [header, ...rows].join("\r\n") + "\r\n";
  const slug = (pack.clinicName ?? `pack-${pack.id}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="shared-leash-gifts-${slug || pack.id}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
