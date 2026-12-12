/** M-60 / W-50: the viewer's orders, newest first (guests: this device's). */
export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    billReady: boolean;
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
/** M-63 / W-51: one of the viewer's orders. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    orderId: string;
}, Promise<{
    bill: {
        state: "paid" | "waiting_for_price" | "ready_to_pay" | "not_paid";
        checkoutId: import("convex/values").GenericId<"checkouts">;
        totalKobo: number;
        deliveryFeeKobo: number;
        billedAt: number | null;
        payBy: number | null;
        payToken: string | null;
    } | null;
    pickupCode: string | null;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    } | {
        name: string;
        phone: null;
    };
    address: {
        street: string;
        landmark: string;
        areaName: string;
        lga: string;
        state: string;
        note: string | null;
    } | {
        street: null;
        landmark: null;
        note: null;
        areaName: string;
        lga: string;
        state: string;
    } | null;
    canMarkArrived: boolean;
    canMarkCollected: boolean;
    canReport: boolean;
    reportBy: number | null;
    canConfirmReceipt: boolean;
    viewOnly: boolean;
    linkEmailHint: string | null;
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
/** M-62 / W-53 Find my order: view-only, needs the order number and its phone. */
export declare const find: import("convex/server").RegisteredQuery<"public", {
    number: string;
    phone: string;
}, Promise<{
    bill: {
        state: "paid" | "waiting_for_price" | "ready_to_pay" | "not_paid";
        checkoutId: import("convex/values").GenericId<"checkouts">;
        totalKobo: number;
        deliveryFeeKobo: number;
        billedAt: number | null;
        payBy: number | null;
        payToken: string | null;
    } | null;
    pickupCode: string | null;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    } | {
        name: string;
        phone: null;
    };
    address: {
        street: string;
        landmark: string;
        areaName: string;
        lga: string;
        state: string;
        note: string | null;
    } | {
        street: null;
        landmark: null;
        note: null;
        areaName: string;
        lga: string;
        state: string;
    } | null;
    canMarkArrived: boolean;
    canMarkCollected: boolean;
    canReport: boolean;
    reportBy: number | null;
    canConfirmReceipt: boolean;
    viewOnly: boolean;
    linkEmailHint: string | null;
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
/** M-47 / W-25 Order placed: each farm's order number for one checkout. */
export declare const placedSummary: import("convex/server").RegisteredQuery<"public", {
    checkoutId: string;
}, Promise<{
    checkoutId: import("convex/values").GenericId<"checkouts">;
    reference: string;
    status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
    paidAt: number | null;
    fulfilment: "delivery" | "pickup";
    payBy: number | null;
    payToken: string | null;
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    isGuest: boolean;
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
    window: {
        day: string;
        from: string;
        to: string;
    } | null;
    orders: {
        pickupCode: string | null;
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
} | null>>;
/**
 * "It's arrived": the shopper marks a paid delivery delivered, without
 * waiting for staff (who may not have marked it out for delivery yet). It
 * doesn't pay the farm: the shopper then checks the order and confirms it
 * arrived in good condition (confirmReceipt), or reports a problem.
 */
export declare const markArrived: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
/**
 * "Collected": the shopper confirms they have a pickup order when the farm
 * didn't scan their code (scanning is optional for the farm since 22 Nov
 * 2026). They collected it themselves, so it also counts as confirming it
 * (held payments): the farm can be paid. Problems can still be reported until then.
 */
export declare const markCollected: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
/**
 * "I've received it": the shopper confirms a delivered (or collected) order
 * arrived in good condition. Farmkeke holds the farm's share until then;
 * staff can now pay the farm. A problem can still be reported until they do.
 */
export declare const confirmReceipt: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
/** M-49 / W-44 step 1 (still signed in as the guest): a one-time link token. */
export declare const startGuestClaim: import("convex/server").RegisteredMutation<"public", {}, Promise<{
    token: string;
}>>;
/** M-49 / W-44 step 2 (now signed in to the account): moves the guest's orders over. */
export declare const claimGuestOrders: import("convex/server").RegisteredMutation<"public", {
    token: string;
}, Promise<{
    claimed: number;
}>>;
/**
 * W-42 / W-44: how many guest orders were placed with the account's email.
 * Only a count: the orders are shown once the shopper has proved the email
 * is theirs (linkGuestOrdersByEmail).
 */
export declare const linkableGuestOrders: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    count: number;
    email: null;
    verified: boolean;
} | {
    count: number;
    email: string;
    verified: boolean;
}>>;
/**
 * W-42 / W-44 "Add them to my account" for guest orders placed elsewhere.
 * Orders are matched only by the account's email, never by phone number (there
 * is no SMS check). Sign-up doesn't verify the email, so unless it is already
 * verified, a one-time link goes to that address first; opening it
 * (confirmGuestOrdersLink) adds the orders. Returns:
 *   { status: "linked", linked }      email already verified: added now
 *   { status: "email_sent", count }   the link is on its way
 *   { status: "none" }                nothing to add
 */
export declare const linkGuestOrdersByEmail: import("convex/server").RegisteredMutation<"public", {}, Promise<{
    status: "none";
    count: number;
    linked: number;
} | {
    status: "linked";
    count: number;
    linked: number;
} | {
    status: "email_sent";
    count: number;
    linked: number;
}>>;
/** The emailed link (W-44 `?link=`): proves the email, then adds its guest orders. */
export declare const confirmGuestOrdersLink: import("convex/server").RegisteredMutation<"public", {
    token: string;
}, Promise<{
    linked: number;
}>>;
/**
 * W-43 "Buy again": distinct listings from the viewer's recent paid orders,
 * newest first, that can still be bought (live, farm open, in stock).
 */
export declare const recentItems: import("convex/server").RegisteredQuery<"public", {
    limit?: number | undefined;
}, Promise<{
    listingId: import("convex/values").GenericId<"listings">;
    unitId: import("convex/values").GenericId<"units">;
    name: string;
    imageUrl: string | null;
    priceKobo: number;
    unitSingular: string;
    unitPlural: string;
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    lastOrderedAt: number;
    lastQuantity: number;
}[]>>;
