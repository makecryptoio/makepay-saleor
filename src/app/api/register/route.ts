import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const saleorApiUrl = request.headers.get("saleor-api-url") || "";
  const payload = await request.json().catch(() => ({}));

  return NextResponse.json({
    ok: true,
    saleorApiUrl,
    receivedToken: Boolean((payload as { auth_token?: string }).auth_token),
    message: "Persist the Saleor auth token in production storage before enabling live traffic.",
  });
}
