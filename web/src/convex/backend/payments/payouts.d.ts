import type { Doc } from "../_generated/dataModel";
import { type MutationCtx } from "../_generated/server";
/** Claims a payout for sending. Null if it's sent, failed, or already in flight. */
export declare const beginSend: import("convex/server").RegisteredMutation<"internal", {
    payoutId: import("convex/values").GenericId<"payouts">;
}, Promise<{
    farmId: import("convex/values").GenericId<"farms">;
    provider: "paystack" | "simulated";
    amountKobo: number;
    reference: string;
    recipientCode: string | null;
    accountName: string;
    accountNumber: string;
    bankCode: string;
} | null>>;
/** The farm's Paystack transfer recipient, kept for its current bank account. */
export declare const saveRecipient: import("convex/server").RegisteredMutation<"internal", {
    bankCode: string;
    accountNumber: string;
    farmId: import("convex/values").GenericId<"farms">;
    recipientCode: string;
}, Promise<void>>;
/**
 * Gives a payout a fresh reference and puts it back to pending (Paystack
 * references are single-use). Used by admin/payouts.retry.
 */
export declare function freshReference(ctx: MutationCtx, payout: Doc<"payouts">): Promise<string>;
export declare const send: import("convex/server").RegisteredAction<"internal", {
    payoutId: import("convex/values").GenericId<"payouts">;
}, Promise<void>>;
export declare const finishSend: import("convex/server").RegisteredMutation<"internal", {
    reason?: string | undefined;
    transferCode?: string | undefined;
    status: "failed" | "pending" | "sent";
    payoutId: import("convex/values").GenericId<"payouts">;
}, Promise<void>>;
/** Paystack transfer.success / transfer.failed / transfer.reversed webhook events. */
export declare const settleTransfer: import("convex/server").RegisteredMutation<"internal", {
    status?: string | undefined;
    reason?: string | undefined;
    amountKobo?: number | undefined;
    transferCode?: string | undefined;
    reference: string;
    event: string;
}, Promise<void>>;
