/**
 * Visit statistics with Cloudflare Web Analytics (spec 006, ADR 0009).
 * The beacon loads only on the production domain, so local dev, the local UAT preview,
 * tests and copies of the site make no request to Cloudflare Insights.
 * The site token is public: it ends up in every browser anyway.
 */
const PRODUCTION_HOST = 'doryma.pl';
const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const SITE_TOKEN = '26cf93a4e83b4fff822e06256ebae767';

export function shouldLoadAnalytics(hostname: string): boolean {
  return hostname === PRODUCTION_HOST;
}

export function loadAnalytics(doc: Document, hostname: string): void {
  if (!shouldLoadAnalytics(hostname)) return;
  const script = doc.createElement('script');
  script.defer = true;
  script.src = BEACON_SRC;
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: SITE_TOKEN }));
  doc.head.appendChild(script);
}
