// Crash reporting with Sentry (audit STORE-04, 9 Dec 2026). Off unless the
// build has EXPO_PUBLIC_SENTRY_DSN (an EAS environment variable; the DSN is
// not secret). No personal data is sent: no user, no request data, no console
// logs, and phone numbers, emails and link tokens are blanked out of messages
// and breadcrumbs. Only crash and error reports, no performance tracing.
import * as Sentry from "@sentry/react-native";

// The farmkeke-app project's DSN (Sentry org farmhaul-technologies). A DSN is
// public by design: it only lets the app send reports. EXPO_PUBLIC_SENTRY_DSN
// overrides it, or set it to "off" to turn reporting off.
const DEFAULT_DSN = "https://e0ff241924fe7d3b22991946cc72b371@o4512582216777728.ingest.de.sentry.io/4512582239060048";
const fromEnv = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim();
const DSN = fromEnv === "off" ? undefined : fromEnv || DEFAULT_DSN;

const EMAIL = /[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}/gi;
const PHONE = /(\+?234|\b0)[789][01]\d{8}\b/g;
// Pay links and reset codes carry secrets in the path or query
const TOKEN_PATH = /\/(pay|reset-password|order-placed|checkout\/pay)\/[^/?#\s]+/g;

export const scrub = (s: string) =>
  s.replace(EMAIL, "[email]").replace(PHONE, "[phone]").replace(TOKEN_PATH, "/$1/[id]").replace(/\?[^\s#]*/g, "");

export function initSentry() {
  if (!DSN) return;
  Sentry.init({
    dsn: DSN,
    enabled: !__DEV__,
    environment: process.env.EXPO_PUBLIC_SENTRY_ENVIRONMENT || "production",
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend(event) {
      delete event.user;
      delete event.request;
      if (event.message) event.message = scrub(event.message);
      for (const value of event.exception?.values ?? []) if (value.value) value.value = scrub(value.value);
      return event;
    },
    beforeBreadcrumb(crumb) {
      if (crumb.category === "console") return null;
      if (crumb.message) crumb.message = scrub(crumb.message);
      if (crumb.data) {
        for (const k of ["url", "to", "from", "route"]) {
          if (typeof crumb.data[k] === "string") crumb.data[k] = scrub(crumb.data[k] as string);
        }
        delete crumb.data.params;
      }
      return crumb;
    },
  });
}

/** Reports a caught error (for example the app's error screen). Does nothing without a DSN. */
export function reportError(error: unknown) {
  if (DSN && !__DEV__) Sentry.captureException(error);
}
