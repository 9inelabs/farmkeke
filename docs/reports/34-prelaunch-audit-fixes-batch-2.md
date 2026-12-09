# 34: Pre-launch audit fixes, batch 2

- **Date:** 9 Dec 2026.
- **Commits:** `adcedc5` (ADM-01 and PERF-02) and `2dfcd60` (SEC-06), on `main`.
- **Pushed:** no. These are local commits.
- **Follows:** `33-prelaunch-audit-fixes-batch-1.md`.

## 1. What was built, by file

### ADM-01 and PERF-02: dashboard totals

**Backend**

- `convex/lib/orderCounts.ts` (new):
  - keeps how many orders are in each status, in the existing `counters` table (`orders-status:<status>`);
  - `orderStatusChanged` runs on every status change. There are only two places a status changes:
    - `checkout.place`, when an order is created;
    - `lib/orders.transition`, for every later move.
  - `orderCounts` returns `null` until the backfill has run.
- `convex/maintenance.ts`: new `backfillOrderCounts`. It counts one in-progress status per run, schedules the next, then marks the counters ready.
- `convex/admin/dashboard.ts`:
  - The "orders right now" pipeline now reads the counters, which are exact. Before, it read up to 500 orders per status and re-read them on every order change.
  - Until the backfill runs, it falls back to reading orders.
  - New `atLeast` flags mark figures that hit their read limit: new accounts (1,000), active farms (1,000), live products (2,000), and the pipeline before the backfill.

**Website**

- `web/src/app/admin/(portal)/DashboardView.tsx`: figures that hit a limit show as "1,000+" instead of a number that's too low. The week chart and money pages already said when they were capped.

**Tests**

- New test in `security.test.ts`, which checks that:
  - the counts are read from the orders before the backfill;
  - they come from the counters after it;
  - they stay exact through a new order and a decline;
  - the `atLeast` flags are off.

### SEC-06: guest delivery orders need a confirmed contact

The owner's choice: **text or email**. Recorded as a fifth allowed text event in the SMS policy note.

**How it works**

- A guest who hasn't confirmed a contact yet places a delivery order. It's created as `awaiting_verification`:
  - farms never list that status;
  - no farm alert goes out;
  - the 24-hour clock doesn't start.
- The order-placed screen, in the app and on the website, shows "Almost done" and a **Confirm your order** card:
  - "Text 0803 *** 4567" (when texts are on);
  - "Email ad•••@…" (when the guest gave an email).
- A 6-digit code works for 10 minutes and 5 tries.
- **A right code:**
  - moves the orders to `placed`;
  - starts the farm's 24 hours;
  - alerts the farm and the shopper, exactly as before;
  - marks the guest confirmed, so their later delivery orders go straight through.
- **Never confirmed:** after 24 hours the order expires, the stock goes back, and only the shopper is told.
- **Not affected:** signed-in accounts, and pickup orders.

**Backend**

- `convex/schema.ts`:
  - new order status `awaiting_verification`;
  - new field `users.contactVerifiedAt`.
- `convex/lib/orders.ts`: `awaiting_verification` can move to `placed`, `expired` or `cancelled`.
- `convex/lib/sendToFarm.ts` (new): the "hand the order to the farm" step, moved out of `checkout.place` (the 24 hours, expiry job, farm alert and shopper alert), so placing and confirming share it.
- `convex/checkout.ts`:
  - `place` holds a new guest's delivery orders;
  - it returns `needsVerification`.
- `convex/guestVerify.ts` (new):
  - `status` returns `null`, rather than an error, when the checkout isn't the caller's;
  - `sendCode` sends the code by text or email;
  - `issue` (internal) stores the code;
  - `confirm` checks the code and hands the orders to the farms;
  - limits per checkout (5 an hour), per session (8), per install (8), and a total of 300 texts an hour;
  - codes are hashed in `phoneCodes` under the key `checkout:<id>`;
  - texts are logged in `smsLog` as "Guest order code (hidden)".
- `convex/lib/emails.ts`: new `orderCodeEmail`.
- `convex/orders/system.ts`: `expireUnanswered` also expires guest orders unconfirmed after 24 hours.

**App**

- `src/features/checkout/ConfirmContact.tsx` (new), shown by `app/order-placed/[checkoutId].tsx`.
- `src/features/orders/status.ts`: the badge reads "Confirm to send".

**Website**

- `web/src/components/checkout/ConfirmContact.tsx` (new), shown by `web/src/app/(focus)/order-placed/[checkoutId]/PlacedView.tsx`.
- `web/src/convex/returns/orders.ts`: new stage and badge.
- `web/src/components/admin/labels.ts`: staff see "Guest hasn't confirmed (farm can't see it)".

**Tests**

- New test in `security.test.ts`, which checks that:
  - the order is held, and the farm gets no alert and can't accept it;
  - another user can't see or confirm it;
  - a wrong code is refused;
  - the right code sends it to the farm, with a 24-hour deadline and an alert;
  - the guest's next order goes straight through;
  - an unconfirmed order expires after a day and its stock comes back.
- The guests in the existing test seeds are marked as already confirmed. Those tests cover other flows.

### Generated files

- `convex/_generated/api.d.ts`.
- `web/convex-spec/*.json`.
- `web/src/convex/api.ts` and `admin.ts`.
- `convex-tests/modules.ts`.

## 2. Deviations, and items not done in this batch

- **A guest who leaves the order-placed screen before confirming:**
  - their order shows "Confirm to send", but the confirm card is only on the order-placed screen;
  - they can reopen it from the link the app and website keep for the checkout, but the order detail page doesn't link back yet;
  - the order expires after a day if they never confirm;
  - follow-up: add the card, or a link to it, on the order detail page.
- **SEC-09 (script policy): needs your decision before building.**
  - A nonce-based `script-src` gives every page view its own nonce, so pages can't be prebuilt.
  - The website uses Next's cache components and prerenders 115 pages. Nonces would make every page render on each request: slower first loads, and more Vercel usage.
  - The alternative is a hash- or allow-list-based policy that keeps static pages, with weaker protection.
  - Which trade-off do you prefer?
- **ADM-03 (generated return types): needs a check first.**
  - Importing the backend's generated types means the website build reads files outside `web/`, in the repo's `convex/` folder.
  - Turbopack's root is set to `web/`, and whether Vercel's project root allows this needs testing on a preview deploy before switching every page over.
- **SEC-07 and SEC-08 (upload clean-up):** still waiting, for the reason in report 33. Every path that attaches a file needs to record it first.
- **Still blocked by package installs:** STORE-04 (Sentry), WEB-06 (Next.js 16.5.1), SEC-01 (dependency patches), and ADM-02, UX-01 and WEB-05 (Playwright, axe).

## 3. Bugs found and fixed

- None in the existing code.
- My first SEC-06 test assumed only the idle order would expire. Moving the clock a day forward also expired the farm's two unanswered orders, which is correct behaviour, so the test now checks that all the stock is back.

## 4. Verification

| Command | Result |
| --- | --- |
| `npm.cmd test` in `convex-tests` | 125 of 125 pass, 17 files |
| `npx tsc --noEmit` (app), `-p convex`, `web/` | 0 errors each |
| `cd web && npx next build` | Pass, 115 of 115 pages |
| `cd web && npx eslint src` | 0 errors, 2 warnings (the same two as before) |
| `npx expo export --platform android --platform ios` | Pass |

Not verified here:
- the confirm card on a real phone;
- a real text or email arriving.

## 5. Open questions

- **Limits:** 5 codes per checkout, 8 per session and 8 per install an hour, and 300 guest-code texts an hour in total. These are guesses.
- **How long confirmation lasts:** a confirmed guest stays confirmed for that guest session. A new install or a cleared app is a new guest, and confirms again.

## 6. What's next

### For the owner, after deploying the backend

- **Fill in the order counters**, once on each deployment:
  - dev: `npx convex run maintenance:backfillOrderCounts`;
  - production: the same with `--prod`.
  - Until then the dashboard reads orders as before.
- **Check guest emails:** `AUTH_RESEND_KEY` and `AUTH_EMAIL_FROM` must be set on production, or guests who choose email won't get a code.
- **Texts:** guest codes go through the same Termii set-up as the other codes.
- **Still to do from report 33:**
  - `PAYMENTS_TEST_STEP=true` on dev only;
  - `backfillLedgerTotals`;
  - the Vercel domain and site address;
  - the app link placeholders.

### For the next batch

- Your answers on SEC-09 (pages rendered on each request, or a weaker static policy) and ADM-03 (test on a Vercel preview first).
- SEC-07 and SEC-08, built carefully.
- The guest confirm card on the order detail page.
- Allow package installs in Claude Code (or run the commands in report 33) for Sentry, the Next.js upgrade, the dependency patches and the Playwright and axe checks.
