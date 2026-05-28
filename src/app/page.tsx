import { getPublicAppUrl } from "@/lib/env";

export default function Home() {
  const appUrl = getPublicAppUrl();
  return (
    <main className="shell">
      <section className="panel">
        <p className="eyebrow">MakePay for Saleor</p>
        <h1>Payment app endpoints are ready.</h1>
        <dl>
          <div>
            <dt>Manifest</dt>
            <dd>{appUrl}/api/manifest</dd>
          </div>
          <div>
            <dt>MakePay webhook</dt>
            <dd>{appUrl}/api/webhooks/makepay</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
