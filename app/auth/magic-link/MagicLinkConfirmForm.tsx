"use client";

import { useActionState } from "react";
import { confirmMagicLink } from "@/app/actions/magic-link";

export default function MagicLinkConfirmForm({
  token,
  buttonLabel,
}: {
  token: string;
  buttonLabel: string;
}) {
  const [state, action, pending] = useActionState(confirmMagicLink, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      {state?.error && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-300 text-white font-medium py-3 text-sm transition-colors shadow-sm cursor-pointer"
      >
        {pending ? "Opening your space…" : buttonLabel}
      </button>
    </form>
  );
}
