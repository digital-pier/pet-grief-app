"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface AdminGiftCodeRow {
  id: number;
  formattedCode: string;
  giverDisplayName: string;
  status: "UNREDEEMED" | "REDEEMED" | "VOID";
}

interface Props {
  packId: number;
  label: string;
  source: "CLINIC" | "INDIVIDUAL";
  createdAt: string;
  counts: { issued: number; redeemed: number; available: number; voided: number };
  codes: AdminGiftCodeRow[];
}

export default function AdminGiftPackDetail({
  packId,
  label,
  source,
  createdAt,
  counts,
  codes,
}: Props) {
  const router = useRouter();
  const [voidingId, setVoidingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleVoid(codeRow: AdminGiftCodeRow) {
    if (!confirm(`Void unused code ${codeRow.formattedCode}? This cannot be undone.`)) return;
    setError(null);
    setVoidingId(codeRow.id);
    try {
      const res = await fetch(`/api/admin/gifts/codes/${codeRow.id}/void`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Could not void code.");
      } else {
        router.refresh();
      }
    } finally {
      setVoidingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fdf6ee] to-[#fce8d5]">
      <header className="bg-white/80 backdrop-blur-sm border-b border-amber-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <span className="text-4xl">🐾</span>
          <div className="flex-1 flex items-center gap-6">
            <h1 className="text-2xl font-bold text-amber-900 tracking-tight">Admin</h1>
            <nav className="flex gap-4 text-sm">
              <Link href="/admin" className="text-amber-600 hover:text-amber-900 transition-colors">
                Users
              </Link>
              <Link href="/admin/logs" className="text-amber-600 hover:text-amber-900 transition-colors">
                Logs
              </Link>
              <Link
                href="/admin/gifts"
                className="font-semibold text-amber-900 border-b-2 border-amber-400 pb-0.5"
              >
                Gifts
              </Link>
            </nav>
          </div>
          <Link
            href="/admin/gifts"
            className="text-sm text-amber-600 hover:text-amber-900 border border-amber-200 hover:border-amber-400 rounded-lg px-3 py-1.5 transition-colors"
          >
            All packs
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-1">
              {source === "CLINIC" ? "Clinic pack" : "Individual gift"} · Created{" "}
              {new Date(createdAt).toLocaleDateString()}
            </div>
            <h2 className="text-2xl font-bold text-amber-950">{label}</h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/admin/gifts/${packId}/csv`}
              className="rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-sm font-medium px-4 py-2 transition-colors"
            >
              Export CSV
            </a>
            <Link
              href={`/admin/gifts/${packId}/print`}
              className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 transition-colors"
            >
              Printable QR sheet
            </Link>
          </div>
        </div>

        {/* Aggregate counts only */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { title: "Issued", value: counts.issued, color: "text-amber-950" },
            { title: "Redeemed", value: counts.redeemed, color: "text-green-700" },
            { title: "Available", value: counts.available, color: "text-amber-800" },
            { title: "Voided", value: counts.voided, color: "text-amber-500" },
          ].map((stat) => (
            <div
              key={stat.title}
              className="bg-white rounded-2xl border border-amber-100 shadow-sm p-4"
            >
              <div className="text-xs text-amber-700">{stat.title}</div>
              <div className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100 flex items-center justify-between">
            <h3 className="text-base font-semibold text-amber-950">Codes in this pack</h3>
            <span className="text-xs text-amber-700">
              Recipient identities are never linked or shown here
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Code</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Card signature</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.id} className="border-b border-amber-50 hover:bg-amber-50/40">
                    <td className="px-4 py-3 font-mono text-amber-950 font-semibold">
                      {c.formattedCode}
                    </td>
                    <td className="px-4 py-3 text-amber-800">{c.giverDisplayName}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          c.status === "UNREDEEMED"
                            ? "bg-amber-100 text-amber-900"
                            : c.status === "REDEEMED"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {c.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.status === "UNREDEEMED" && (
                        <button
                          type="button"
                          onClick={() => handleVoid(c)}
                          disabled={voidingId === c.id}
                          className="text-xs text-red-600 hover:text-red-800 border border-red-200 hover:border-red-400 rounded-lg px-2.5 py-1 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {voidingId === c.id ? "Voiding…" : "Void"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
