import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const requiredFiles = [
  "package.json",
  "next.config.ts",
  "tsconfig.json",
  "src/app/api/manifest/route.ts",
  "src/app/api/register/route.ts",
  "src/app/api/webhooks/transaction-initialize-session/route.ts",
  "src/app/api/webhooks/transaction-process-session/route.ts",
  "src/app/api/webhooks/makepay/route.ts",
  "src/lib/env.ts",
  "src/lib/makepay.ts",
  "src/lib/saleor.ts",
  "README.md",
  "CHANGELOG.md",
  "LICENSE",
  "SECURITY.md",
  "CONTRIBUTING.md",
  "docs/ROADMAP.md",
  "docs/REPOSITORY_PROTECTION.md",
  "docs/SALEOR_CONTRACT.md"
];

const forbiddenPatterns = [
  new RegExp("Jo" + "zef\\s+Voj" + "tas", "i"),
  new RegExp("orange" + "btc", "i"),
  new RegExp("vc" + "p_[A-Za-z0-9]+"),
  new RegExp("sb" + "p_[A-Za-z0-9]+"),
  new RegExp("Payments" + "2025", "i")
];

function fail(message) {
  console.error(`validate: ${message}`);
  process.exitCode = 1;
}

for (const file of requiredFiles) {
  if (!existsSync(path.join(root, file))) {
    fail(`missing ${file}`);
  }
}

const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
if (pkg.dependencies.next !== "16.2.6") {
  fail("Next.js dependency must stay pinned to 16.2.6");
}
if (pkg.dependencies["@saleor/app-sdk"] !== "1.8.0") {
  fail("@saleor/app-sdk dependency must stay pinned to 1.8.0");
}

const manifest = readFileSync(path.join(root, "src/app/api/manifest/route.ts"), "utf8");
for (const expected of ["HANDLE_PAYMENTS", "TRANSACTION_INITIALIZE_SESSION", "TRANSACTION_PROCESS_SESSION"]) {
  if (!manifest.includes(expected)) {
    fail(`manifest route missing ${expected}`);
  }
}

const makepay = readFileSync(path.join(root, "src/lib/makepay.ts"), "utf8");
for (const expected of ["createMakePayCheckout", "verifyMakePayWebhook", "timingSafeEqual"]) {
  if (!makepay.includes(expected)) {
    fail(`MakePay helper missing ${expected}`);
  }
}

function listFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    if ([".git", ".next", "node_modules"].includes(entry)) {
      continue;
    }
    const absolute = path.join(directory, entry);
    const relative = path.relative(root, absolute);
    const stat = statSync(absolute);
    if (stat.isDirectory()) {
      files.push(...listFiles(absolute));
    } else {
      files.push(relative);
    }
  }
  return files;
}

for (const file of listFiles(root)) {
  const body = readFileSync(path.join(root, file), "utf8");
  for (const pattern of forbiddenPatterns) {
    if (pattern.test(body)) {
      fail(`${file} contains forbidden pattern ${pattern}`);
    }
  }
}

if (process.exitCode) {
  process.exit();
}

console.log("validate: Saleor app metadata and safety checks passed");
