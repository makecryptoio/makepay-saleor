export type AppEnv = {
  appUrl: string;
  makePayApiBaseUrl: string;
  makePayApiToken: string;
  makePayWebhookSecret: string;
};

export function getPublicAppUrl() {
  return trimTrailingSlash(process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000");
}

export function getEnv(): AppEnv {
  return {
    appUrl: getPublicAppUrl(),
    makePayApiBaseUrl: trimTrailingSlash(process.env.MAKEPAY_API_BASE_URL || "https://api.makepay.io"),
    makePayApiToken: process.env.MAKEPAY_TOKEN || "",
    makePayWebhookSecret: process.env.MAKEPAY_WEBHOOK_SECRET || "",
  };
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}
