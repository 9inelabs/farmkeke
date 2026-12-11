/** M-72 / W-56 / F-48: refunds on one order. Owner, the farm, or staff. */
export declare const forOrder: import("convex/server").RegisteredQuery<"public", {
    orderId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"refunds">;
    orderNumber: string;
    amountKobo: number;
    kind: "full" | "part";
    status: "queued" | "sending" | "processing" | "processed" | "failed";
    reason: string;
    methodLabel: string;
    channel: string | null;
    reference: string;
    simulated: boolean;
    decidedAt: number;
    sentAt: number | null;
    expectedAt: number | null;
    settledAt: number | null;
    failureReason: string | null;
}[]>>;
/** Claims a queued refund for sending. Null if someone else has it. */
export declare const beginSend: import("convex/server").RegisteredMutation<"internal", {
    refundId: import("convex/values").GenericId<"refunds">;
}, Promise<{
    provider: "paystack" | "simulated";
    transactionReference: string;
    amountKobo: number;
    reason: string;
} | null>>;
export declare const send: import("convex/server").RegisteredAction<"internal", {
    refundId: import("convex/values").GenericId<"refunds">;
}, Promise<void>>;
export declare const finishSend: import("convex/server").RegisteredMutation<"internal", {
    reason?: string | undefined;
    providerRefundId?: string | undefined;
    providerStatus?: string | undefined;
    expectedAt?: number | undefined;
    refundId: import("convex/values").GenericId<"refunds">;
    ok: boolean;
}, Promise<void>>;
/** Paystack refund.* webhook events. */
export declare const settleEvent: import("convex/server").RegisteredMutation<"internal", {
    amountKobo?: number | undefined;
    providerRefundId?: string | undefined;
    status: string;
    event: string;
    transactionReference: string;
}, Promise<void>>;
