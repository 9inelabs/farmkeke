# 35: Pre-launch audit fixes, batch 3

- **Dates:** 10 and 11 Dec 2026.
- **Commits:** `119bf00`, `dd8b017` and `40fa94a`, on `main`.
- **Pushed:** no. These are local commits.
- **Owner's decisions:** the strict script policy for SEC-09; ADM-03 approved; package installs allowed; the owner is creating the Sentry account.

## 1. What was built, by file

### WEB-06: Next.js 16.5.1

- `web/package.json` and the lockfile: `next` and `eslint-config-next` 16.5.1, pinned exactly.

### SEC-01: dependency patches

- `package.json`: `expo` ~57.0.34 and `expo-router` ~57.0.32. These are the latest SDK 57 patches. SDK 58 would be a major upgrade, not a patch.
- `ws` is pinned to 8.23.0 with `overrides` in both `package.json` files:
  - 8.23.0 is out of the advisory's range (up to 8.22.2) and is four weeks old;
  - no Convex release at least two weeks old includes a fixed `ws`;
  - Convex itself stays at 1.46.
- `npm audit --omit=dev` results:
  - **Website:** 0 issues (it had 2).
  - **App:** 12 issues (it had 15). What remains:
    - build-time tools that don't ship to phones: `cross-spawn`, `minimatch`, `image-size`, `terser`, `@expo/fingerprint`, and `css-what`/`css-select` through svg tooling;
    - `query-string` and `decode-uri-component`, inside expo-router. The fixed `decode-uri-component` is a different module format, so forcing it would break the app. Expo has to ship the fix.

### STORE-04: Sentry crash reporting (off until DSNs are set)

**App**

- `@sentry/react-native` 7.11.0, the version Expo SDK 57 pairs with.
- `src/lib/sentry.ts`:
  - starts only when `EXPO_PUBLIC_SENTRY_DSN` is set, and never in development;
  - sends no user, no request data and no console logs;
  - blanks emails, phone numbers and pay/reset/checkout link tokens out of messages and breadcrumbs;
  - no performance tracing.
- `app/_layout.tsx`: starts Sentry, and the error screen reports what it caught.
- `metro.config.js`: `getSentryExpoConfig`, so bundles carry debug IDs for source maps.
- `app.config.js`: adds the Sentry Expo plugin only when `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` are all set. Builds without them are unchanged.

**Website**

- `@sentry/nextjs` 11.18.0.
- `web/src/lib/sentry.ts`: the same filtering, plus no cookies, headers or request bodies.
- `web/src/instrumentation-client.ts` and `web/src/instrumentation.ts`: start Sentry only with `NEXT_PUBLIC_SENTRY_DSN`, and report request errors.
- `web/src/app/error.tsx` and `global-error.tsx`: report the error they show.
- `web/next.config.ts`: `withSentryConfig`, which uploads source maps and then deletes them, only when the three Sentry build settings are set.

**Privacy policy**

- `web/src/content/legal/privacy.json` and the app copy (via `scripts/sync-legal.mjs`):
  - Sentry is listed as a processor, saying a report holds the error, the device or browser type, and the screen;
  - Sentry is added to the transfers-outside-Nigeria list;
  - the date is now 10 December 2026.

### SEC-09: strict script policy (the owner's choice)

- `web/src/proxy.ts`:
  - every page request gets a fresh nonce and a Content-Security-Policy with `script-src 'self' 'nonce-…' 'strict-dynamic'`;
  - only the hosts the site really uses are allowed: Convex (`*.convex.cloud` over HTTPS and websocket, `*.convex.site`), the OpenStreetMap tiles and Nominatim, Paystack (`*.paystack.co` and `*.paystack.com`, script, frame, style and form) and Sentry (`*.sentry.io`);
  - also `object-src 'none'`, `base-uri 'self'` and `frame-ancestors 'none'`;
  - `upgrade-insecure-requests` only when the request came over HTTPS (always on Vercel).
  - The Admin Portal host rewrite still works and carries the policy.
- `web/src/app/layout.tsx`:
  - `export const instant = false`, and it reads the request headers, so every page renders per request and Next.js adds the nonce to its own scripts (Next 16's documented way);
  - data marked "use cache" (shop listings, the footer) stays cached.
- **Trade-off (accepted):** pages are rendered on each visit instead of being served prebuilt, so first loads are a little slower and Vercel does more work.
- **Verified on a local production build:**
  - every one of the 22–27 scripts on each page carries a nonce;
  - it matches the response header and changes on every request;
  - no browser blocked anything.

### WEB-05, ADM-02 and UX-01: browser, layout and accessibility checks

**Website**

- Checked with Playwright: Chromium, Firefox and WebKit (Safari's engine), each at 390, 768 and 1366 px, across 19 public pages, the Admin Portal sign-in and the apply page.
- axe accessibility scan in Chromium.
- 171 page loads in all. Before the fixes, three kinds of problem:
  - **Safari:** the home page and the portal sign-in could be scrolled sideways by 260–1,000 px. Decorative images escaped their clipping boxes.
    - Fix: `overflow-x: clip` on `html` in `web/src/app/globals.css`, with a `hidden` fallback for browsers without `clip`. Sticky headers still work.
  - **Firefox, tablet:** the shop header's search box couldn't shrink, so Sign in and Cart were cut off.
    - Fix: `min-w-0` at every width in `web/src/components/layout/ShopHeader.tsx`.
  - **Contrast (axe, serious) on 12 pages:**
    - the "subtle" grey `#7a7e75` went from 3.8:1 to `#6b6f66`, which is at least 4.6:1 on white, the page background and the tint;
    - the paler `#9A9E95` text became the subtle grey in sign-in, pay, cart, area picker, filters, steps and dispute steps;
    - forest text on the lime card on the buyer protection page;
    - underlined links inside text on the contact page and form.
- **After the fixes: 171 page loads, 0 findings.** No blocked scripts, no page errors, no sideways scrolling, and no serious or critical accessibility issues.

**App**

- The app's web build at a small Android (360 px), a large Android (412 px), an iPhone SE (375 px) and an iPhone Pro Max (430 px).
- 13 screens: onboarding, welcome, home, categories, cart, orders, account, search, farms, farmer sign-up and its phone step, help, legal.
- 52 screen loads: no errors, nothing past the screen edge. Screenshots were checked by eye.

**Limitation**

- Admin Portal pages behind sign-in need a staff login, which needs an emailed code, so only the sign-in and apply pages were checked.
- The portal's other pages, at phone and tablet widths, still need a manual check, or a test staff account.

### SEC-06 follow-up: confirming from the order page

- `src/features/orders/useOrder.ts`, `web/src/components/orders/useOrder.ts`: a new `own` flag, true for the person's own order rather than one looked up with Find my order.
- `app/order/[id]/index.tsx`, `web/src/app/(shop)/orders/[orderId]/OrderView.tsx`: opening your own unconfirmed guest order goes to its order-placed screen, which has the confirm card.

## 2. Deviations and items not done

- **WEB-06:** the upgrade was done with `npm install` rather than `next upgrade --agent=security`. The agent mode makes changes that can't be reviewed in advance. The result is the same version.
- **ADM-03 (generated types) and SEC-07/SEC-08 (upload clean-up):** not done in this batch. The session hit its usage limit, so I wrapped up with everything else verified. They're next.

## 3. Bugs found and fixed

- The three website layout issues and the contrast issues above. All were there before this batch.
- **Test harness only, not the site:**
  - `upgrade-insecure-requests` made WebKit rewrite `http://localhost` files to `https://`, which looked like broken pages. The rule is now HTTPS-only, and production is unchanged.
  - My local static server for the app's web build compared paths with different slash styles on Windows.

## 4. Verification

| Command | Result |
| --- | --- |
| `npm.cmd test` in `convex-tests` | 125 of 125 pass |
| `npx tsc --noEmit` (app), `-p convex`, `web/` | 0 errors each |
| `cd web && npx next build` | Pass, 115 of 115 pages |
| `cd web && npx eslint src` | 0 errors (2 earlier warnings) |
| `npx expo export --platform android --platform ios` | Pass. Bundles about 7.5 MB, up from 6 MB, which is the Sentry SDK |
| `npx expo config --type introspect` | iOS permission texts are still location while in use, camera and photos |
| `npm audit --omit=dev` | Website 0; app 12 (see SEC-01) |
| Playwright website check (3 browsers × 3 widths × 19 pages) | 0 findings |
| Playwright app web check (4 sizes × 13 screens) | 0 findings |

## 5. Open questions

- None new.

## 6. What's next

### For the owner

- **Sentry**, once the account exists:
  - **EAS (app):** `EXPO_PUBLIC_SENTRY_DSN` (the app project's DSN). For readable stack traces also add `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` (secret).
  - **Vercel (website):** `NEXT_PUBLIC_SENTRY_DSN` (the website project's DSN), and optionally the same three build settings.
  - **Then:**
    - rebuild the app with EAS and redeploy the website;
    - in Play Console's Data safety form, declare "Crash logs" and "Diagnostics", collected, not shared, for app functionality;
    - in App Store Connect's App Privacy, add "Crash Data" and "Other Diagnostic Data", not linked to the user and not used for tracking.
- **After this is pushed:** check that Paystack checkout opens on farmkeke.com, and that the Admin Portal signs in. Both are allowed by the new script policy, but they can only be confirmed live.
- **Admin Portal check:** open each section on a phone and a tablet. Or create a test staff account and I'll run the browser check behind the sign-in.

### For the next batch

- ADM-03 (generated return types for the website).
- SEC-07 and SEC-08 (upload clean-up).
