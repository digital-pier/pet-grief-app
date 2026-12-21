"use client";

import { useState } from "react";
import AdminHeader from "./AdminHeader";

export interface OutputFlagRow {
  id: number;
  requestId: string;
  userEmail: string;
  flags: string;
  outputExcerpt: string;
  createdAt: string;
}

export interface CrisisUserRow {
  id: number;
  name: string;
  email: string;
  crisisSignalAt: string | null;
  crisisSignalKeyword: string | null;
  crisisSignalExcerpt: string | null;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default function AdminSafety({
  outputFlags,
  crisisUsers,
}: {
  outputFlags: OutputFlagRow[];
  crisisUsers: CrisisUserRow[];
}) {
  const [expandedFlag, setExpandedFlag] = useState<OutputFlagRow | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <AdminHeader activeTab="safety" />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Output Red Flags */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-amber-950">
                Model Output Flags ({outputFlags.length})
              </h2>
              <p className="text-xs text-amber-700 mt-0.5">
                Automated red-flag checks on AI replies (euthanasia drug names or dose patterns).
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Time</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">User</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Flags</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Excerpt</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {outputFlags.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-amber-600">
                      No output red flags logged.
                    </td>
                  </tr>
                )}
                {outputFlags.map((flag) => (
                  <tr key={flag.id} className="border-b border-amber-50 hover:bg-amber-50/40">
                    <td className="px-4 py-3 text-xs text-amber-800 whitespace-nowrap">
                      {formatDateTime(flag.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-900">{flag.userEmail}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                        {flag.flags}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-800 max-w-md truncate">
                      {flag.outputExcerpt}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setExpandedFlag(flag)}
                        className="text-xs text-amber-800 hover:text-amber-950 border border-amber-200 hover:border-amber-400 rounded-lg px-2.5 py-1 transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Crisis Signal Review Queue */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100">
            <h2 className="text-base font-semibold text-amber-950">
              Crisis Signals ({crisisUsers.length})
            </h2>
            <p className="text-xs text-amber-700 mt-0.5">
              Sorted by most recent crisis signal detected, with matched phrase and triggering
              excerpt.
            </p>
          </div>

          <div className="divide-y divide-amber-100">
            {crisisUsers.length === 0 && (
              <div className="px-6 py-8 text-center text-sm text-amber-600">
                No crisis signals recorded.
              </div>
            )}
            {crisisUsers.map((u) => (
              <div key={u.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-amber-950 text-sm">{u.name}</span>
                    <span className="text-xs text-amber-700 ml-2">{u.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    {u.crisisSignalKeyword && (
                      <span className="font-mono bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                        {u.crisisSignalKeyword}
                      </span>
                    )}
                    <span className="text-amber-700">{formatDateTime(u.crisisSignalAt)}</span>
                  </div>
                </div>
                <p className="text-sm text-amber-900 bg-[#fdf6ee] border border-amber-200 rounded-xl px-4 py-3 whitespace-pre-wrap leading-relaxed">
                  {u.crisisSignalExcerpt ?? "No message excerpt stored."}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {expandedFlag && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setExpandedFlag(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-red-100 w-full max-w-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-red-900">Flagged Output Detail</h3>
              <button
                type="button"
                onClick={() => setExpandedFlag(null)}
                className="text-amber-400 hover:text-amber-700 text-xl cursor-pointer"
              >
                ×
              </button>
            </div>
            <dl className="space-y-1.5 text-sm">
              <div className="flex gap-3">
                <dt className="w-28 shrink-0 text-amber-700">Time</dt>
                <dd className="text-amber-950">{formatDateTime(expandedFlag.createdAt)}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-28 shrink-0 text-amber-700">User</dt>
                <dd className="text-amber-950">{expandedFlag.userEmail}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-28 shrink-0 text-amber-700">Request ID</dt>
                <dd className="font-mono text-xs text-amber-950 break-all">
                  {expandedFlag.requestId}
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-28 shrink-0 text-amber-700">Flags</dt>
                <dd className="font-mono text-xs text-red-800">{expandedFlag.flags}</dd>
              </div>
            </dl>
            <div className="text-sm text-amber-950 bg-[#fdf6ee] border border-amber-200 rounded-xl p-4 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
              {expandedFlag.outputExcerpt}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
