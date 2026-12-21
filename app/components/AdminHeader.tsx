"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type AdminTab = "users" | "safety" | "logs" | "gifts" | "audit";

const TABS: Array<{ id: AdminTab; label: string; href: string }> = [
  { id: "users", label: "Users", href: "/admin" },
  { id: "safety", label: "Safety", href: "/admin/safety" },
  { id: "logs", label: "Logs", href: "/admin/logs" },
  { id: "gifts", label: "Gifts", href: "/admin/gifts" },
  { id: "audit", label: "Audit & Logins", href: "/admin/audit" },
];

export default function AdminHeader({
  activeTab,
  subtitle,
  maxWidthClass = "max-w-6xl",
}: {
  activeTab: AdminTab;
  subtitle?: string;
  maxWidthClass?: string;
}) {
  const router = useRouter();
  const [locking, setLocking] = useState(false);

  async function handleLockAdmin() {
    setLocking(true);
    try {
      await fetch("/api/admin/lock", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLocking(false);
    }
  }

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-amber-100 shadow-sm">
      <div className={`${maxWidthClass} mx-auto px-4 py-4 flex flex-wrap items-center gap-3`}>
        <span className="text-3xl" aria-hidden="true">
          🐾
        </span>
        <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-2 min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-amber-900 tracking-tight">Admin</h1>
          <nav className="flex flex-wrap gap-4 text-sm" aria-label="Admin sections">
            {TABS.map((tab) =>
              tab.id === activeTab ? (
                <span
                  key={tab.id}
                  className="font-semibold text-amber-950 border-b-2 border-amber-500 pb-0.5"
                >
                  {tab.label}
                </span>
              ) : (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className="text-amber-700 hover:text-amber-950 transition-colors"
                >
                  {tab.label}
                </Link>
              ),
            )}
          </nav>
          {subtitle && <p className="text-xs sm:text-sm text-amber-700">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLockAdmin}
            disabled={locking}
            className="text-xs sm:text-sm text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50"
            title="Clear admin re-authentication cookie"
          >
            {locking ? "Locking…" : "Lock Admin"}
          </button>
          <Link
            href="/"
            className="text-xs sm:text-sm text-amber-600 hover:text-amber-900 border border-amber-200 hover:border-amber-400 rounded-lg px-3 py-1.5 transition-colors"
          >
            Back to chat
          </Link>
        </div>
      </div>
    </header>
  );
}
