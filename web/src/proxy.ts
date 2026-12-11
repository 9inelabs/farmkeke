// Runs before every page request.
//
// 1. Content-Security-Policy with a fresh nonce per request (audit SEC-09,
//    10 Dec 2026, the owner chose the strict version): only scripts Next.js
//    marks with this request's nonce, and scripts they load ('strict-dynamic',
//    e.g. Paystack's checkout script), can run. An injected <script> can't,
//    which protects sessions (staff ones above all) from cross-site
//    scripting. Next.js reads the nonce from the request's CSP header and adds
//    it to its own scripts; that needs every page rendered per request, which
//    the root layout arranges (app/layout.tsx).
//
// 2. The Admin Portal's own host (lib/adminHost.ts, set in next.config.ts).
//    With one set:
//      admin.farmkeke.com/orders  → rewritten to the app/admin/orders route
//      admin.farmkeke.com/admin/… → redirected to the same page without /admin
//      farmkeke.com/admin/…       → the site's ordinary "page not found"
//    so the portal is only ever served on its own host, and the public site
//    never points to it: to anyone on farmkeke.com, /admin looks like any
//    other address that doesn't exist (no redirect that names the admin host). Every portal response
//    is marked noindex and never cached, and the admin host's robots.txt
//    blocks all crawling. Without an admin host the portal stays at /admin
//    (local dev, preview deployments).
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_HOST, portalPath } from "@/lib/adminHost";

const NOINDEX = "noindex, nofollow";
const isDev = process.env.NODE_ENV === "development";

/**
 * The policy for one request. Hosts are only those the site really uses.
 * `secure`: the page came over HTTPS (always on Vercel); a local `next start`
 * on http://localhost leaves out upgrade-insecure-requests, which would
 * otherwise send Safari to https://localhost for every file.
 */
function contentSecurityPolicy(nonce: string, secure: boolean) {
  const directives: [string, string[]][] = [
    ["default-src", ["'self'"]],
    // React needs eval only in development, for its error overlay
    ["script-src", ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : [])]],
    // Inline style attributes (React style props, Leaflet, motion) can't carry
    // a nonce; styles can't run code, so allowing them keeps the script rule strict
    ["style-src", ["'self'", "'unsafe-inline'", "https://*.paystack.co", "https://*.paystack.com"]],
    // Convex file storage (photos), map tiles, uploads previewed before sending
    ["img-src", ["'self'", "data:", "blob:", "https://*.convex.cloud", "https://*.tile.openstreetmap.org", "https://*.paystack.co", "https://*.paystack.com"]],
    ["font-src", ["'self'", "data:"]],
    [
      "connect-src",
      [
        "'self'",
        // The Convex backend: queries over a websocket, uploads, HTTP routes
        "https://*.convex.cloud",
        "wss://*.convex.cloud",
        "https://*.convex.site",
        // "Use my location": the address for a map pin
        "https://nominatim.openstreetmap.org",
        "https://*.paystack.co",
        // Crash reports (Sentry, audit STORE-04)
        "https://*.sentry.io",
        ...(isDev ? ["ws:", "http://localhost:*", "http://127.0.0.1:*"] : []),
      ],
    ],
    // Paystack's checkout opens in a frame over the pay page
    ["frame-src", ["https://*.paystack.co", "https://*.paystack.com"]],
    ["worker-src", ["'self'", "blob:"]],
    ["manifest-src", ["'self'"]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'", "https://*.paystack.co", "https://*.paystack.com"]],
    ["frame-ancestors", ["'none'"]],
    ...(secure ? ([["upgrade-insecure-requests", []]] as [string, string[]][]) : []),
  ];
  return directives.map(([name, values]) => [name, ...values].join(" ")).join("; ");
}

export function proxy(request: NextRequest) {
  // A fresh nonce for this request, carried to the page render in the request
  // headers and sent to the browser in the response
  const nonce = btoa(crypto.randomUUID());
  const forwarded = request.headers.get("x-forwarded-proto");
  const secure = (forwarded ?? request.nextUrl.protocol.replace(":", "")) === "https";
  const csp = contentSecurityPolicy(nonce, secure);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const withPolicy = <T extends NextResponse>(response: T) => {
    response.headers.set("Content-Security-Policy", csp);
    return response;
  };
  const next = () => withPolicy(NextResponse.next({ request: { headers: requestHeaders } }));

  if (ADMIN_HOST === null) return next();
  const url = request.nextUrl;
  const { pathname } = url;
  const underAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  // The Host header, not nextUrl: behind some servers nextUrl carries the
  // server's own name
  const host = (request.headers.get("host") ?? url.host).replace(/:\d+$/, "").toLowerCase();

  if (host !== ADMIN_HOST) {
    if (!underAdmin) return next();
    // Render the site's not-found page (status 404) by rewriting to a path no
    // route matches (folders starting with _ are never routes)
    const to = url.clone();
    to.pathname = "/_not-found";
    to.search = "";
    const response = withPolicy(NextResponse.rewrite(to, { request: { headers: requestHeaders } }));
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (pathname === "/robots.txt") {
    return new NextResponse("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": NOINDEX },
    });
  }
  if (pathname === "/sitemap.xml") return new NextResponse(null, { status: 404, headers: { "X-Robots-Tag": NOINDEX } });
  // Old /admin/… links and bookmarks: the same page, without the prefix
  if (underAdmin) {
    const to = url.clone();
    to.pathname = portalPath(pathname);
    return redirect(to);
  }

  const to = url.clone();
  to.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
  const response = withPolicy(NextResponse.rewrite(to, { request: { headers: requestHeaders } }));
  response.headers.set("X-Robots-Tag", NOINDEX);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function redirect(to: URL) {
  const response = NextResponse.redirect(to, 308);
  response.headers.set("X-Robots-Tag", NOINDEX);
  return response;
}

export const config = {
  // Pages only: not Next's own files or anything with a file extension (images,
  // fonts, icons), except the two crawler files the admin host answers itself
  matcher: ["/((?!_next/|.*\\..*).*)", "/robots.txt", "/sitemap.xml"],
};
