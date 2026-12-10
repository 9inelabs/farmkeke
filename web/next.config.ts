import path from "node:path";
import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

// The Admin Portal's own host (src/lib/adminHost.ts, src/proxy.ts):
// NEXT_PUBLIC_ADMIN_HOST when it's set, otherwise admin.farmkeke.com on Vercel
// production builds. Preview and local builds keep the portal at /admin.
// Read when the site is built, so a change needs a redeploy.
const adminHost = process.env.NEXT_PUBLIC_ADMIN_HOST?.trim() || (process.env.VERCEL_ENV === "production" ? "admin.farmkeke.com" : "");

// The website's public address for absolute links: share images, canonical
// URLs, the sitemap, robots.txt and QR codes (src/lib/siteUrl.ts).
// NEXT_PUBLIC_SITE_URL when set, but never a localhost address on Vercel: a
// value copied from .env.local there sent link previews to localhost:3000.
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(envSiteUrl);
// Audit WEB-01 (9 Dec 2026): a public address set as http:// is upgraded to
// https://, so robots.txt, the sitemap and canonical links never point at the
// insecure address (the live site had NEXT_PUBLIC_SITE_URL=http://farmkeke.com).
const secureSiteUrl = isLocal ? envSiteUrl : envSiteUrl.replace(/^http:\/\//i, "https://");
const siteUrl = secureSiteUrl && !(isLocal && process.env.VERCEL) ? secureSiteUrl : "https://farmkeke.com";

const nextConfig: NextConfig = {
  cacheComponents: true,
  env: { FARMKEKE_ADMIN_HOST: adminHost, FARMKEKE_SITE_URL: siteUrl },
  partialPrefetching: true,
  // web/ sits inside the mobile app's repo, which has its own lockfile.
  turbopack: {
    root: path.resolve(process.cwd()),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
  images: {
    // Product, farm and profile photos are served from Convex file storage.
    remotePatterns: [{ protocol: "https", hostname: "*.convex.cloud", pathname: "/api/storage/**" }],
  },
  // The page was /escrow before the Paystack split (Farmkeke no longer holds payments)
  async redirects() {
    return [
      { source: "/escrow", destination: "/buyer-protection", permanent: true },
      // The "payment released" page went with the confirm step
      { source: "/orders/:orderId/released", destination: "/orders/:orderId", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site may show these pages in a frame (stops clickjacking, e.g. on the Admin Portal)
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Location is used to find the shopper's area; nothing needs the camera or microphone
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        // App links (audit APP-03): Apple reads this file as JSON. APPLE_TEAM_ID
        // in it is a placeholder until the Apple Developer account is active.
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
      {
        // The Admin Portal is never cached by shared caches, and never indexed
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

// Audit STORE-04: with SENTRY_AUTH_TOKEN (secret), SENTRY_ORG and
// SENTRY_PROJECT set on Vercel, the build uploads source maps to Sentry so
// crash reports show the real code. Without them the build is unchanged.
const sentryUpload = Boolean(process.env.SENTRY_AUTH_TOKEN && process.env.SENTRY_ORG && process.env.SENTRY_PROJECT);

export default sentryUpload
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      silent: true,
      telemetry: false,
      sourcemaps: { deleteSourcemapsAfterUpload: true },
    })
  : nextConfig;
