export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import AdminPanel, { type AdminUserRow, type AdminKpis } from "@/app/components/AdminPanel";

export default async function Admin() {
  await requireAdminPage();

  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Privacy note: we select isGifted (boolean) only — never linking clinic/giver codes.
  const [users, recentOutputFlagsCount] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        emailVerified: true,
        approvedAt: true,
        lastLoginAt: true,
        lastActiveAt: true,
        lockedUntil: true,
        failedLoginAttempts: true,
        planTier: true,
        isGifted: true,
        monthlyChatsUsed: true,
        crisisSignal: true,
        crisisSignalAt: true,
        crisisSignalKeyword: true,
        crisisSignalExcerpt: true,
        isAdmin: true,
      },
      orderBy: [{ lastActiveAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    }),
    prisma.outputFlag.count({
      where: { createdAt: { gte: monthAgo } },
    }),
  ]);

  let active24h = 0;
  let active7d = 0;
  let totalMonthlyMessages = 0;
  let crisisUsersCount = 0;
  let giftedUsersCount = 0;
  let pendingApprovalCount = 0;

  for (const u of users) {
    const lastSeen = u.lastActiveAt ?? u.lastLoginAt;
    if (lastSeen && lastSeen >= dayAgo) active24h++;
    if (lastSeen && lastSeen >= weekAgo) active7d++;
    totalMonthlyMessages += u.monthlyChatsUsed;
    if (u.crisisSignal) crisisUsersCount++;
    if (u.isGifted) giftedUsersCount++;
    if (!u.isAdmin && !u.approvedAt) pendingApprovalCount++;
  }

  const rows: AdminUserRow[] = users.map((u) => {
    const lastSeen = u.lastActiveAt ?? u.lastLoginAt;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      createdAt: u.createdAt.toISOString(),
      emailVerified: u.emailVerified?.toISOString() ?? null,
      approvedAt: u.approvedAt?.toISOString() ?? null,
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      lastActiveAt: u.lastActiveAt?.toISOString() ?? null,
      isActive24h: Boolean(lastSeen && lastSeen >= dayAgo),
      isLocked: Boolean(u.lockedUntil && u.lockedUntil > now),
      lockedUntil: u.lockedUntil?.toISOString() ?? null,
      planTier: u.planTier,
      isGifted: u.isGifted,
      monthlyChatsUsed: u.monthlyChatsUsed,
      crisisSignal: u.crisisSignal,
      crisisSignalAt: u.crisisSignalAt?.toISOString() ?? null,
      crisisSignalKeyword: u.crisisSignalKeyword,
      crisisSignalExcerpt: u.crisisSignalExcerpt,
      isAdmin: u.isAdmin,
    };
  });

  const kpis: AdminKpis = {
    totalUsers: users.length,
    pendingApproval: pendingApprovalCount,
    active24h,
    active7d,
    giftedUsers: giftedUsersCount,
    monthlyMessages: totalMonthlyMessages,
    crisisUsers: crisisUsersCount,
    outputFlags30d: recentOutputFlagsCount,
  };

  return <AdminPanel users={rows} kpis={kpis} />;
}
