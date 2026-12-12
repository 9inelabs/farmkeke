# 37. Paystack payment methods: fallback and failed-payments list

Shoppers paying by bank transfer (₦150, FK-10012) and USSD (₦100, FK-10011)
saw "Paystack couldn't open the payment just now". Card payments worked. Paystack refuses
a payment limited to a method the business hasn't switched on, so the likely
cause is Bank Transfer and USSD not being enabled on the live Paystack account.

## 1. What was built, by file

- `convex/payments/checkout.ts` (`start`):
  - If Paystack refuses to open a payment limited to the chosen method, it
    tries once more with no method limit, so Paystack's page offers every
    method the account accepts.
  - The retry uses the same reference and split; a refused initialize creates
    nothing at Paystack.
  - Paystack's refusal messages (split and initialize) are now written to the
    Convex logs.
  - When both tries fail, the attempt's `failureReason` keeps both messages.
- `convex/admin/money.ts`: new staff query `failedPayments`, which returns the
  latest 20 failed attempts with method, amount, shopper and Paystack's
  reason. It needs the `money.view` permission.
- `web/src/app/admin/(portal)/money/payments/PaymentsView.tsx`: a "Failed
  payments" table under Admin → Money → Payments. It's hidden when there are
  none.
- `convex-tests/split.test.ts`: a new test covering:
  - a bank transfer payment refused for its method opens on the second try,
    with the same reference and split;
  - a payment refused both ways shows in `failedPayments` with Paystack's
    reason;
  - shoppers can't read that list.
- Regenerated: `web/src/convex/backend/admin/money.d.ts`,
  `convex-tests/modules.ts`.

## 2. Deviations from the spec and why

- A shopper who picked Bank transfer or USSD may see Paystack's page with
  other methods too, when the chosen one isn't switched on. This is better
  than refusing the payment.

## 3. Bugs found and fixed

- No code bug. The payment code hasn't changed since the ₦500 card payment of
  21 Nov succeeded. The failure was in the Paystack account settings, but the
  code turned it into a dead end. Paystack's reason was saved but shown
  nowhere.

## 4. Verification

- `cd convex-tests && npx vitest run`: 18 files, 129 tests passed.
- `npx tsc --noEmit -p convex`, `npx tsc --noEmit -p .` (app),
  `web: npx tsc --noEmit`: clean.
- `web: npx eslint` on PaymentsView.tsx: clean.
- `web: NEXT_PUBLIC_CONVEX_URL=<dev> npm run build`: passed.

## 5. Open questions or decisions that had to be guessed

- Not confirmed against live Paystack: the exact refusal message wasn't seen.
  After deploying, the Failed payments table shows it.
- The owner should still switch on Bank Transfer and USSD in Paystack
  (Settings → Preferences → Payment channels, or via Paystack support), so
  the shopper's chosen method opens directly.

## 6. What's next

- Run `npx convex deploy` to put the backend change live. The website deploys
  from main on Vercel.
- Verify Daniel's Farm's and Frank Farm's subaccounts on Paystack so their
  payouts aren't held.
