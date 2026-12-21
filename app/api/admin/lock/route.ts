export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { deleteAdminVerification } from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  await deleteAdminVerification();
  return NextResponse.json({ ok: true });
}
