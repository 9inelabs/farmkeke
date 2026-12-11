/** live: Paystack is set up. testStep: show "Pay (test)" (only when PAYMENTS_TEST_STEP is "true"). */
export declare const get: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    live: boolean;
    testStep: boolean;
}>>;
