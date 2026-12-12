export declare const summary: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    /**
     * Held payments: what Farmkeke holds for the farm and will pay once each
     * order is confirmed. A reference, not a balance the farm can withdraw.
     * ready: confirmed, waiting for Farmkeke to send; waiting: not delivered
     * or not confirmed yet; problem: a problem was reported.
     */
    expected: {
        totalKobo: number;
        readyKobo: number;
        waitingKobo: number;
        problemKobo: number;
        orders: number;
    };
    /** The farm's latest payouts */
    payouts: {
        _id: import("convex/values").GenericId<"payouts">;
        orders: number;
        reference: string;
        status: "failed" | "pending" | "sent";
        amountKobo: number;
        grossKobo: number;
        feeKobo: number;
        debtKobo: number;
        createdAt: number;
        sentAt: number | null;
    }[];
    /** Everything paid to the farm (payouts, and Paystack split payments before 12 Dec 2026) */
    earnedKobo: number;
    paidOrders: number;
    lastPaid: {
        amountKobo: number;
        at: number;
    } | null;
    commissionKobo: number;
    commissionBps: number;
    /** Refunds Farmkeke paid that the farm still owes, taken from its next payout */
    owedKobo: number;
    /** Money Farmkeke owes the farm, added to its next payout */
    creditKobo: number;
    /** Taken from the farm's shares so far to pay refunds back (negative: credits paid) */
    recoveredKobo: number;
    paystack: "test" | "ready" | "problem" | "setting_up";
    payoutAccount: {
        bankName: string;
        accountLast4: string;
        accountName: string;
    };
} | null>>;
/** F-61: money movements on the farm's orders, newest first. */
export declare const transactions: import("convex/server").RegisteredQuery<"public", {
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
        _id: import("convex/values").GenericId<"ledgerEntries">;
        at: number;
        kind: "payout" | "hold" | "release" | "commission" | "delivery_fee" | "refund" | "farm_share" | "farm_debt" | "debt_recovered" | "transfer_fee";
        amountKobo: number;
        direction: "in" | "fee" | "owed" | "recovered";
        status: "failed" | "pending" | "done";
        orderId: import("convex/values").GenericId<"orders">;
        orderNumber: string;
        note: string | null;
        simulated: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
