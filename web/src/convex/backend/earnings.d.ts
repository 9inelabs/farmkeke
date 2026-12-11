export declare const summary: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    /** Everything Paystack has sent the farm */
    earnedKobo: number;
    paidOrders: number;
    lastPaid: {
        amountKobo: number;
        at: number;
    } | null;
    commissionKobo: number;
    commissionBps: number;
    /** Refunds Farmkeke paid that the farm still owes, taken from its next orders */
    owedKobo: number;
    /** Money Farmkeke owes the farm, added to its next order */
    creditKobo: number;
    /** Taken from the farm's shares so far to pay refunds back (negative: credits paid) */
    recoveredKobo: number;
    paystack: "test" | "problem" | "ready" | "setting_up";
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
        kind: "payout" | "hold" | "release" | "commission" | "delivery_fee" | "refund" | "farm_share" | "farm_debt" | "debt_recovered";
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
