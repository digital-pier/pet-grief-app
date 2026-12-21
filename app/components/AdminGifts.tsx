"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface GiftPackSummary {
  id: number;
  source: "CLINIC" | "INDIVIDUAL";
  label: string;
  createdAt: string;
  issued: number;
  redeemed: number;
  available: number;
  voided: number;
}

export default function AdminGifts({ packs }: { packs: GiftPackSummary[] }) {
  const router = useRouter();
  const [clinicName, setClinicName] = useState("");
  const [giverDisplayName, setGiverDisplayName] = useState("");
  const [giverNote, setGiverNote] = useState("");
  const [quantity, setQuantity] = useState(25);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicName,
          giverDisplayName: giverDisplayName.trim() || undefined,
          giverNote: giverNote.trim() || undefined,
          quantity,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        pack?: { id: number };
        error?: string;
      };
      if (!res.ok || !data.pack) {
        setError(data.error ?? "Failed to create clinic pack.");
        setCreating(false);
        return;
      }
      router.push(`/admin/gifts/${data.pack.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating pack.");
      setCreating(false);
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
              <span className="font-semibold text-amber-900 border-b-2 border-amber-400 pb-0.5">
                Gifts
              </span>
            </nav>
          </div>
          <Link
            href="/"
            className="text-sm text-amber-600 hover:text-amber-900 border border-amber-200 hover:border-amber-400 rounded-lg px-3 py-1.5 transition-colors"
          >
            Back to chat
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Create Clinic Pack */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6">
          <h2 className="text-lg font-semibold text-amber-950 mb-1">
            Create veterinary clinic pack
          </h2>
          <p className="text-xs text-amber-700 mb-5">
            Pilot billing is handled outside the app. Codes display aggregate counts only — family
            identities are never shown.
          </p>

          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="clinic-name" className="block text-xs font-medium text-amber-900 mb-1">
                Clinic name
              </label>
              <input
                id="clinic-name"
                type="text"
                required
                maxLength={100}
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                placeholder="Oak Creek Veterinary Clinic"
                className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label htmlFor="pack-qty" className="block text-xs font-medium text-amber-900 mb-1">
                Number of codes
              </label>
              <input
                id="pack-qty"
                type="number"
                min={1}
                max={500}
                required
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 25)}
                className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label htmlFor="clinic-display" className="block text-xs font-medium text-amber-900 mb-1">
                Card signature <span className="text-amber-600 font-normal">(optional)</span>
              </label>
              <input
                id="clinic-display"
                type="text"
                maxLength={100}
                value={giverDisplayName}
                onChange={(e) => setGiverDisplayName(e.target.value)}
                placeholder={
                  clinicName.trim()
                    ? `Your friends at ${clinicName.trim()}`
                    : "Your friends at Oak Creek Veterinary Clinic"
                }
                className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div>
              <label htmlFor="clinic-note" className="block text-xs font-medium text-amber-900 mb-1">
                Default note on cards <span className="text-amber-600 font-normal">(optional)</span>
              </label>
              <input
                id="clinic-note"
                type="text"
                maxLength={400}
                value={giverNote}
                onChange={(e) => setGiverNote(e.target.value)}
                placeholder="We are so sorry for your loss. Take all the time you need."
                className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            {error && (
              <p className="sm:col-span-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
                {error}
              </p>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white text-sm font-medium px-5 py-2.5 transition-colors cursor-pointer"
              >
                {creating ? "Generating codes…" : `Create pack of ${quantity} codes`}
              </button>
            </div>
          </form>
        </section>

        {/* Pack List (aggregate counts only) */}
        <section className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-amber-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-amber-950">Gift packs</h2>
            <span className="text-xs text-amber-700">Aggregate counts only</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-50 border-b border-amber-100">
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Source</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Clinic / Buyer</th>
                  <th className="text-left px-4 py-3 font-semibold text-amber-900">Created</th>
                  <th className="text-right px-4 py-3 font-semibold text-amber-900">Issued</th>
                  <th className="text-right px-4 py-3 font-semibold text-amber-900">Redeemed</th>
                  <th className="text-right px-4 py-3 font-semibold text-amber-900">Available</th>
                  <th className="text-right px-4 py-3 font-semibold text-amber-900">Voided</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {packs.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-amber-600">
                      No gift packs created yet.
                    </td>
                  </tr>
                )}
                {packs.map((pack) => (
                  <tr key={pack.id} className="border-b border-amber-50 hover:bg-amber-50/50">
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          pack.source === "CLINIC"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {pack.source === "CLINIC" ? "Clinic" : "Individual"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-amber-950 font-medium">{pack.label}</td>
                    <td className="px-4 py-3 text-amber-700">
                      {new Date(pack.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-900">{pack.issued}</td>
                    <td className="px-4 py-3 text-right text-green-700 font-medium">
                      {pack.redeemed}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-700">{pack.available}</td>
                    <td className="px-4 py-3 text-right text-amber-500">{pack.voided}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/gifts/${pack.id}`}
                        className="text-xs font-medium text-amber-700 hover:text-amber-950 border border-amber-200 hover:border-amber-400 rounded-lg px-2.5 py-1 transition-colors"
                      >
                        Manage
                      </Link>
                    </td>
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
