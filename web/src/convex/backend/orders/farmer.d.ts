/** F-40 tabs. */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    tab: "accepted" | "with_rider" | "completed" | "cancelled" | "disputed" | "new" | "to_prepare";
}, Promise<{
    packedAt: number | null;
    consumerFirstName: string;
    area: string | null;
    _id: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    escrow: "none" | "held" | "released" | "refunded" | "split";
    fulfilment: "delivery" | "pickup";
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    placedAt: number;
    paidAt: number | null;
    respondBy: number | null;
    deliveredAt: number | null;
    itemCount: number;
    summary: string;
    imageUrl: string | null;
    imageUrls: (string | null)[];
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    window: {
        day: string;
        from: string;
        to: string;
    } | null;
    isActive: boolean;
    checkoutId: import("convex/values").GenericId<"checkouts">;
    deliveryPricedAt: number | null;
    paid: boolean;
}[]>>;
/** Badge counts per tab. */
export declare const counts: import("convex/server").RegisteredQuery<"public", {}, Promise<Record<"accepted" | "completed" | "cancelled" | "disputed" | "new", number>>>;
/** F-10 dashboard: what needs doing now, and what Paystack has sent the farm lately. */
export declare const dashboard: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        status: "active" | "suspended";
        holidayMode: boolean;
    };
    counts: {
        new: number;
        accepted: number;
        disputed: number;
    };
    newOrders: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        escrow: "none" | "held" | "released" | "refunded" | "split";
        fulfilment: "delivery" | "pickup";
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        placedAt: number;
        paidAt: number | null;
        respondBy: number | null;
        deliveredAt: number | null;
        itemCount: number;
        summary: string;
        imageUrl: string | null;
        imageUrls: (string | null)[];
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        isActive: boolean;
        checkoutId: import("convex/values").GenericId<"checkouts">;
        deliveryPricedAt: number | null;
        paid: boolean;
    }[];
    paid30dKobo: number;
    expectedKobo: number;
    owedKobo: number;
    commissionBps: number;
} | null>>;
/** F-41 / F-44 / F-46 / F-47: one order, as the farm sees it. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    orderId: string;
}, Promise<{
    consumer: {
        firstName: string;
        phone: string;
    };
    declineNote: string | null;
    money: {
        productKobo: number;
        feeKobo: number;
        recoveredKobo: number;
        netKobo: number;
        final: boolean;
    };
    payout: {
        stage: "paid" | "sending" | "ready" | "problem" | "awaiting_delivery" | "awaiting_confirmation" | "on_hold" | "nothing_due" | "payout_failed";
        shareKobo: number;
        confirmedAt: number | null;
        paidAt: number | null;
        reference: string | null;
    } | null;
    next: "accept" | "waiting_for_payment" | "confirm_collection" | "rider_collecting" | null;
    paymentPending: boolean;
    _id: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    escrow: "none" | "held" | "released" | "refunded" | "split";
    fulfilment: "delivery" | "pickup";
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        area: string;
    } | null;
    farmName: string;
    farmId: import("convex/values").GenericId<"farms">;
    items: {
        index: number;
        listingId: import("convex/values").GenericId<"listings">;
        unitId: import("convex/values").GenericId<"units">;
        name: string;
        quantity: number;
        priceKobo: number;
        unitSingular: string;
        unitPlural: string;
        unitLabel: string;
        lineTotalKobo: number;
        imageUrl: string | null;
    }[];
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    placedAt: number;
    paidAt: number | null;
    respondBy: number | null;
    acceptedAt: number | null;
    preparingAt: number | null;
    packedAt: number | null;
    readyAt: number | null;
    outForDeliveryAt: number | null;
    arrivedAt: number | null;
    collectBy: number | null;
    deliveredAt: number | null;
    confirmedAt: number | null;
    releasedAt: number | null;
    endedAt: number | null;
    declineReason: "other" | "out_of_stock" | "cannot_deliver_in_time" | null;
    cancelReason: string | null;
    window: {
        day: string;
        from: string;
        to: string;
    } | null;
    address: {
        street: string;
        landmark: string;
        areaName: string;
        lga: string;
        state: string;
        note: string | null;
    } | null;
    pickupPoint: {
        _id: import("convex/values").GenericId<"pickupPoints">;
        name: string;
        address: string;
        state: string;
        lga: string;
        latitude: number;
        longitude: number;
        hours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        phone: string;
        collectWithinDays: number;
        photoUrl: string | null;
    } | null;
    collectFrom: {
        farmName: string;
        address: string;
        lga: string;
        state: string;
        hours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        phone: string;
        collectWithinDays: number;
    } | null;
    deliveryPricedAt: number | null;
    paid: boolean;
    rider: {
        name: string;
        phone: string;
    } | null;
    riderCollectAt: number | null;
    disputeId: import("convex/values").GenericId<"disputes"> | null;
    hasRefund: boolean;
    reviewed: boolean;
    isActive: boolean;
    events: {
        kind: string;
        status: string;
        at: number;
        actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
        note: string | null;
    }[];
} | null>>;
/** F-49: what to pack. */
export declare const packingSlip: import("convex/server").RegisteredQuery<"public", {
    orderId: string;
}, Promise<{
    number: string;
    farmName: string;
    placedAt: number;
    paidAt: number | null;
    consumerFirstName: string;
    fulfilment: "delivery" | "pickup";
    area: string | null;
    pickupPointName: string | null;
    window: {
        day: string;
        from: string;
        to: string;
    } | null;
    items: {
        name: string;
        quantity: number;
        unitLabel: string;
        lineTotalKobo: number;
    }[];
    itemsTotalKobo: number;
} | null>>;
/** F-41 Accept (within 24 hours). */
export declare const accept: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** F-42 Decline: the consumer is refunded in full. */
export declare const decline: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    reason: "other" | "out_of_stock" | "cannot_deliver_in_time";
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** Pickup at the farm: the farmer enters the shopper's 4-digit code to hand the order over. */
export declare const confirmCollection: import("convex/server").RegisteredMutation<"public", {
    code: string;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
