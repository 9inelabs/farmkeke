export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "open" | "farmer_responded" | "resolved" | undefined;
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
        farmResponded: boolean;
        assignee: {
            _id: import("convex/values").GenericId<"users">;
            name: string;
        } | null;
        _id: import("convex/values").GenericId<"disputes">;
        number: string;
        orderId: import("convex/values").GenericId<"orders">;
        orderNumber: string;
        farmName: string;
        consumerName: string;
        reason: "missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other";
        reasonLabel: string;
        amountKobo: number;
        status: "open" | "farmer_responded" | "resolved";
        outcome: "released" | "refunded" | "split" | null;
        reportedAt: number;
        farmReplyBy: number;
        farmReplyOverdue: boolean;
        decideBy: number;
        farmStance: "agrees" | "disagrees" | "partly" | null;
        lastMessageAt: number;
        unread: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Sidebar badge: problem reports not yet decided (up to 99). */
export declare const openCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<{
    order: {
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
    } | null;
    money: {
        farmShareKobo: number;
        commissionKobo: number;
        recoveredKobo: number;
    } | null;
    consumer: {
        name: string;
        phone: string | null;
        email: string | null;
        isGuest: boolean;
    };
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        phone: string;
    } | null;
    assignee: {
        _id: import("convex/values").GenericId<"users">;
        name: string;
    } | null;
    decidedBy: {
        _id: import("convex/values").GenericId<"users">;
        name: string;
    } | null;
    notes: {
        _id: import("convex/values").GenericId<"disputeNotes">;
        body: string;
        at: number;
        authorName: string;
    }[];
    _id: import("convex/values").GenericId<"disputes">;
    number: string;
    orderId: import("convex/values").GenericId<"orders">;
    orderNumber: string;
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    consumerFirstName: string;
    reason: "missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other";
    reasonLabel: string;
    items: {
        index: number;
        name: string;
        quantity: number;
        unitLabel: string;
        lineTotalKobo: number;
        affectedQuantity: number;
        affectedUnitLabel: string;
        affectedKobo: number;
    }[];
    note: string;
    photos: string[];
    amountKobo: number;
    status: "open" | "farmer_responded" | "resolved";
    reportedAt: number;
    farmReplyBy: number;
    farmReplyOverdue: boolean;
    decideBy: number;
    farmResponse: {
        at: number;
        note: string;
        photos: string[];
        stance: "agrees" | "disagrees" | "partly" | null;
        stanceLabel: string | null;
    } | null;
    decision: {
        outcome: "released" | "refunded" | "split";
        refundKobo: number;
        releaseKobo: number;
        note: string;
        at: number | null;
    } | null;
    deliveryFeeKobo: number;
    itemsTotalKobo: number;
    canMessage: boolean;
    canRespond: boolean;
    unread: boolean;
    messages: {
        _id: import("convex/values").GenericId<"disputeMessages">;
        from: "consumer" | "farmer" | "staff";
        audience: "consumer" | "farmer" | null;
        mine: boolean;
        authorName: string | null;
        body: string;
        photos: string[];
        at: number;
    }[];
} | null>>;
export declare const assign: import("convex/server").RegisteredMutation<"public", {
    assigneeId?: import("convex/values").GenericId<"users"> | undefined;
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<void>>;
export declare const addNote: import("convex/server").RegisteredMutation<"public", {
    disputeId: import("convex/values").GenericId<"disputes">;
    body: string;
}, Promise<void>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<void>>;
/** A-71: a message to one party. Only that party sees it. */
export declare const sendMessage: import("convex/server").RegisteredMutation<"public", {
    photoIds: import("convex/values").GenericId<"_storage">[];
    disputeId: import("convex/values").GenericId<"disputes">;
    body: string;
    audience: "consumer" | "farmer";
}, Promise<{
    messageId: import("convex/values").GenericId<"disputeMessages">;
}>>;
/**
 * A-72: decide the money. Refunds come from Farmkeke. Held payments (since
 * 12 Dec 2026): the farm's part comes off its held share for the order, and
 * the decision counts as confirming the order, so what's left is ready to pay
 * out. Paystack split orders (17 Nov to 12 Dec 2026): the farm already has its
 * share, so its part is owed back from its next payout. Either way, not when
 * chargeFarm is false.
 * - released: no refund; the farm keeps its share.
 * - refunded: full refund, delivery fee included; the order is cancelled.
 * - split: part refund of the products (never the delivery fee).
 */
export declare const resolve: import("convex/server").RegisteredMutation<"public", {
    refundKobo?: number | undefined;
    chargeFarm?: boolean | undefined;
    note: string;
    reason: string;
    disputeId: import("convex/values").GenericId<"disputes">;
    outcome: "released" | "refunded" | "split";
}, Promise<void>>;
