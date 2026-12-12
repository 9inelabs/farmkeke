# 38 Held payments and staff-released payouts

Shoppers' money no longer splits to farms at payment. It stays in Farmkeke's
Paystack balance until the shopper confirms delivery (or staff confirm by
phone). A Super Admin or Finance staff member then releases each farm's ready
money with one button. Paystack sends it to the farm's bank account as one
transfer. The farm pays the Paystack transfer fee out of that payout.

## 1. What was built, by file

### Backend (convex/)

- `schema.ts`
  - Orders gain `confirmedVia` (shopper, pickup_code, staff), `confirmedById`, `confirmNote`, `heldAt` and `payoutId`, plus the index `by_farmId_and_escrow`.
  - The ledger gains the kinds `hold` and `transfer_fee`.
  - Payouts gain `grossKobo`, `debtKobo`, `feeKobo` and `releasedBy`.
- `lib/permissions.ts`: new permission `payouts.release`. The Finance role gets it; Founder and Admin get it through ALL_PERMISSIONS.
- `lib/split.ts` and `payments/checkout.ts`: no `/split` is sent to Paystack, and `FARM_NOT_READY` is gone. A farm without a working subaccount can still be paid for.
- `lib/orders.ts`
  - `markCheckoutPaid` marks each order held with the farm's share and writes a `hold` ledger line.
  - `refundOrder` and `endWithFullRefund` take a refund from the held share before release. After release, the refund becomes farm debt as before.
- `lib/payouts.ts` (new)
  - `payoutState`: ready, waiting, problem or paid.
  - `afterTransferFee`: the fee bands.
  - `payoutAmounts`: the gross amount, minus debt, minus the fee.
- `payments/payouts.ts` (new)
  - Creates the Paystack transfer recipient, which is cached in `payoutRecipients`.
  - Sends the transfer from balance.
  - Handles the transfer.success, transfer.failed and transfer.reversed results.
  - Writes ledger lines and notifies the farm.
- `http.ts`: the Paystack webhook routes `transfer.*` events to the payout handlers.
- `payments/processor.ts`: re-sends pending payouts whose result never came, up to `MAX_PAYOUT_ATTEMPTS` (5). After that the payout is marked failed and staff are told.
- `admin/payouts.ts` (new)
  - `queue`: ready by farm, delivered but not confirmed, problems.
  - `history`
  - `confirmByPhone`: a note is required.
  - `release`: one transfer per farm covering all its ready orders.
  - `retry`
  - `remindShopper`
- `orders/consumer.ts`
  - `confirmReceipt`, and `canConfirmReceipt` on the order detail.
  - For held orders, a shopper can report a problem until the payout is released (`reportBy` is null).
- `orders/farmer.ts`
  - `payoutView` and `expectedKobo` for each order.
  - A pickup-code collection counts as confirmation.
- `earnings.ts`: `expected` (ready, waiting, problem) and `payouts`, with an order count for each payout.
- `admin/money.ts`: the overview adds `heldKobo`, `heldOrders`, `readyFarms` and `payoutsFailed`. Wording updated.
- `orders/system.ts`: when an unconfirmed held order closes, its money stays held. It is never released automatically.
- `accountsInternal.ts`: a farm can't delete its account while it has held money waiting for a payout or a payout still sending.
- `disputes.ts`, `admin/disputes.ts`, `admin/orders.ts`, `admin/dispatch.ts`, `admin/payments.ts`, `admin/exports.ts`, `payments/bank.ts`: held-aware logic and wording.
- `lib/emails.ts` and `notifications/store.ts`
  - The delivered email for a held order asks the shopper to confirm they received it, or report a problem.
  - All "Paystack sends your share" and "within a day" texts were rewritten for the held model.
- Subaccounts retired:
  - `crons.ts` no longer runs the hourly subaccount sync.
  - `admin/farmerRequests.ts` (on approval) and `payments/bank.ts` (on a bank change) no longer create subaccounts.
  - `payments/subaccounts.ts` is kept for reference. Its staff alert now says a failure doesn't stop payments.

### Admin Portal (web/src/app/admin, web/src/components/admin)

- `money/payouts/page.tsx` and `PayoutsView.tsx` (new), at Admin, Money, Payouts to farms. They have four tabs:
  - **Ready to pay**: one card per farm and a Release button. The confirm dialog shows the gross amount, the debt taken off, the transfer fee and the amount sent.
  - **Delivered, not confirmed**: the shopper's phone as a call link, "Confirmed by phone" with a required note, and "Remind shopper".
  - **Problem reported**
  - **Sent and failed**: with "Send again" for a failed payout.
- `nav.ts` and `AdminShell.tsx`: a new nav item with a badge for farms ready to pay plus failed payouts. "Farm accounts" is now "Farm debts".
- `labels.ts`, `errors.ts` and `routes.ts`: payout statuses, confirmation methods, audit labels and error messages.
- `money/MoneyView.tsx`: "Held for farms now" tiles.
- `money/farms/*`: debts only. The Paystack subaccount tab was removed.
- `money/payments/*`: a "Farms paid" column and wording.
- Order, dispute, farm, dispatch, rules and exports views: held-aware wording.

### Website (web/src/app/(shop), (site), components)

- Shopper order page
  - "Yes, I've received it" and "Report a problem" when the order can be confirmed.
  - A "Confirm it arrived" timeline step.
  - The report-a-problem line for held orders.
- Copy: buyer protection, how it works, sell, home, help centre, cart, checkout, product page, order placed, account pages and the problem page.
- Legal: the terms, refunds, delivery, farmer terms and privacy pages were rewritten for held payments. Their updated date is 12 December 2026.

### App (src/features, app/)

- `features/orders/OrderView.tsx` and `steps.ts`: the shopper's confirm-receipt button and the held close step.
- `features/farm/EarningsView.tsx`
  - An "Expected from Farmkeke" hero (ready, waiting, paid). It is a reference figure, not a wallet.
  - A problem notice and a payouts list.
- `features/farm/DashboardView.tsx`: an "Expected from Farmkeke" figure.
- `features/farm/FarmOrderView.tsx`
  - A payout status for each order.
  - The timeline steps "Confirmed by the buyer" and "Paid to your bank".
- `features/farm/money.tsx`: the Paystack transfer fee and "Sending" rows.
- Copy: help content, farmer help, onboarding, checkout, the order placed page, the sell flow, the bank step and the problem form.

### Tests (convex-tests/)

- `split.test.ts` was renamed to `held.test.ts` and rewritten, with 15 tests:
  - payout sums;
  - permissions (Support is denied);
  - a failed transfer and a retry with a fresh reference;
  - transfer.reversed;
  - the processor giving up after 5 attempts;
  - farmer expected payouts;
  - a small share with no ₦100 minimum;
  - remind shopper;
  - account deletion waiting on held money;
  - farm approval creating no subaccount.
- `flow.test.ts`
  - The main flow goes held, confirm receipt, release (fee ₦25, ₦8,525 sent), transfer.success.
  - Cancels while held, debt taken off a payout, a debt larger than the payout, and a live Paystack transfer recipient and webhook.
- `after-sale.test.ts` and `emails.test.ts`: updated for the held model.

## 2. Deviations from the spec and why

- **Payouts go to the farm's bank account, not "into the subaccount".** Paystack can't move money from the main balance into a subaccount. A subaccount only receives money through a split at payment time. Releasing therefore uses Paystack Transfers to the same bank account the subaccount was set up with.
- **Subaccounts are retired.** Without splits, a subaccount has no use. Syncing stopped, and the stored codes are left as they are.
- **Orders paid under the old split are unchanged.** The farm was already paid, so they never appear in the payout queue.
- **The ₦100 split-minimum hold from phase 37 is gone.** Every share is held now. A share smaller than the transfer fee can't be sent alone, and is shown with NOTHING_TO_SEND.

## 3. Bugs found and fixed

- `payoutAmounts` returned a negative amount when the money owed was smaller than the transfer fee. It now returns 0, and release refuses with NOTHING_TO_SEND.
- `freshReference` stripped the counter when retrying, turning `FKP-10001` into `FKP-2`. Paystack would reject that as a clash with a different payout's reference. It now keeps the base (`FKP-10001-2`). The retry test caught this.
- The website's `OrderDetail` type had no `canConfirmReceipt`. This only showed up in web tsc, and was added to `convex/returns/orders.ts`.
- The app had a duplicate `actions` style key in the order view. It was renamed to `stackedActions`.

## 4. Verification

All commands were run from the repo root unless a directory is named.

- `node scripts/sync-generated-api.mjs`: 113 modules.
- `node scripts/gen-web-types.mjs`: wrote 119 declaration files.
- `cd convex-tests && node genmodules.mjs`: 118 modules.
- `npx tsc --noEmit -p convex`: clean.
- `npx tsc --noEmit -p .` (app): clean.
- `cd web && npx tsc --noEmit -p .`: clean.
- `cd convex-tests && npx vitest run`: 18 files, 134 tests passed.
- `cd web && npx eslint <changed files>`: clean. The app has no eslint config.
- `cd web && NEXT_PUBLIC_CONVEX_URL=https://incredible-wolf-877.eu-west-1.convex.cloud npm run build`: compiled successfully, including `/admin/money/payouts`.

## 5. Open questions and guesses

- **The transfer fee bands are assumed:** ₦10 up to ₦5,000, ₦25 up to ₦50,000 and ₦50 above. Check them against the Paystack account's pricing and change `afterTransferFee` in `lib/payouts.ts` if they differ.
- **Paystack setup is needed before the first release:**
  - enable Transfers;
  - turn off the transfer OTP, so an API release doesn't wait for a code;
  - keep enough balance for transfers;
  - make sure the webhook receives transfer events. It uses the same URL as now.
- **Pickup point collections marked by staff count as delivered, not confirmed.** Only the shopper's pickup code or the shopper's own "Collected" counts as confirmation. Staff can still confirm by phone.
- Existing database roles were created before `payouts.release` existed. Finance staff only get it after running the grant command below.

## 6. What's next

- Deploy:
  - `npx convex deploy`
  - `npx convex run admin/setup:grantBuiltInPermission '{"permission":"payouts.release"}'`
- Do the Paystack setup above, then make one small real release to a test farm and watch for transfer.success.
- Later: a "release all ready farms" bulk action if the queue grows large.
