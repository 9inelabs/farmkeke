/** A-50: filter by status, fulfilment, farm and date (placed between `from` and `to`). */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    from?: number | undefined;
    to?: number | undefined;
    status?: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed" | undefined;
    farmId?: import("convex/values").GenericId<"farms"> | undefined;
    fulfilment?: "delivery" | "pickup" | undefined;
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
        consumerName: string;
        consumerPhone: string;
        riderId: import("convex/values").GenericId<"riders"> | null;
        disputeId: import("convex/values").GenericId<"disputes"> | null;
        unconfirmedFlaggedAt: number | null;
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
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** A-50 search: an order by its number ("FK-20311", "20311" or "fk20311"). */
export declare const findByNumber: import("convex/server").RegisteredQuery<"public", {
    number: string;
}, Promise<import("convex/values").GenericId<"orders"> | null>>;
/** A-51: everything about one order. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    farmShareKobo: number | null;
    commissionKobo: number | null;
    recoveredKobo: number | null;
    pickupCode: string | null;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    street: string | null;
    landmark: string | null;
    riderNote: string | null;
    consumer: {
        userId: import("convex/values").GenericId<"users">;
        name: string;
        email: string | null;
        isGuest: boolean;
    };
    farmDetail: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        phone: string;
        collectionAddress: string;
    } | null;
    payment: {
        checkoutReference: string;
        reference: string | null;
        provider: "paystack" | "simulated" | null;
    } | null;
    riderDetail: {
        _id: import("convex/values").GenericId<"riders">;
        name: string;
        phone: string;
        plateNumber: string | null;
        bikeModel: string | null;
    } | null;
    bill: {
        status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
        billedAt: number | null;
        payBy: number | null;
        totalKobo: number;
        abandonReason: string | null;
        canPrice: boolean;
    } | null;
    unconfirmedFlaggedAt: number | null;
    refunds: {
        _id: import("convex/values").GenericId<"refunds">;
        amountKobo: number;
        kind: "full" | "part";
        status: "queued" | "sending" | "processing" | "processed" | "failed";
        reason: string;
        at: number;
        farmDebtKobo: number;
    }[];
    conversationId: import("convex/values").GenericId<"conversations"> | null;
    timeline: {
        _id: import("convex/values").GenericId<"orderEvents">;
        kind: string;
        at: number;
        actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
        actorName: string | null;
        note: string | null;
    }[];
    notes: {
        _id: import("convex/values").GenericId<"orderEvents">;
        at: number;
        note: string;
        authorName: string | null;
    }[];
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
/** A-51 internal note (kept on the timeline as "staff_note"). */
export declare const addNote: import("convex/server").RegisteredMutation<"public", {
    note: string;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/**
 * A-52: staff cancel. Paid money is refunded in full, delivery fee included.
 * Held orders lose the farm's share; Paystack split orders: the farm owes it
 * back. Unless `chargeFarm` is false (Farmkeke's own fault, e.g. no rider):
 * then the farm is still paid its share.
 */
export declare const cancel: import("convex/server").RegisteredMutation<"public", {
    chargeFarm?: boolean | undefined;
    reason: string;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** A-52: more time for the farm to accept. expireOne reschedules itself to the new deadline. */
export declare const extendDeadline: import("convex/server").RegisteredMutation<"public", {
    hours: number;
    reason: string;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    respondBy: number;
}>>;
/** A-52: give the delivery to another rider. */
export declare const reassignRider: import("convex/server").RegisteredMutation<"public", {
    collectAt?: number | undefined;
    reason: string;
    riderId: import("convex/values").GenericId<"riders">;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** A-50 saved view: orders that need a person to look at them. `now` comes from the client. */
export declare const stuck: import("convex/server").RegisteredQuery<"public", {
    now: number;
}, Promise<{
    reason: string;
    consumerName: string;
    consumerPhone: string;
    riderId: import("convex/values").GenericId<"riders"> | null;
    disputeId: import("convex/values").GenericId<"disputes"> | null;
    unconfirmedFlaggedAt: number | null;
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
