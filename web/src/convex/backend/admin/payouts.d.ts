import type { Id } from "../_generated/dataModel";
/** What's held and waiting, by state; ready orders grouped by farm with what each farm would receive. */
export declare const queue: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    live: boolean;
    capped: boolean;
    heldKobo: number;
    readyKobo: number;
    ready: {
        canRelease: boolean;
        payoutInFlight: boolean;
        grossKobo: number;
        debtKobo: number;
        feeKobo: number;
        amountKobo: number;
        farmId: Id<"farms">;
        farmName: string;
        farmPhone: string;
        bankName: string;
        accountLast4: string;
        accountName: string;
        orders: {
            orderId: import("convex/values").GenericId<"orders">;
            number: string;
            status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
            fulfilment: "delivery" | "pickup";
            shareKobo: number;
            itemsTotalKobo: number;
            commissionKobo: number;
            shopperName: string;
            shopperPhone: string;
            paidAt: number | null;
            deliveredAt: number | null;
            confirmedAt: number | null;
            confirmedVia: "staff" | "shopper" | "pickup_code" | null;
            confirmNote: string | null;
            disputeId: import("convex/values").GenericId<"disputes"> | null;
        }[];
    }[];
    unconfirmed: {
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        shareKobo: number;
        itemsTotalKobo: number;
        commissionKobo: number;
        shopperName: string;
        shopperPhone: string;
        paidAt: number | null;
        deliveredAt: number | null;
        confirmedAt: number | null;
        confirmedVia: "staff" | "shopper" | "pickup_code" | null;
        confirmNote: string | null;
        disputeId: import("convex/values").GenericId<"disputes"> | null;
    }[];
    problems: {
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        shareKobo: number;
        itemsTotalKobo: number;
        commissionKobo: number;
        shopperName: string;
        shopperPhone: string;
        paidAt: number | null;
        deliveredAt: number | null;
        confirmedAt: number | null;
        confirmedVia: "staff" | "shopper" | "pickup_code" | null;
        confirmNote: string | null;
        disputeId: import("convex/values").GenericId<"disputes"> | null;
    }[];
    onHold: {
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        shareKobo: number;
        itemsTotalKobo: number;
        commissionKobo: number;
        shopperName: string;
        shopperPhone: string;
        paidAt: number | null;
        deliveredAt: number | null;
        confirmedAt: number | null;
        confirmedVia: "staff" | "shopper" | "pickup_code" | null;
        confirmNote: string | null;
        disputeId: import("convex/values").GenericId<"disputes"> | null;
    }[];
    onTheWay: number;
    onTheWayKobo: number;
}>>;
/** Payouts sent, sending and failed, newest first. */
export declare const history: import("convex/server").RegisteredQuery<"public", {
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
        _id: import("convex/values").GenericId<"payouts">;
        reference: string;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        status: "failed" | "pending" | "sent";
        sending: boolean;
        amountKobo: number;
        grossKobo: number;
        feeKobo: number;
        debtKobo: number;
        bankName: string;
        accountLast4: string;
        simulated: boolean;
        failureReason: string | null;
        createdAt: number;
        sentAt: number | null;
        releasedByName: string | null;
        orderNumbers: string[];
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/**
 * Staff called the shopper, who said the order arrived in good condition: it
 * becomes ready to pay out. Only for a delivered (or collected) order nobody
 * has confirmed yet.
 */
export declare const confirmByPhone: import("convex/server").RegisteredMutation<"public", {
    note: string;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
/**
 * Pays a farm its ready orders in one Paystack transfer. `orderIds` are the
 * orders staff saw on the page; each must still be ready. The farm receives
 * the shares, minus any refund debt it owes (or plus a credit), minus
 * Paystack's transfer fee.
 */
export declare const release: import("convex/server").RegisteredMutation<"public", {
    farmId: import("convex/values").GenericId<"farms">;
    orderIds: import("convex/values").GenericId<"orders">[];
}, Promise<{
    grossKobo: number;
    debtKobo: number;
    feeKobo: number;
    amountKobo: number;
    payoutId: import("convex/values").GenericId<"payouts">;
    reference: string;
}>>;
/** Sends a failed payout again, with a fresh Paystack reference, to the farm's current bank account. */
export declare const retry: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    payoutId: import("convex/values").GenericId<"payouts">;
}, Promise<null>>;
/** Reminds the shopper to confirm (or report) a delivered order staff can't reach by phone. */
export declare const remindShopper: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
