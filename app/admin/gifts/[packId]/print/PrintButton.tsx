"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
    >
      Print cards
    </button>
  );
}
