import crypto from "node:crypto";
import { getEnv } from "./env";

export type MakePayCheckoutRequest = {
  amountMinor: number;
  currency: string;
  externalId: string;
  description: string;
  metadata: Record<string, string>;
};

export type MakePayCheckoutResponse = {
  checkoutUrl: string;
  sessionId?: string;
  paymentId?: string;
};

export type MakePayPaymentStatus = {
  status: "paid" | "pending" | "failed" | "canceled" | string;
  paymentId?: string;
};

export async function createMakePayCheckout(input: MakePayCheckoutRequest): Promise<MakePayCheckoutResponse> {
  const env = getEnv();
  if (!env.makePayApiToken) {
    throw new Error("MAKEPAY_TOKEN is required to create checkout sessions.");
  }

  const response = await fetch(`${env.makePayApiBaseUrl}/v1/checkout/sessions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      authorization: `Bearer ${env.makePayApiToken}`,
    },
    body: JSON.stringify(input),
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`MakePay checkout failed with HTTP ${response.status}: ${body}`);
  }

  return JSON.parse(body) as MakePayCheckoutResponse;
}

export async function getMakePayPaymentStatus(pspReference: string): Promise<MakePayPaymentStatus> {
  const env = getEnv();
  if (!env.makePayApiToken) {
    return { status: "pending", paymentId: pspReference };
  }

  const response = await fetch(`${env.makePayApiBaseUrl}/v1/payments/${encodeURIComponent(pspReference)}`, {
    headers: {
      accept: "application/json",
      authorization: `Bearer ${env.makePayApiToken}`,
    },
  });

  if (!response.ok) {
    return { status: "pending", paymentId: pspReference };
  }

  return (await response.json()) as MakePayPaymentStatus;
}

export function verifyMakePayWebhook(body: string, signature: string | null) {
  const secret = getEnv().makePayWebhookSecret;
  if (!secret || !signature) {
    return false;
  }

  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const received = signature.startsWith("sha256=") ? signature.slice("sha256=".length) : signature;
  if (received.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
}
