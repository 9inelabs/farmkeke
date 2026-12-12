type Paystack = "ready" | "setting_up" | "problem" | "test";
/** A-60 header: the last 30 days of payments, and what needs a person. */
export declare const overview: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    payments: number;
    collectedKobo: number;
    farmSharesKobo: number;
    commissionKobo: number;
    deliveryKobo: number;
    recoveredKobo: number;
    refundsOpen: number;
    refundsOpenKobo: number;
    refundsFailed: number;
    farmsOwing: number;
    owedKobo: number;
    heldKobo: number;
    heldOrders: number;
    readyFarms: number;
    payoutsFailed: number;
    farmsNotReady: number;
    farmsWithProblem: number;
    live: boolean;
    capped: boolean;
}>>;
/** A-60 Payments: each successful payment and each farm's share (held, or split by Paystack before 12 Dec 2026), newest first. */
export declare const payments: import("convex/server").RegisteredQuery<"public", {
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
        _id: import("convex/values").GenericId<"paymentAttempts">;
        reference: string;
        checkoutReference: string;
        shopperName: string;
        paidAt: number;
        amountKobo: number;
        channel: string | null;
        simulated: boolean;
        splitCode: string | null;
        parts: {
            orderId: import("convex/values").GenericId<"orders">;
            orderNumber: string;
            farmId: import("convex/values").GenericId<"farms">;
            farmName: string;
            shareKobo: number;
            commissionKobo: number;
            recoveredKobo: number;
            heldKobo: number;
        }[];
        farmkekeKobo: number;
        firstOrderId: import("convex/values").GenericId<"orders">;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/**
 * Payments that failed, newest first, with Paystack's reason: one Paystack
 * refused to open (a payment method not switched on, a farm's subaccount),
 * or one the shopper's bank declined.
 */
export declare const failedPayments: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"paymentAttempts">;
    reference: string;
    shopperName: string;
    at: number;
    amountKobo: number;
    method: "card" | "bank_transfer" | "ussd" | "saved_card" | null;
    reason: string | null;
}[]>>;
/** A-60 Farms: what each farm owes for refunds, and whether Paystack can pay it. */
export declare const farms: import("convex/server").RegisteredQuery<"public", {
    show: "paystack" | "owing";
}, Promise<{
    farmId: import("convex/values").GenericId<"farms">;
    name: string;
    owedKobo: number;
    paystack: Paystack;
    subaccountCode: string | null;
    subaccountError: string | null;
    syncedAt: number | null;
    bankName: string;
    accountLast4: string;
    accountName: string;
}[]>>;
/** Try setting the farm up with Paystack again (after its bank details are fixed). */
export declare const retryPaystack: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<null>>;
/**
 * Forgive some or all of what a farm owes for refunds (e.g. Farmkeke decides
 * to carry a loss). Never below zero; a credit is a separate decision.
 */
export declare const forgiveDebt: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    farmId: import("convex/values").GenericId<"farms">;
    amountKobo: number;
}, Promise<{
    owedKobo: number;
}>>;
export {};
