// Links into the app while it's running. Paystack's return link is the
// in-app payment's own answer, handled by PayFlow, so it doesn't open a
// screen of its own while that payment is in progress.
//
// App links (audit APP-03, 9 Dec 2026): https://farmkeke.com links that open
// the app (app.json associatedDomains / intentFilters) arrive with the
// website's paths, which are mapped to the app's screens here. Every other
// link goes through as it is.
import { isPayReturn, paySession } from "@/features/checkout/paySession";

const SITE_HOSTS = new Set(["farmkeke.com", "www.farmkeke.com"]);

// Website path → app path, for the pages the app has (app.json lists the same prefixes)
const WEBSITE_TO_APP: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^\/orders\/([^/]+)\/problem\/sent\/?$/, (m) => `/order/${m[1]}/problem-sent`],
  [/^\/orders\/([^/]+)\/(chat|dispute|problem|refund|review)\/?$/, (m) => `/order/${m[1]}/${m[2]}`],
  [/^\/orders\/([^/]+)\/?$/, (m) => `/order/${m[1]}`],
  [/^\/shop\/product\/([^/]+)\/?$/, (m) => `/product/${m[1]}`],
  [/^\/shop\/farm\/([^/]+)\/?$/, (m) => `/farm/${m[1]}`],
  [/^\/(pay\/[^/]+|reset-password)\/?$/, (m) => `/${m[1]}`],
];

/** A farmkeke.com link as the app path it opens, or null when it isn't one. */
export function appPathForWebsiteLink(path: string): string | null {
  let url: URL;
  try {
    url = new URL(path);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !SITE_HOSTS.has(url.hostname.toLowerCase())) return null;
  for (const [pattern, to] of WEBSITE_TO_APP) {
    const m = url.pathname.match(pattern);
    if (m) return to(m) + url.search;
  }
  return "/";
}

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  try {
    if (!initial && paySession.open && isPayReturn(path)) return null;
    const fromWebsite = appPathForWebsiteLink(path);
    if (fromWebsite !== null) return fromWebsite;
  } catch {
    // Never block a link over these checks
  }
  return path;
}
