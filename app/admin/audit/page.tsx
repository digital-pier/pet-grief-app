export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import AdminAudit from "@/app/components/AdminAudit";

export default async function AdminAuditPage() {
  await requireAdminPage();

  const [loginEvents, auditLogs] = await Promise.all([
    prisma.loginEvent.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.adminAuditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: { adminUser: { select: { email: true } } },
    }),
  ]);

  return (
    <AdminAudit
      loginEvents={loginEvents.map((ev) => ({
        id: ev.id,
        userName: ev.user.name,
        userEmail: ev.user.email,
        method: ev.method,
        ipAddress: ev.ipAddress,
        createdAt: ev.createdAt.toISOString(),
      }))}
      auditLogs={auditLogs.map((l) => ({
        id: l.id,
        adminEmail: l.adminUser.email,
        action: l.action,
        targetType: l.targetType,
        targetId: l.targetId,
        details: l.details,
        createdAt: l.createdAt.toISOString(),
      }))}
    />
  );
}
