// Every test starts with the "Pay (test)" step on, as on the dev deployment:
// since audit SEC-04 (9 Dec 2026) it only runs when PAYMENTS_TEST_STEP is
// "true", never because the Paystack key is missing.
import { beforeEach } from "vitest";

beforeEach(() => {
  process.env.PAYMENTS_TEST_STEP = "true";
});
