import { NextResponse } from "next/server";
import { getMakePayPaymentStatus } from "@/lib/makepay";
import { saleorChargeResult, type SaleorTransactionWebhook } from "@/lib/saleor";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = (await request.json()) as SaleorTransactionWebhook;
  const dataStatus = typeof payload.data?.status === "string" ? payload.data.status : "";
  const pspReference = payload.transaction?.pspReference || String(payload.data?.pspReference || "");

  if (!pspReference) {
    return NextResponse.json({
      result: "CHARGE_FAILURE",
      message: "Missing MakePay payment reference.",
    });
  }

  if (dataStatus) {
    return NextResponse.json(saleorChargeResult(dataStatus, pspReference));
  }

  const payment = await getMakePayPaymentStatus(pspReference);
  return NextResponse.json(saleorChargeResult(payment.status, pspReference));
}
