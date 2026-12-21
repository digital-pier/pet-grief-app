"use client";

import AdminHeader from "./AdminHeader";

export interface LoginEventRow {
  id: number;
  userName: string;
  userEmail: string;
  method: string;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditLogRow {
  id: number;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string | null;
  createdAt: string;
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(iso));
}

function methodLabel(method: string): string {
  switch (method) {
    case "magic_link":
      return "Magic link";
    case "password":
      return "Password";
    case "email_verify":
      return "Email verify";
    default:
      return method;
  }
}

export default function AdminAudit({
  loginEvents,
  auditLogs,
}: {
  loginEvents: LoginEventRow[];
  auditLogs: AuditLogRow[];
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <AdminHeader activeTab="audit" />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Recent Login History */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-amber-950">Recent Logins (last 100)</h2>
              <p className="text-xs text-amber-700 mt-0.5">
                Every successful sign-in via magic link, password, or email verification.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Time</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">User</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Method</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">IP</th>
                </tr>
              </thead>
              <tbody>
                {loginEvents.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-amber-600">
                      No logins recorded yet.
                    </td>
                  </tr>
                )}
                {loginEvents.map((ev) => (
                  <tr key={ev.id} className="border-b border-amber-50 hover:bg-amber-50/40">
                    <td className="px-4 py-3 text-xs font-mono text-amber-900 whitespace-nowrap">
                      {formatDateTime(ev.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-amber-950 font-medium">{ev.userName}</span>
                      <span className="text-xs text-amber-700 ml-2">{ev.userEmail}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-medium">
                        {methodLabel(ev.method)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-amber-700">
                      {ev.ipAddress ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Admin Audit Log */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100">
            <h2 className="text-base font-semibold text-amber-950">
              Admin Audit Log (last 100)
            </h2>
            <p className="text-xs text-amber-700 mt-0.5">
              Tracks user deletions, account unlocks, clinic pack creation, and code voids.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Time</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Admin</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Action</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Target</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-amber-600">
                      No admin actions recorded yet.
                    </td>
                  </tr>
                )}
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-amber-50 hover:bg-amber-50/40">
                    <td className="px-4 py-3 text-xs font-mono text-amber-900 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-900">{log.adminEmail}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono bg-amber-100 text-amber-950 px-2 py-0.5 rounded-full">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-amber-800">
                      {log.targetType}#{log.targetId}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-800">{log.details ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
