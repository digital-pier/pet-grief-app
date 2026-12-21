"use client";

import { useState } from "react";
import AdminHeader from "./AdminHeader";
import { formatUsd } from "@/lib/ai-cost";

export interface LogRow {
  id: number;
  requestId: string;
  userId: number;
  userEmail: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheCreationTokens: number;
  cacheReadTokens: number;
  serviceTier: string;
  estimatedCostUsd: number;
  createdAt: string;
}

export interface AdminLogsSummary {
  messagesToday: number;
  messagesMonth: number;
  estimatedCostToday: number;
  estimatedCostMonth: number;
  cacheHitRatePct: number;
}

interface Props {
  logs: LogRow[];
  summary: AdminLogsSummary;
}

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "short",
  })
    .format(new Date(iso))
    .replace(",", "");
}

export default function AdminLogs({ logs, summary }: Props) {
  const [detail, setDetail] = useState<LogRow | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <AdminHeader activeTab="logs" />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Cost & Usage Summary */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Chats Today</div>
            <div className="text-2xl font-bold text-amber-950 mt-1">{summary.messagesToday}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Chats This Month</div>
            <div className="text-2xl font-bold text-amber-950 mt-1">{summary.messagesMonth}</div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Est. Spend Today</div>
            <div className="text-2xl font-bold text-amber-900 mt-1">
              {formatUsd(summary.estimatedCostToday)}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4">
            <div className="text-xs text-amber-700">Est. Spend (Month)</div>
            <div className="text-2xl font-bold text-amber-950 mt-1">
              {formatUsd(summary.estimatedCostMonth)}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4 col-span-2 sm:col-span-1">
            <div className="text-xs text-amber-700">Cache Hit Rate</div>
            <div className="text-2xl font-bold text-green-700 mt-1">
              {summary.cacheHitRatePct.toFixed(0)}%
            </div>
          </div>
        </section>

        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-amber-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-amber-950">Recent AI Requests (last 200)</h2>
            <span className="text-xs text-amber-600">Costs are estimated from token counts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-amber-100 bg-amber-50">
                  <th className="text-left px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase whitespace-nowrap">
                    Time
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase">
                    User
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase">
                    Model
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase whitespace-nowrap">
                    Input
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase whitespace-nowrap">
                    Output
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase whitespace-nowrap">
                    Est. Cost
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-amber-900 tracking-wide uppercase">
                    Info
                  </th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-amber-500">
                      No logs yet.
                    </td>
                  </tr>
                )}
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-amber-50 hover:bg-amber-50/40">
                    <td className="px-4 py-3 text-amber-800 whitespace-nowrap font-mono text-xs">
                      {formatTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-900">{log.userEmail}</td>
                    <td className="px-4 py-3 font-mono text-xs text-amber-900 whitespace-nowrap">
                      {log.model}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-800">
                      <span className="inline-flex items-center gap-1">
                        {(log.cacheReadTokens > 0 || log.cacheCreationTokens > 0) && (
                          <span
                            title={`Cache read: ${log.cacheReadTokens} / Cache write: ${log.cacheCreationTokens}`}
                            className="text-amber-500"
                          >
                            ⊘
                          </span>
                        )}
                        {log.inputTokens}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-amber-800">{log.outputTokens}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-amber-900">
                      {formatUsd(log.estimatedCostUsd)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDetail(log)}
                        className="w-6 h-6 rounded-full border border-amber-300 text-amber-600 hover:border-amber-500 hover:text-amber-800 flex items-center justify-center text-xs transition-colors cursor-pointer"
                        title="View details"
                      >
                        ⓘ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {detail && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-amber-100 w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-amber-900">Request Detail</h3>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="text-amber-400 hover:text-amber-700 text-xl cursor-pointer"
              >
                ×
              </button>
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ["Request ID", detail.requestId],
                ["Time", formatTime(detail.createdAt)],
                ["User", detail.userEmail],
                ["Model", detail.model],
                ["Input tokens", detail.inputTokens],
                ["Output tokens", detail.outputTokens],
                ["Cache read tokens", detail.cacheReadTokens],
                ["Cache write tokens", detail.cacheCreationTokens],
                ["Est. cost", formatUsd(detail.estimatedCostUsd)],
                ["Service tier", detail.serviceTier],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex gap-3">
                  <dt className="w-44 shrink-0 text-amber-600">{label}</dt>
                  <dd className="text-amber-950 font-mono break-all">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
