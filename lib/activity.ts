export const ACTIVITY_THROTTLE_MS = 5 * 60 * 1000; // 5 minutes

export type LoginMethod = "password" | "magic_link" | "email_verify";

export function shouldTouchActivity(
  lastActiveAt: Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!lastActiveAt) return true;
  return now.getTime() - lastActiveAt.getTime() >= ACTIVITY_THROTTLE_MS;
}

export async function recordUserLogin(
  userId: number,
  method: LoginMethod,
  ipAddress?: string | null,
): Promise<void> {
  const now = new Date();
  const cleanIp = ipAddress && ipAddress !== "unknown" ? ipAddress.slice(0, 64) : null;
  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { lastLoginAt: now, lastActiveAt: now },
      }),
      prisma.loginEvent.create({
        data: {
          userId,
          method,
          ipAddress: cleanIp,
          createdAt: now,
        },
      }),
    ]);
  } catch (err) {
    console.error("[ACTIVITY LOGIN LOG ERROR]", err);
  }
}

export async function touchUserActivity(
  userId: number,
  lastActiveAt?: Date | null,
): Promise<void> {
  const now = new Date();
  if (!shouldTouchActivity(lastActiveAt, now)) return;
  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.user.update({
      where: { id: userId },
      data: { lastActiveAt: now },
    });
  } catch (err) {
    console.error("[ACTIVITY TOUCH ERROR]", err);
  }
}
