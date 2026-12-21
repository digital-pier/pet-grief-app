export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import { formatGiftCode } from "@/lib/gifts";
import PrintButton from "./PrintButton";

export default async function AdminGiftPackPrintPage({
  params,
}: {
  params: Promise<{ packId: string }>;
}) {
  await requireAdminPage();

  const { packId } = await params;
  const id = parseInt(packId, 10);
  if (isNaN(id)) notFound();

  const pack = await prisma.giftPack.findUnique({
    where: { id },
    select: {
      id: true,
      clinicName: true,
      buyerName: true,
      codes: {
        where: { status: "UNREDEEMED" },
        select: {
          id: true,
          code: true,
          giverDisplayName: true,
          giverNote: true,
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!pack) notFound();

  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const displayHost = appUrl.replace(/^https?:\/\//, "");

  const cards = await Promise.all(
    pack.codes.map(async (c) => {
      const redeemUrl = `${appUrl}/gift/${c.code}`;
      const qrDataUrl = await QRCode.toDataURL(redeemUrl, {
        width: 160,
        margin: 1,
        color: { dark: "#451a03", light: "#ffffff" },
      });
      return {
        id: c.id,
        formattedCode: formatGiftCode(c.code),
        giverDisplayName: c.giverDisplayName,
        giverNote: c.giverNote,
        redeemUrl,
        qrDataUrl,
      };
    }),
  );

  const label = pack.clinicName ?? pack.buyerName ?? `Pack #${pack.id}`;

  return (
    <div className="min-h-screen bg-[#fdf6ee] print:bg-white p-6 print:p-0">
      <div className="max-w-5xl mx-auto mb-6 flex items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-amber-950">{label} — Printable Gift Cards</h1>
          <p className="text-xs text-amber-700">
            Showing {cards.length} unused {cards.length === 1 ? "code" : "codes"}. Each card
            includes a unique QR link to Shared Leash.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/gifts/${pack.id}`}
            className="rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-900 text-sm font-medium px-4 py-2 transition-colors"
          >
            Back to pack
          </Link>
          <PrintButton />
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-amber-100 p-8 text-center text-sm text-amber-800">
          There are no unused codes remaining in this pack to print.
        </div>
      ) : (
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 print:gap-3">
          {cards.map((card) => (
            <article
              key={card.id}
              className="bg-white border border-amber-200 rounded-2xl p-5 flex items-center gap-4 break-inside-avoid print:border-amber-300 print:rounded-xl"
            >
              <div className="flex-shrink-0 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.qrDataUrl}
                  alt={`QR code for gift ${card.formattedCode}`}
                  width={116}
                  height={116}
                  className="rounded-lg border border-amber-100"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-700">
                  Shared Leash · Gift of Support
                </div>
                <h2 className="text-sm font-bold text-amber-950 leading-snug">
                  From {card.giverDisplayName}
                </h2>
                {card.giverNote && (
                  <p className="text-xs text-amber-800 italic leading-snug line-clamp-2">
                    &ldquo;{card.giverNote}&rdquo;
                  </p>
                )}
                <p className="text-[11px] text-amber-800 leading-snug">
                  A private, compassionate <strong>AI companion</strong> for pet loss grief — free
                  to you, always confidential.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="text-amber-700">Code:</span>
                  <span className="font-mono font-bold text-amber-950 tracking-wider">
                    {card.formattedCode}
                  </span>
                </div>
                <div className="text-[10px] text-amber-600 break-all">
                  Scan QR or visit {displayHost}/gift
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
