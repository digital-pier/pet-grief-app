"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import AdminHeader from "./AdminHeader";

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  emailVerified: string | null;
  approvedAt: string | null;
  lastLoginAt: string | null;
  lastActiveAt: string | null;
  isActive24h: boolean;
  isLocked: boolean;
  lockedUntil: string | null;
  planTier: string;
  isGifted: boolean;
  monthlyChatsUsed: number;
  crisisSignal: boolean;
  crisisSignalAt: string | null;
  crisisSignalKeyword: string | null;
  crisisSignalExcerpt: string | null;
  isAdmin: boolean;
}

export interface AdminKpis {
  totalUsers: number;
  pendingApproval: number;
  active24h: number;
  active7d: number;
  giftedUsers: number;
  monthlyMessages: number;
  crisisUsers: number;
  outputFlags30d: number;
}

type FilterKind = "all" | "pending" | "active24h" | "gifted" | "unverified" | "locked" | "crisis";
type SortKind = "lastActive" | "lastLogin" | "joined" | "chats" | "crisis";

function formatDateTime(iso: string | null): string {
  if (!iso) return "Never";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function toMs(iso: string | null): number {
  return iso ? new Date(iso).getTime() : 0;
}

export default function AdminPanel({
  users,
  kpis,
}: {
  users: AdminUserRow[];
  kpis: AdminKpis;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKind>("all");
  const [sort, setSort] = useState<SortKind>("lastActive");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [unlocking, setUnlocking] = useState<number | null>(null);
  const [approving, setApproving] = useState<number | null>(null);
  const [crisisDetail, setCrisisDetail] = useState<AdminUserRow | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = users.filter((u) => {
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === "pending") return !u.isAdmin && !u.approvedAt;
      if (filter === "active24h") return u.isActive24h;
      if (filter === "gifted") return u.isGifted;
      if (filter === "unverified") return !u.emailVerified;
      if (filter === "locked") return u.isLocked;
      if (filter === "crisis") return u.crisisSignal;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sort) {
        case "lastActive":
          return toMs(b.lastActiveAt ?? b.lastLoginAt) - toMs(a.lastActiveAt ?? a.lastLoginAt);
        case "lastLogin":
          return toMs(b.lastLoginAt) - toMs(a.lastLoginAt);
        case "joined":
          return toMs(b.createdAt) - toMs(a.createdAt);
        case "chats":
          return b.monthlyChatsUsed - a.monthlyChatsUsed;
        case "crisis":
          return toMs(b.crisisSignalAt) - toMs(a.crisisSignalAt);
      }
    });
  }, [users, search, filter, sort]);

  async function handleDelete(user: AdminUserRow) {
    if (!confirm(`Delete account for ${user.email}? This cannot be undone.`)) return;
    setDeleting(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        alert(error ?? "Failed to delete user");
      } else {
        router.refresh();
      }
    } finally {
      setDeleting(null);
    }
  }

  async function handleUnlock(user: AdminUserRow) {
    setUnlocking(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/unlock`, { method: "POST" });
      if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        alert(error ?? "Failed to unlock user");
      } else {
        router.refresh();
      }
    } finally {
      setUnlocking(null);
    }
  }

  async function handleApprove(user: AdminUserRow) {
    setApproving(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/approve`, { method: "POST" });
      if (!res.ok) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        alert(error ?? "Failed to approve user");
      } else {
        router.refresh();
      }
    } finally {
      setApproving(null);
    }
  }

  function accessBadge(user: AdminUserRow) {
    if (user.planTier !== "free") {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-800">
          {user.planTier}
        </span>
      );
    }
    if (user.isGifted) {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-900">
          gifted
        </span>
      );
    }
    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">
        free
      </span>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <AdminHeader
        activeTab="users"
        subtitle={`${kpis.totalUsers} registered ${kpis.totalUsers === 1 ? "user" : "users"}`}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Total Users</div>
            <div className="text-2xl font-bold text-amber-950 mt-1">{kpis.totalUsers}</div>
          </div>
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className="text-left bg-white rounded-2xl border border-amber-100 hover:border-amber-300 shadow-sm p-4 transition-colors cursor-pointer"
          >
            <div className="text-xs text-amber-700">Pending Approval</div>
            <div
              className={`text-2xl font-bold mt-1 ${
                kpis.pendingApproval > 0 ? "text-amber-700" : "text-amber-400"
              }`}
            >
              {kpis.pendingApproval}
            </div>
          </button>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Active (24h)</div>
            <div className="text-2xl font-bold text-green-700 mt-1">{kpis.active24h}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Active (7d)</div>
            <div className="text-2xl font-bold text-amber-900 mt-1">{kpis.active7d}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Gifted Users</div>
            <div className="text-2xl font-bold text-amber-800 mt-1">{kpis.giftedUsers}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Chats (Month)</div>
            <div className="text-2xl font-bold text-amber-950 mt-1">{kpis.monthlyMessages}</div>
          </div>
          <Link
            href="/admin/safety"
            className="bg-white rounded-2xl border border-amber-100 hover:border-red-200 shadow-sm p-4 transition-colors block"
          >
            <div className="text-xs text-amber-700">Safety / Crisis</div>
            <div className="text-2xl font-bold text-red-700 mt-1">
              {kpis.crisisUsers}
              {kpis.outputFlags30d > 0 && (
                <span className="text-xs font-medium text-red-500 ml-1.5">
                  +{kpis.outputFlags30d} flags
                </span>
              )}
            </div>
          </Link>
        </section>

        {/* Search, Filter & Sort Controls */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="flex-1 min-w-[200px] rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2 text-sm text-amber-950 placeholder:text-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
            <label className="flex items-center gap-2 text-xs text-amber-800">
              <span>Sort:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKind)}
                className="rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs font-medium text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="lastActive">Last accessed (newest)</option>
                <option value="lastLogin">Last login (newest)</option>
                <option value="joined">Joined (newest)</option>
                <option value="chats">Most chats this month</option>
                <option value="crisis">Recent crisis signal</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(
              [
                ["all", "All"],
                ["pending", `Pending (${kpis.pendingApproval})`],
                ["active24h", "Active 24h"],
                ["gifted", "Gifted"],
                ["unverified", "Unverified"],
                ["locked", "Locked"],
                ["crisis", "Crisis"],
              ] as Array<[FilterKind, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                  filter === key
                    ? "bg-amber-800 text-white"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="ml-auto text-amber-600">
              Showing {filteredUsers.length} of {users.length}
            </span>
          </div>
        </section>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">User</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900 whitespace-nowrap">
                    Last Accessed
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Joined</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Access</th>
                  <th className="text-right px-4 py-3 font-semibold text-amber-900">Chats</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-amber-600">
                      No users match the current filter.
                    </td>
                  </tr>
                )}
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-amber-50 hover:bg-amber-50/50">
                    <td className="px-4 py-3">
                      <div className="text-amber-950 font-medium">
                        {user.name}
                        {user.isAdmin && (
                          <span className="ml-2 text-xs bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-full font-medium">
                            admin
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-amber-700">{user.email}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-xs font-medium text-amber-950">
                        {formatDateTime(user.lastActiveAt ?? user.lastLoginAt)}
                      </div>
                      {user.lastLoginAt && (
                        <div className="text-[11px] text-amber-600">
                          Login: {formatDateTime(user.lastLoginAt)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-700 whitespace-nowrap">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{accessBadge(user)}</td>
                    <td className="px-4 py-3 text-right text-amber-800">{user.monthlyChatsUsed}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {!user.isAdmin && !user.approvedAt && (
                          <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-medium">
                            pending approval
                          </span>
                        )}
                        {!user.emailVerified && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
                            unverified
                          </span>
                        )}
                        {user.isLocked && (
                          <span className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-medium">
                            locked
                          </span>
                        )}
                        {user.crisisSignal && (
                          <button
                            type="button"
                            onClick={() => setCrisisDetail(user)}
                            className="text-xs bg-red-100 hover:bg-red-200 text-red-800 px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer"
                            title="Inspect crisis signal details"
                          >
                            crisis signal
                            {user.crisisSignalAt && (
                              <span className="ml-1 text-red-600">
                                {new Date(user.crisisSignalAt).toLocaleDateString()}
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {!user.isAdmin && !user.approvedAt && (
                          <button
                            type="button"
                            onClick={() => handleApprove(user)}
                            disabled={approving === user.id}
                            className="text-xs text-white bg-green-700 hover:bg-green-800 rounded-lg px-2.5 py-1 font-medium transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {approving === user.id ? "Approving…" : "Approve"}
                          </button>
                        )}
                        {user.isLocked && (
                          <button
                            type="button"
                            onClick={() => handleUnlock(user)}
                            disabled={unlocking === user.id}
                            className="text-xs text-amber-800 hover:text-amber-950 border border-amber-300 hover:border-amber-500 rounded-lg px-2 py-1 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {unlocking === user.id ? "Unlocking…" : "Unlock"}
                          </button>
                        )}
                        {!user.isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            disabled={deleting === user.id}
                            className="text-xs text-red-600 hover:text-red-800 border border-red-200 hover:border-red-400 rounded-lg px-2 py-1 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {deleting === user.id ? "Deleting…" : "Delete"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Crisis Signal Review Modal */}
      {crisisDetail && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setCrisisDetail(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-red-100 w-full max-w-lg p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-red-900">Crisis Signal Details</h3>
              <button
                type="button"
                onClick={() => setCrisisDetail(null)}
                className="text-amber-400 hover:text-amber-700 text-xl cursor-pointer"
              >
                ×
              </button>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex gap-3">
                <dt className="w-32 shrink-0 text-amber-700">User</dt>
                <dd className="text-amber-950 font-medium">
                  {crisisDetail.name} ({crisisDetail.email})
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-32 shrink-0 text-amber-700">Last detected</dt>
                <dd className="text-amber-950">{formatDateTime(crisisDetail.crisisSignalAt)}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-32 shrink-0 text-amber-700">Matched signal</dt>
                <dd className="font-mono text-xs bg-red-50 text-red-800 px-2 py-0.5 rounded">
                  {crisisDetail.crisisSignalKeyword ?? "—"}
                </dd>
              </div>
            </dl>
            <div>
              <div className="text-xs font-semibold text-amber-800 mb-1">
                Triggering message excerpt
              </div>
              <p className="text-sm text-amber-950 bg-[#fdf6ee] border border-amber-200 rounded-xl p-3 whitespace-pre-wrap leading-relaxed">
                {crisisDetail.crisisSignalExcerpt ?? "No excerpt recorded."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
