import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import ChatInterface from "@/app/components/ChatInterface";
import LandingPage from "@/app/components/LandingPage";

export default async function Home() {
  const session = await getSession();
  if (!session) return <LandingPage />;
  if (!session.emailVerified) redirect("/auth/verify-pending");

  const { prisma } = await import("@/lib/prisma");
  const { conversationsDb } = await import("@/lib/db");
  const { touchUserActivity } = await import("@/lib/activity");
  const { isAdminApprovalRequired } = await import("@/lib/feature-flags");
  const { isUserApprovedForChat } = await import("@/lib/fair-use");

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
  });
  if (!user) redirect("/api/logout");
  if (!user.emailVerified) redirect("/auth/verify-pending");
  if (!isUserApprovedForChat(user, isAdminApprovalRequired())) {
    redirect("/pending-approval");
  }

  void touchUserActivity(user.id, user.lastActiveAt);

  const history = await conversationsDb.getMessages(session.userId);

  return (
    <ChatInterface
      initialMessages={history}
      userName={user.name}
      userCrisisSignal={user.crisisSignal}
      isAdmin={user.isAdmin}
      giverDisplayName={user.giverDisplayName}
    />
  );
}
