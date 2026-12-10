"use client";

// W-S2 Something went wrong: any page that fails while rendering, below the
// root layout (so providers, fonts and global pieces still work).
import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { ErrorView } from "@/components/system/ErrorView";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    // Crash report (audit STORE-04); does nothing without a Sentry DSN
    Sentry.captureException(error);
  }, [error]);
  return <ErrorView error={error} retry={retry} />;
}
