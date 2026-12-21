import "server-only";

export type AdminAuditAction =
  | "APPROVE_USER"
  | "DELETE_USER"
  | "UNLOCK_USER"
  | "CREATE_CLINIC_PACK"
  | "VOID_GIFT_CODE";

export async function recordAdminAction(args: {
  adminUserId: number;
  action: AdminAuditAction;
  targetType: "user" | "gift_pack" | "gift_code";
  targetId: string | number;
  details?: string | null;
}): Promise<void> {
  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: args.adminUserId,
        action: args.action,
        targetType: args.targetType,
        targetId: String(args.targetId),
        details: args.details ? args.details.slice(0, 300) : null,
      },
    });
  } catch (err) {
    console.error("[ADMIN AUDIT LOG ERROR]", err);
  }
}
