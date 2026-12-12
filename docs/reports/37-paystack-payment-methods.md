# 37. Paystack payments: the ₦100 split minimum, method fallback, failed payments in Admin

Shoppers paying ₦100 (FK-10011) and ₦150 (FK-10012) saw "Paystack couldn't
open the payment just now", by card, bank transfer and USSD alike. The new
Failed payments list (part A) showed Paystack's reason for every attempt:

> split: Invalid sharing configuration, the total must be equal to or greater than 100

Paystack won't create a split whose farm shares add up to less than ₦100.
Both orders had ₦100 of products, so the farm's share after the 5% commission
was ₦95. The ₦500 order of 21 Nov had a ₦475 share, which is why it worked.

## 1. What was built, by file

### A. First commit: method fallback and failed payments in Admin

- `convex/payments/checkout.ts` (`start`):
  - If Paystack refuses a payment limited to the chosen method, it tries once
    more with no method limit, with the same reference and split.
  - Paystack's refusal messages (split and initialize) are written to the
    Convex logs.
- `convex/admin/money.ts`: staff query `failedPayments`, which returns the
  latest 20 failed attempts with Paystack's reason (`money.view`).
- `web/src/app/admin/(portal)/money/payments/PaymentsView.tsx`: a "Failed
  payments" table under Admin → Money → Payments.

### B. Second commit: the ₦100 split minimum

- `convex/lib/split.ts`:
  - New constant `MIN_SPLIT_KOBO = 10000`.
  - In `planSplit`, when the farm shares to send add up to less than ₦100,
    each share is held instead:
    - `heldKobo` records the share;
    - it's added to `recoveredKobo`, and `shareKobo` becomes 0;
    - no split is made, and the whole payment goes to Farmkeke;
    - the farm's `owedKobo` goes down by the share, a credit that the
      existing credit logic adds to its next order's share.
- `convex/schema.ts`: `heldKobo` is optional on `paymentAttempts.split[]`.
- `convex/lib/orders.ts` (`markCheckoutPaid`), when a share is held:
  - the ledger note says the share is held for the farm's next order;
  - the farmer's "Order paid" message says the share is under ₦100 and gets
    added to their next order's share.
- `convex/admin/money.ts`, `web/src/convex/returns/adminMoney.ts`,
  `PaymentsView.tsx`: Admin → Money → Payments shows "₦95 held for its next
  order (under Paystack's ₦100 minimum)".
- `convex-tests/split.test.ts`, two new tests:
  - the method fallback, plus the failed list (staff only);
  - a ₦100 order: no split, no split code, the order's share is 0 with ₦95
    recovered, the farm is owed ₦95, and the farmer is told. The next ₦4,500
    order's split sends ₦4,275 + ₦95, and the credit goes back to 0. Admin
    payments show the held amount.
- Regenerated: `web/src/convex/backend/*` (`gen-web-types`),
  `convex-tests/modules.ts`.

## 2. Deviations from the spec and why

- The spec says Farmkeke never holds shoppers' money. For payments where the
  farm shares come to under ₦100, it now does until the farm's next sale,
  because Paystack can't split them. The alternative was refusing these
  orders outright.
- Refunds still work: a full refund charges the farm its products-minus-
  commission, which cancels the held credit.
- If the farm never sells again, staff can see the credit on Admin → Money →
  Farms.

## 3. Bugs found and fixed

- Payments whose farm shares were under ₦100 could never be paid. This only
  surfaced against live Paystack; the test mocks accepted any split. The
  mocks now enforce the same minimum.
- My first guess, payment methods not switched on in Paystack, was wrong.
  The fallback from part A stays as a safeguard.

## 4. Verification

- `cd convex-tests && npx vitest run`: 18 files, 130 tests passed.
- `npx tsc --noEmit -p convex`, `npx tsc --noEmit -p .` (app),
  `web: npx tsc --noEmit`: clean.
- `web: npx eslint` on PaymentsView.tsx: clean.
- `web: NEXT_PUBLIC_CONVEX_URL=<dev> npm run build`: passed.

## 5. Open questions or decisions that had to be guessed

- Paystack's minimum is assumed to be on the total of the shares, as its
  message says, not on each farm's share.
- Held shares are paid only with the farm's next order. A minimum order value
  is an alternative if the owner prefers Farmkeke never to hold anything.

## 6. What's next

- Run `npx convex deploy` (schema change: one optional field).
- Retry FK-10012.
