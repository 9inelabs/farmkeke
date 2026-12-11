// Crash reporting with Sentry (audit STORE-04, 9 Dec 2026), shared by the
// browser (instrumentation-client.ts) and the server (instrumentation.ts).
// Off unless NEXT_PUBLIC_SENTRY_DSN is set on Vercel (the DSN is not
// secret). No personal data is sent: no user, cookies, headers or request
// bodies, no console logs, and emails, phone numbers and link tokens are
// blanked out. Only error reports, no performance tracing.
import type { BrowserOptions } from "@sentry/nextjs";

// The farmkeke-web project's DSN (Sentry org farmhaul-technologies). A DSN is
// public by design: it only lets the site send reports. NEXT_PUBLIC_SENTRY_DSN
// overrides it, or set it to "off" to turn reporting off.
const DEFAULT_DSN = "https://4f3336dd081e28b4e2beb9b5100fc6ed@o4512582216777728.ingest.de.sentry.io/4512582239256656";
const fromEnv = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
export const SENTRY_DSN = fromEnv === "off" ? undefined : fromEnv || DEFAULT_DSN;

const EMAIL = /[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}/gi;
const PHONE = /(\+?234|\b0)[789][01]\d{8}\b/g;
// Pay links, reset links and checkout pages carry secrets or ids in the path
const TOKEN_PATH = /\/(pay|reset-password|order-placed|checkout\/pay|orders)\/[^/?#\s]+/g;

export const scrub = (s: string) =>
  s.replace(EMAIL, "[email]").replace(PHONE, "[phone]").replace(TOKEN_PATH, "/$1/[id]").replace(/\?[^\s#]*/g, "");

type Event = Parameters<NonNullable<BrowserOptions["beforeSend"]>>[0];
type Crumb = Parameters<NonNullable<BrowserOptions["beforeBreadcrumb"]>>[0];

export const sentryOptions = {
  dsn: SENTRY_DSN,
  enabled: Boolean(SENTRY_DSN) && process.env.NODE_ENV === "production",
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV || "production",
  sendDefaultPii: false,
  tracesSampleRate: 0,
  beforeSend(event: Event) {
    delete event.user;
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers;
      delete event.request.data;
      delete event.request.query_string;
      if (event.request.url) event.request.url = scrub(event.request.url);
    }
    if (event.message) event.message = scrub(event.message);
    for (const value of event.exception?.values ?? []) if (value.value) value.value = scrub(value.value);
    return event;
  },
  beforeBreadcrumb(crumb: Crumb) {
    if (crumb.category === "console") return null;
    if (crumb.message) crumb.message = scrub(crumb.message);
    if (crumb.data) {
      for (const k of ["url", "to", "from"]) if (typeof crumb.data[k] === "string") crumb.data[k] = scrub(crumb.data[k] as string);
    }
    return crumb;
  },
};
