export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/admin-auth-guard";
import { calculateCacheHitRate, estimateChatCostUsd } from "@/lib/ai-cost";
import AdminLogs, { type AdminLogsSummary, type LogRow } from "@/app/components/AdminLogs";

export default async function AdminLogsPage() {
  await requireAdminPage();

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [logs, monthLogs] = await Promise.all([
    prisma.chatLog.findMany({
      take: 200,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { email: true } } },
    }),
    prisma.chatLog.findMany({
      where: { createdAt: { gte: startOfMonth } },
      select: {
        model: true,
        inputTokens: true,
        outputTokens: true,
        cacheCreationTokens: true,
        cacheReadTokens: true,
        createdAt: true,
      },
    }),
  ]);

  let messagesToday = 0;
  let estimatedCostToday = 0;
  let estimatedCostMonth = 0;
  let monthInputTokens = 0;
  let monthCacheReadTokens = 0;

  for (const row of monthLogs) {
    const cost = estimateChatCostUsd(row);
    estimatedCostMonth += cost;
    monthInputTokens += row.inputTokens;
    monthCacheReadTokens += row.cacheReadTokens;
    if (row.createdAt >= startOfToday) {
      messagesToday++;
      estimatedCostToday += cost;
    }
  }

  const summary: AdminLogsSummary = {
    messagesToday,
    messagesMonth: monthLogs.length,
    estimatedCostToday,
    estimatedCostMonth,
    cacheHitRatePct: calculateCacheHitRate(monthInputTokens, monthCacheReadTokens),
  };

  const logRows: LogRow[] = logs.map((l) => ({
    id: l.id,
    requestId: l.requestId,
    userId: l.userId,
    userEmail: l.user.email,
    model: l.model,
    inputTokens: l.inputTokens,
    outputTokens: l.outputTokens,
    cacheCreationTokens: l.cacheCreationTokens,
    cacheReadTokens: l.cacheReadTokens,
    serviceTier: l.serviceTier,
    estimatedCostUsd: estimateChatCostUsd(l),
    createdAt: l.createdAt.toISOString(),
  }));

  return <AdminLogs logs={logRows} summary={summary} />;
}
