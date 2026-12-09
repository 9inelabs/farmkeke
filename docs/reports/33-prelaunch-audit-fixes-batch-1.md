# 33: Pre-launch audit fixes, batch 1

- **Date:** 9 Dec 2026.
- **Based on:** the owner's decisions on `docs/audit-2026-12/00-FULL-AUDIT-REPORT.md`.
- **Commits:** `19c45ea` to `0c41719`, on `main`. Committed locally, not pushed.

## 1. What was built, by file

### SEC-04 (Critical): the test payment step is opt-in only

**Backend**

- `convex/lib/paystack.ts`:
  - `testStepOn()` is now true only when `PAYMENTS_TEST_STEP=true`. A missing key no longer turns it on.
  - New `paymentsHealth()` reports the key mode (`missing`, `test` or `live`) and whether the test step is on.
- `convex/admin/platform.ts`: new staff query `payments`, which returns `paymentsHealth()`.
- `convex/payments/config.ts` and `convex/convex.config.ts`: comments updated.

**Website**

- `web/src/app/admin/(portal)/platform/PlatformView.tsx`: new "Payments" panel. It shows red warnings when:
  - the Paystack key is missing;
  - the key is a test key;
  - the test step is on.
  It shows green when the live key is set and the test step is off.

**Tests**

- `convex-tests/setup.ts` (new, registered in `vitest.config.mjs`): every test starts with `PAYMENTS_TEST_STEP=true`, as on dev.
- The four tests that simulate production with a key now clear that setting.
- New test in `security.test.ts`, which checks that:
  - without a key, checkout refuses the free payment;
  - the order stays unpaid;
  - staff see `missing`, `test` or `live`;
  - shoppers can't read the payments status.

### STORE-01 (Critical): farmers can delete their account

**Backend**

- `convex/account.ts`: `deleteAccount` confirms with `confirmItsYou`. That accepts a farmer's 4-digit PIN or the account password, so farmers without an email can delete.
- `convex/accountsInternal.ts`:
  - The farm's open orders count as in progress, along with the farmer's own orders as a shopper.
  - On request, the farm goes into holiday mode straight away. It disappears from the shop, but existing orders can still be finished.
  - When the account is erased, the farm closes. It is suspended with the reason "Closed: the farmer deleted their account", `closedAt` is set, and the switch-off of its Paystack subaccount is scheduled.
  - Orders, ledger, reviews and documents are kept for the records the privacy policy describes. Any debt stays on the farm for staff.
- `convex/schema.ts`: new optional field `farms.closedAt`.
- `convex/payments/subaccounts.ts`: new internal action `deactivate`, which sends `PUT /subaccount/:code {active:false}`.
- `convex/admin/farmers.ts`: staff can't reactivate a closed farm (`FARM_CLOSED`).
- `convex/farms.ts`: a farmer whose deletion is waiting can't switch holiday mode off (`ACCOUNT_DELETING`).

**App**

- `app/settings/delete-account.tsx`:
  - Accounts without an email get a PIN field (number pad, 4 digits).
  - Opened from the farm side, the field asks for "PIN or password".
  - Farmers see an extra line explaining that the farm closes.
  - New error messages for a wrong PIN and a locked PIN.
- `app/(farm)/farm.tsx`: new "Account → Delete account" row on the Farm tab.

**Website**

- `web/src/app/(account)/account/delete/DeleteAccountView.tsx`: new "Selling on Farmkeke?" section explaining how farmers delete.
- `web/src/components/site/HelpCenter.tsx`: the public help answer "How do I delete my account?" now covers shoppers and farmers, and the email route for anyone who can't sign in. Google Play needs a public page like this.

**Tests**

- New test in `security.test.ts`, which checks that:
  - a wrong PIN is refused;
  - with an open order, deletion waits and the farm pauses;
  - the farmer can't reopen the farm while deletion is waiting;
  - once the order is declined, the hourly job closes the farm and deletes the user, and keeps the order;
  - staff can't reopen the farm.

### X-01: only orders that were sent out auto-close

- `convex/orders/system.ts`:
  - A paid delivery closes 2 days after payment only from "Out for delivery".
  - One still at `accepted`, `preparing` or `ready_for_rider` instead sends an `order_not_sent` alert to staff with `dispatch.manage`, once (it sets `unconfirmedFlaggedAt`).
- `convex-tests/after-sale.test.ts`: updated to check the alert and the close.

### SEC-05: sign-up code limits

**Backend: `convex/phoneAuth.ts`**

- `issueCode` limits, checked in this order:
  1. 5 per number an hour (unchanged).
  2. 8 per guest session an hour. Callers with no session share 20 an hour.
  3. 8 per app install an hour.
  4. An hourly total: 300 for new numbers, and a separate 300 for numbers that already belong to a farmer (Forgot PIN).
- The 50th code to new numbers in an hour alerts staff with `platform.manage` (`sms_codes_spike`), once.
- `sendCode` takes an optional `device`.
- No bot check, as decided.

**App**

- `src/lib/deviceId.ts` (new): a random per-install ID kept in AsyncStorage. It is not a hardware ID.
- `src/features/sell/usePhoneAuth.ts`: sends the install ID with each code request. The "too many codes" message no longer mentions a single number.

**Tests**

- `security.test.ts`, which checks:
  - the new-number total, and that Forgot PIN still works when it is used up;
  - the per-session and per-install limits;
  - the alert.

### STORE-02 and STORE-03: permissions (`app.json`)

**iOS**

- `expo-location`: `locationAlwaysAndWhenInUsePermission`, `locationAlwaysPermission` and `motionUsagePermission` are set to `false`.
- `expo-secure-store`: `faceIDPermission` is set to `false`.
- The build now declares only three permission texts, each specific to Farmkeke:
  - location while in use;
  - camera;
  - photo library.

**Android**

- `blockedPermissions` adds `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`.
- What remains: `INTERNET`, `VIBRATE`, coarse and fine location, and `CAMERA`.

### WEB-01 and WEB-04: site address and canonical links

- `web/next.config.ts`: a site address set as `http://` is upgraded to `https://` (local addresses excepted).
- `web/src/app/layout.tsx`: `alternates: { canonical: "./" }`, so every page gets its own canonical link on `https://farmkeke.com`. Pages that set their own keep it.

### PERF-01: farm earnings as running totals

**Backend**

- `convex/lib/ledgerTotals.ts` (new):
  - `applyEntry`;
  - `ledgerTotalsChanged`;
  - `setLedgerStatus`, which changes an entry's status and moves the totals with it.
- `convex/schema.ts`: new optional field `farms.ledgerTotals`, holding:
  - earned, commission and recovered amounts;
  - the number of paid orders;
  - the last payment;
  - `complete`.
- Wired into every ledger write:
  - `convex/lib/orders.ts` (`ledger`);
  - `convex/admin/payments.ts`;
  - `convex/payments/processor.ts`;
  - `convex/payments/refunds.ts`.
- `convex/earnings.ts`: uses the stored totals once they're complete. Until then it falls back to adding up the latest 2,000 entries, as before.
- `convex/maintenance.ts`: new `backfillLedgerTotals`, which works through farms in batches and reschedules itself until done.

**Tests**

- `split.test.ts`: checks that the stored totals equal a full recount, and that the backfill rebuilds them identically.

### SEC-10: rate-limit rows are pruned

- `convex/schema.ts`: new index `paymentRateLimits.by_windowStart`.
- `convex/maintenance.ts`: new `pruneRateLimits`, which deletes rows older than 2 days. Every window is an hour or less.
- `convex/crons.ts`: runs it daily.
- New test in `security.test.ts`.

### APP-04: reduce motion followed live

- `src/lib/useReduceMotion.ts` (new): follows `AccessibilityInfo` `reduceMotionChanged`.
- The hook replaces Reanimated's read-once `useReducedMotion` in:
  - `app/_layout.tsx`;
  - `ToastHost`, `PinPad`, `BottomSheet`, `PressableScale` and `Skeleton`;
  - `HomeView`.

### APP-03: app links

**App**

- `app.json`:
  - iOS: `associatedDomains: ["applinks:farmkeke.com"]`.
  - Android: a verified (`autoVerify`) intent filter for `/orders/`, `/shop/product/`, `/shop/farm/`, `/pay/` and `/reset-password`.
- `app/+native-intent.tsx`: maps those website paths to the app's screens:
  - `/orders/:id` and its sub-pages go to `/order/:id/...`;
  - `/shop/product/:id` goes to `/product/:id`;
  - `/shop/farm/:id` goes to `/farm/:id`;
  - `/pay/:token` and `/reset-password` keep the same path.

**Website**

- `web/public/.well-known/apple-app-site-association`: placeholder `APPLE_TEAM_ID`.
- `web/public/.well-known/assetlinks.json`: placeholder `ANDROID_SHA256_FINGERPRINT`.
- `web/next.config.ts`: Apple's file is served as JSON.

### Generated files

- `convex/_generated/api.d.ts`.
- `web/convex-spec/live-function-spec.json` and `admin-function-spec.json` (from `scripts/local-spec.mjs`).
- `web/src/convex/api.ts` and `admin.ts`.
- `convex-tests/modules.ts`.

## 2. Deviations from the decisions, and why

- **WEB-06: Next.js upgrade not done.**
  - `npm ci` in `web/` was done: the local install is now 16.4.6, matching the lockfile, and the production build passes with no security stop.
  - The upgrade to 16.5.x was blocked by Claude Code's auto-mode safety check, which refuses package installs in this session.
  - Approved command: `next upgrade --agent=security`. That starts an automated assistant whose changes can't be reviewed in advance. The plain equivalent, run in `web/`:
    `npm install --save-exact next@16.5.1 eslint-config-next@16.5.1`
- **STORE-04, SEC-01, ADM-02, UX-01 and WEB-05: not started.** Each needs packages installed (Sentry, dependency patches, Playwright, axe), which auto mode blocks here. They're ready to do once installs are allowed (section 6).
- **SEC-07 and SEC-08: postponed, by choice.**
  - "Return an error instead of throwing" would change 12 backend functions and how the app and website handle each of them.
  - A daily clean-up of untracked files is unsafe today: riders' photos and ID photos, pickup-point photos, category photos and banners are attached without going through `validateImageUpload`, so a sweep could delete real files.
  - Both need every file-attaching path to record its file first. That's a separate, careful batch.
- **X-01 and pickups:** farm pickups still close 2 days after their collect-by time. The audit item was about deliveries never sent out, and a pickup at `ready_for_collection` has reached its final state at the farm (the scan is optional). Say if pickups should alert staff instead.
- **STORE-01 and debt:** a farm that owes money can still be closed. The debt stays on the closed farm for staff. The decision didn't ask for deletion to be refused.
- **Test timeout:** `convex-tests/vitest.config.mjs` now allows 15 s per test, up from 5 s. The admin sign-in test hashes passwords and timed out twice on this machine before passing. This changes test settings only.

## 3. Bugs found and fixed along the way

- **PERF-01 "last paid" time:** the running total first stamped the last payment with the clock time, a few milliseconds off the entry's own creation time, so the backfill gave a slightly different value. The ledger helper now reads the saved entry and uses its creation time. Caught by the new test.

## 4. Verification

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` (app) | 0 errors |
| `npx tsc --noEmit -p convex` | 0 errors |
| `cd web && npx tsc --noEmit` | 0 errors |
| `npm.cmd test` in `convex-tests` | 123 of 123 pass, 17 files (5 new tests) |
| `cd web && npx next build` | Pass, 115 of 115 pages. With `NEXT_PUBLIC_SITE_URL=http://farmkeke.com`, robots and the sitemap show `https://farmkeke.com` (40 sitemap entries), and pages carry `<link rel="canonical" href="https://farmkeke.com/...">` |
| `npx expo export --platform android --platform ios` | Pass: Android 6.1 MB and iOS 5.8 MB bundles |
| `npx expo config --type introspect` | iOS permission texts: location while in use, camera and photos only. Android: `SYSTEM_ALERT_WINDOW`, storage and `RECORD_AUDIO` removed. Associated domain and verified intent filter present |

Not verified here:
- the farmer deletion screen on a real phone;
- app links (they need the Team ID, the fingerprint and a new build);
- the Payments panel against the production deployment.

## 5. Open questions and guesses

- **Code limits:** 8 per session and 8 per install an hour, 20 an hour shared by callers with no session, and an alert at 50. These are guesses at sensible levels.
- **Who gets the alerts:** spike alerts go to `platform.manage`, and "never sent out" alerts go to `dispatch.manage`.
- **Closed farms:** they keep their bank details on record. The decision only said to close them.

## 6. What's next

### Still to do from the decisions

1. **Needs package installs allowed in Claude Code** (or run the commands yourself):
   - WEB-06: Next.js 16.5.1, then test on a Vercel preview;
   - STORE-04: Sentry in the app and on the website;
   - SEC-01: patch updates for `convex`, `expo` and `expo-router`;
   - ADM-02, UX-01 and WEB-05: Playwright screenshots, WebKit and Firefox runs, and an axe accessibility scan.
2. **SEC-06** (guest delivery orders reach the farm only after phone or email verification). This changes checkout in the app and on the website. Next batch.
3. **ADM-01 and PERF-02** (dashboard counters), **ADM-03** (generated return types for the website), **SEC-09** (script policy, to test on a preview).
4. **SEC-07 and SEC-08** (upload clean-up, see section 2).

### Things only the owner can do

- **Deploy the backend:**
  - dev: `npx convex dev --once`;
  - production: `npx convex deploy`.
  - The schema adds optional fields and two indexes, so no data change is needed first.
- **Turn the test step on for dev:** `npx convex env set PAYMENTS_TEST_STEP true`. Without it, dev checkout shows "payments unavailable". Never set it on production.
- **Fill in the earnings totals**, once after each deploy:
  - dev: `npx convex run maintenance:backfillLedgerTotals`;
  - production: the same with `--prod`.
- **Check Admin → Platform → Payments on production.** It should be green: live key, no test step.
- **APP-02: iOS push**, once the Apple Developer account is active:
  1. In the Apple Developer account, open Certificates, IDs & Profiles → Keys → "+". Name it "Farmkeke push", tick Apple Push Notifications service (APNs), and continue. Download the `.p8` file (you can only download it once), and note the Key ID and your Team ID (top right of the page).
  2. Check that Identifiers → `com.farmkeke.app` exists and has Push Notifications ticked. EAS creates and ticks it on the first iOS build if you let it manage credentials.
  3. Run `eas credentials` → iOS → production → Push Notifications → "Add a new push key". Give it the `.p8` file, the Key ID and the Team ID. (EAS can also make the key for you at the first `eas build --platform ios`, if you answer yes.)
  4. Build: `eas build --platform ios --profile production`, then install through TestFlight.
  5. Test: allow notifications at the Home primer. From another device, place a test order to a farm signed in on the iPhone. Check that the banner shows with the app open, in the background, and fully closed.
- **WEB-01: main address in Vercel:**
  1. Vercel → the farmkeke.com project → Settings → Domains. Set `farmkeke.com` as the primary domain, and edit `www.farmkeke.com` to redirect (308) to `farmkeke.com`.
  2. Settings → Environment Variables: set `NEXT_PUBLIC_SITE_URL` = `https://farmkeke.com` for Production. Replace the current `http://farmkeke.com`.
  3. Deployments → Redeploy the latest production deployment.
  4. Open `https://farmkeke.com/robots.txt` and `https://farmkeke.com/sitemap.xml`. Every address should start with `https://farmkeke.com/`, and `https://farmkeke.com` should open without redirecting to www.
  5. If Google Search Console is set up, go to Sitemaps and resubmit `https://farmkeke.com/sitemap.xml`.
- **APP-03: placeholders to replace,** then rebuild the app and redeploy the website:
  - `APPLE_TEAM_ID` in `web/public/.well-known/apple-app-site-association`, with your Apple Team ID;
  - `ANDROID_SHA256_FINGERPRINT` in `web/public/.well-known/assetlinks.json`. Get it from `eas credentials` → Android → production → keystore → SHA-256 fingerprint. If Google Play signs the app, use the one in Play Console → App integrity → App signing.
- **Rebuild the app with EAS** after STORE-02, STORE-03, APP-03 and APP-04.
- **Pushing:** these commits are local. Pushing to `main` redeploys farmkeke.com, so it waits for your go-ahead.
