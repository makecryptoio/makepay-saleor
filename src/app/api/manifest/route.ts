import { NextResponse } from "next/server";
import { getPublicAppUrl } from "@/lib/env";

export const runtime = "nodejs";

export async function GET() {
  const appUrl = getPublicAppUrl();
  return NextResponse.json({
    id: "makepay.saleor.app",
    version: "0.1.0",
    name: "MakePay",
    about: "Accept MakePay checkout payments through Saleor transaction webhooks.",
    appUrl,
    tokenTargetUrl: `${appUrl}/api/register`,
    dataPrivacyUrl: `${appUrl}/privacy`,
    homepageUrl: "https://makepay.io",
    supportUrl: "mailto:info@makepay.io",
    permissions: ["HANDLE_PAYMENTS"],
    webhooks: [
      {
        name: "MakePay transaction initialize",
        asyncEvents: ["TRANSACTION_INITIALIZE_SESSION"],
        targetUrl: `${appUrl}/api/webhooks/transaction-initialize-session`,
      },
      {
        name: "MakePay transaction process",
        asyncEvents: ["TRANSACTION_PROCESS_SESSION"],
        targetUrl: `${appUrl}/api/webhooks/transaction-process-session`,
      },
    ],
    extensions: [],
  });
}
