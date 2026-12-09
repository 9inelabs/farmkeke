// What the pay screens should offer (M-43 / W-24).
import { query } from "../_generated/server";
import { paymentsLive, testStepOn } from "../lib/paystack";

/** live: Paystack is set up. testStep: show "Pay (test)" (only when PAYMENTS_TEST_STEP is "true"). */
export const get = query({
  args: {},
  handler: async () => ({ live: paymentsLive(), testStep: testStepOn() }),
});
