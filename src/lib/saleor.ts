export type SaleorMoney = {
  amount?: number;
  currency?: string;
};

export type SaleorTransactionWebhook = {
  transaction?: {
    id?: string;
    pspReference?: string;
  };
  action?: {
    amount?: number;
    currency?: string;
  };
  sourceObject?: {
    id?: string;
  };
  checkout?: {
    id?: string;
    totalPrice?: {
      gross?: SaleorMoney;
    };
  };
  order?: {
    id?: string;
    number?: string;
    total?: {
      gross?: SaleorMoney;
    };
  };
  data?: Record<string, unknown>;
};

export function extractPaymentIntent(payload: SaleorTransactionWebhook) {
  const gross = payload.order?.total?.gross || payload.checkout?.totalPrice?.gross || {};
  const amount = payload.action?.amount ?? gross.amount ?? 0;
  const currency = payload.action?.currency ?? gross.currency ?? "USD";
  const transactionId = payload.transaction?.id || payload.sourceObject?.id || payload.checkout?.id || payload.order?.id || "saleor-transaction";

  return {
    amount,
    amountMinor: Math.round(amount * 100),
    currency,
    externalId: transactionId,
    description: payload.order?.number ? `Saleor order ${payload.order.number}` : "Saleor checkout",
    metadata: {
      saleor_transaction_id: payload.transaction?.id || "",
      saleor_checkout_id: payload.checkout?.id || "",
      saleor_order_id: payload.order?.id || "",
    },
  };
}

export function saleorActionRequiredResponse(input: {
  amount: number;
  currency: string;
  checkoutUrl: string;
  pspReference: string;
}) {
  return {
    result: "CHARGE_ACTION_REQUIRED",
    amount: input.amount,
    currency: input.currency,
    pspReference: input.pspReference,
    externalUrl: input.checkoutUrl,
    message: "Redirect the customer to MakePay checkout.",
    data: {
      checkoutUrl: input.checkoutUrl,
    },
  };
}

export function saleorChargeResult(status: string, pspReference: string) {
  const normalized = status.toLowerCase();
  if (normalized === "paid" || normalized === "succeeded" || normalized === "complete" || normalized === "completed") {
    return {
      result: "CHARGE_SUCCESS",
      pspReference,
      message: "MakePay payment completed.",
    };
  }

  if (normalized === "failed" || normalized === "expired" || normalized === "canceled" || normalized === "cancelled") {
    return {
      result: "CHARGE_FAILURE",
      pspReference,
      message: `MakePay payment ${status}.`,
    };
  }

  return {
    result: "CHARGE_ACTION_REQUIRED",
    pspReference,
    message: "MakePay payment is still pending.",
  };
}
