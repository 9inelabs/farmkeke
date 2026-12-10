// Browser crash reports (audit STORE-04). Off without NEXT_PUBLIC_SENTRY_DSN.
import * as Sentry from "@sentry/nextjs";
import { SENTRY_DSN, sentryOptions } from "@/lib/sentry";

if (SENTRY_DSN) Sentry.init(sentryOptions);
