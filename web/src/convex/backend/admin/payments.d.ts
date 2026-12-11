export declare const refunds: import("convex/server").RegisteredQuery<"public", {
    status: "queued" | "sending" | "processing" | "processed" | "failed";
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: {
        _id: import("convex/values").GenericId<"refunds">;
        orderId: import("convex/values").GenericId<"orders">;
        orderNumber: string;
        consumerName: string;
        amountKobo: number;
        kind: "full" | "part";
        reason: string;
        status: "queued" | "sending" | "processing" | "processed" | "failed";
        provider: "paystack" | "simulated";
        simulated: boolean;
        transactionReference: string;
        providerRefundId: string | null;
        providerStatus: string | null;
        failureReason: string | null;
        attempts: number;
        createdAt: number;
        sentAt: number | null;
        expectedAt: number | null;
        settledAt: number | null;
        disputeId: import("convex/values").GenericId<"disputes"> | null;
        farmDebtKobo: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Refunds not settled yet: queued, sending, processing, and failed ones to retry. */
export declare const refundsWaiting: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"refunds">;
    orderId: import("convex/values").GenericId<"orders">;
    orderNumber: string;
    consumerName: string;
    amountKobo: number;
    kind: "full" | "part";
    reason: string;
    status: "queued" | "sending" | "processing" | "processed" | "failed";
    provider: "paystack" | "simulated";
    simulated: boolean;
    transactionReference: string;
    providerRefundId: string | null;
    providerStatus: string | null;
    failureReason: string | null;
    attempts: number;
    createdAt: number;
    sentAt: number | null;
    expectedAt: number | null;
    settledAt: number | null;
    disputeId: import("convex/values").GenericId<"disputes"> | null;
    farmDebtKobo: number;
}[]>>;
/** A-65: payments that didn't match a checkout, and Paystack events we couldn't place. */
export declare const reconciliation: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    live: boolean;
    mismatches: {
        _id: import("convex/values").GenericId<"paymentAttempts">;
        reference: string;
        checkoutReference: string | null;
        checkoutStatus: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned" | null;
        expectedKobo: number;
        paidKobo: number | null;
        currency: string;
        provider: "paystack" | "simulated";
        paidAt: number | null;
        failureReason: string | null;
    }[];
    unmatched: {
        _id: import("convex/values").GenericId<"unmatchedPaymentEvents">;
        event: string;
        reference: string;
        amountKobo: number | null;
        status: string | null;
        at: number;
    }[];
    failedRefundCount: number;
}>>;
/** A-65: a paid attempt that didn't fit its checkout. Refund it, or dismiss it after checking. */
export declare const resolveMismatch: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    attemptId: import("convex/values").GenericId<"paymentAttempts">;
    decision: "refund" | "dismiss";
}, Promise<void>>;
export declare const resolveUnmatched: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    eventId: import("convex/values").GenericId<"unmatchedPaymentEvents">;
}, Promise<void>>;
/**
 * A-63: send a failed refund again. Staff check Paystack first: a send that
 * stalled may already have gone through, and refunds have no idempotency key.
 */
export declare const retryRefund: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    refundId: import("convex/values").GenericId<"refunds">;
}, Promise<void>>;
/** For checkBankList: throws unless the caller is staff who can see money. */
export declare const staffCheck: import("convex/server").RegisteredQuery<"internal", {}, Promise<boolean>>;
/** Compares the app's bank list (lib/banks.ts) with Paystack's live list of Nigerian banks. */
export declare const checkBankList: import("convex/server").RegisteredAction<"public", {}, Promise<{
    live: false;
    checked: number;
    missing: never[];
    renamed: never[];
    paystackCount: number;
} | {
    live: true;
    checked: number;
    missing: {
        code: string;
        name: string;
    }[];
    renamed: {
        code: string;
        ours: string;
        paystack: string;
    }[];
    paystackCount: number;
}>>;
