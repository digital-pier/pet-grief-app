export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { isAdminApprovalRequired } from "@/lib/feature-flags";
import { isUserApprovedForChat } from "@/lib/fair-use";
import { logout } from "@/app/actions/auth";

export default async function PendingApprovalPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findFirst({
    where: { id: session.userId, deletedAt: null },
    select: { id: true, name: true, email: true, emailVerified: true, isAdmin: true, approvedAt: true },
  });
  if (!user) redirect("/api/logout");
  if (!user.emailVerified) redirect("/auth/verify-pending");

  if (isUserApprovedForChat(user, isAdminApprovalRequired())) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sharedleash-logo-transparent.png"
            alt="SharedLeash"
            style={{ height: "90px", width: "auto" }}
            className="mx-auto"
          />
          <p className="text-amber-700 text-sm mt-1">
            A compassionate AI companion for pet loss grief
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-amber-100 p-8 text-center space-y-5">
          <div className="text-xs font-semibold uppercase tracking-widest text-amber-700">
            Early Access
          </div>
          <h1 className="text-2xl font-bold text-amber-950">You&apos;re on the list</h1>
          <p className="text-sm text-amber-800 leading-relaxed">
            Shared Leash is currently in testing mode, and we&apos;re welcoming new accounts in
            small groups so we can take good care of everyone. We&apos;ll email{" "}
            <span className="font-medium text-amber-950">{user.email}</span> as soon as your space
            is approved.
          </p>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-800 space-y-2 leading-relaxed">
            <p className="font-semibold text-amber-950">Have a gift code from a friend or clinic?</p>
            <p>Gift codes open your companion immediately.</p>
            <Link
              href="/gift"
              className="inline-block font-medium text-amber-950 underline hover:text-amber-700"
            >
              Redeem a gift code
            </Link>
          </div>

          <div className="rounded-2xl bg-[#fdf6ee] border border-amber-100 p-4 text-xs text-amber-800 leading-relaxed">
            If you&apos;re in acute distress right now, free human support is available 24/7: call
            or text <strong className="text-amber-950">988</strong>, or text{" "}
            <strong className="text-amber-950">HOME</strong> to{" "}
            <strong className="text-amber-950">741741</strong>.
          </div>

          <form action={logout} className="pt-1">
            <button
              type="submit"
              className="text-xs text-amber-700 hover:text-amber-950 underline cursor-pointer"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
