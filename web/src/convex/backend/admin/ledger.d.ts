/** A-51 / A-60: every money movement on one order. */
export declare const entries: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    _id: import("convex/values").GenericId<"ledgerEntries">;
    at: number;
    kind: "payout" | "hold" | "release" | "commission" | "delivery_fee" | "refund" | "farm_share" | "farm_debt" | "debt_recovered" | "transfer_fee";
    amountKobo: number;
    status: "failed" | "pending" | "done";
    note: string | null;
    simulated: boolean;
    refundId: import("convex/values").GenericId<"refunds"> | null;
    actorName: string | null;
}[]>>;
