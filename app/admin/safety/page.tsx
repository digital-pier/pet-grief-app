export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import AdminSafety from "@/app/components/AdminSafety";

export default async function AdminSafetyPage() {
  await requireAdminPage();

  const [flags, crisisUsers] = await Promise.all([
    prisma.outputFlag.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { email: true } } },
    }),
    prisma.user.findMany({
      where: { deletedAt: null, crisisSignal: true },
      orderBy: [{ crisisSignalAt: { sort: "desc", nulls: "last" } }],
      select: {
        id: true,
        name: true,
        email: true,
        crisisSignalAt: true,
        crisisSignalKeyword: true,
        crisisSignalExcerpt: true,
      },
    }),
  ]);

  return (
    <AdminSafety
      outputFlags={flags.map((f) => ({
        id: f.id,
        requestId: f.requestId,
        userEmail: f.user.email,
        flags: f.flags,
        outputExcerpt: f.outputExcerpt,
        createdAt: f.createdAt.toISOString(),
      }))}
      crisisUsers={crisisUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        crisisSignalAt: u.crisisSignalAt?.toISOString() ?? null,
        crisisSignalKeyword: u.crisisSignalKeyword,
        crisisSignalExcerpt: u.crisisSignalExcerpt,
      }))}
    />
  );
}
