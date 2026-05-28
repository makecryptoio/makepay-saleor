import { NextResponse } from "next/server";
import { verifyMakePayWebhook } from "@/lib/makepay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-makepay-signature");

  if (!verifyMakePayWebhook(body, signature)) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body) as { id?: string; type?: string; paymentId?: string };
  return NextResponse.json({
    ok: true,
    eventId: event.id || "",
    type: event.type || "",
    paymentId: event.paymentId || "",
  });
}
