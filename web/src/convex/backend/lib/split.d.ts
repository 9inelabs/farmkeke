import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
export type SplitPart = {
    orderId: Id<"orders">;
    farmId: Id<"farms">;
    /** Paystack split only (before 12 Dec 2026): the farm's subaccount */
    subaccount?: string;
    /** The farm's share: products minus commission */
    shareKobo: number;
    commissionKobo: number;
    /** Paystack split only: debt taken from the share (negative: a credit). 0 when held. */
    recoveredKobo: number;
    /** Paystack split only (11–12 Dec 2026): a share under Paystack's ₦100 split minimum */
    heldKobo?: number;
};
/** The checkout's orders a payment now pays for: accepted and billed, not ended, not paid. */
export declare const paysFor: (o: Doc<"orders">) => boolean;
export declare function ordersPaidBy(ctx: QueryCtx, checkoutId: Id<"checkouts">): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    _creationTime: number;
    address?: {
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        areaName: string;
        lga: string;
        state: string;
    } | undefined;
    commissionKobo?: number | undefined;
    recoveredKobo?: number | undefined;
    pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
    window?: {
        day: string;
        from: string;
        to: string;
    } | undefined;
    paidAt?: number | undefined;
    escrowHold?: boolean | undefined;
    holdReason?: string | undefined;
    pickupCode?: string | undefined;
    respondBy?: number | undefined;
    respondReminderAt?: number | undefined;
    expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
    acceptedAt?: number | undefined;
    preparingAt?: number | undefined;
    packedAt?: number | undefined;
    readyAt?: number | undefined;
    handedOverAt?: number | undefined;
    arrivedAt?: number | undefined;
    collectBy?: number | undefined;
    pickupOverdueAt?: number | undefined;
    deliveredAt?: number | undefined;
    unconfirmedFlaggedAt?: number | undefined;
    confirmedAt?: number | undefined;
    confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
    confirmedById?: import("convex/values").GenericId<"users"> | undefined;
    confirmNote?: string | undefined;
    releasedAt?: number | undefined;
    heldAt?: number | undefined;
    payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
    farmShareKobo?: number | undefined;
    endedAt?: number | undefined;
    declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
    declineNote?: string | undefined;
    cancelReason?: string | undefined;
    riderId?: import("convex/values").GenericId<"riders"> | undefined;
    riderCollectAt?: number | undefined;
    disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
    reviewedAt?: number | undefined;
    deliveryPricedAt?: number | undefined;
    deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
    claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
    number: string;
    deliveryFeeKobo: number;
    userId: import("convex/values").GenericId<"users">;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    fulfilment: "delivery" | "pickup";
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    itemsTotalKobo: number;
    totalKobo: number;
    escrow: "none" | "held" | "released" | "refunded" | "split";
    checkoutId: import("convex/values").GenericId<"checkouts">;
    items: {
        photoId?: import("convex/values").GenericId<"_storage"> | undefined;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        name: string;
        listingId: import("convex/values").GenericId<"listings">;
        unitSingular: string;
        unitPlural: string;
        quantity: number;
    }[];
}[]>;
/** Each farm's share of a payment for the checkout, as it stands now. */
export declare function planSplit(ctx: QueryCtx, checkoutId: Id<"checkouts">): Promise<SplitPart[]>;
