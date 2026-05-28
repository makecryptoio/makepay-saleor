import { NextResponse } from "next/server";
import { createMakePayCheckout } from "@/lib/makepay";
import { extractPaymentIntent, saleorActionRequiredResponse, type SaleorTransactionWebhook } from "@/lib/saleor";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = (await request.json()) as SaleorTransactionWebhook;
  const intent = extractPaymentIntent(payload);

  if (intent.amountMinor <= 0) {
    return NextResponse.json(
      {
        result: "CHARGE_FAILURE",
        message: "Saleor transaction amount must be greater than zero.",
      },
      { status: 200 },
    );
  }

  const checkout = await createMakePayCheckout({
    amountMinor: intent.amountMinor,
    currency: intent.currency,
    externalId: intent.externalId,
    description: intent.description,
    metadata: intent.metadata,
  });

  return NextResponse.json(
    saleorActionRequiredResponse({
      amount: intent.amount,
      currency: intent.currency,
      checkoutUrl: checkout.checkoutUrl,
      pspReference: checkout.paymentId || checkout.sessionId || intent.externalId,
    }),
  );
}
