/** W-53 / W-54: an upload URL for problem photos (the shopper's report, or the farm's reply). */
export declare const generateUploadUrl: import("convex/server").RegisteredMutation<"public", {}, Promise<string>>;
/**
 * M-67 / W-53: report a problem with a delivered or collected order, or one
 * the rider is bringing (the shopper has it, or it never came).
 * Phase 5: reasons "short" and "other", and `itemQuantities` (affected units
 * per chosen item, in itemIndexes order). The amount at stake is the value of
 * the affected units; the delivery fee is never part of it.
 */
export declare const open: import("convex/server").RegisteredMutation<"public", {
    itemQuantities?: number[] | undefined;
    note: string;
    reason: "missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other";
    photoIds: import("convex/values").GenericId<"_storage">[];
    orderId: import("convex/values").GenericId<"orders">;
    itemIndexes: number[];
}, Promise<{
    disputeId: import("convex/values").GenericId<"disputes">;
    number: string;
}>>;
/** F-48: the farm's reply (once). Phase 5: optional `stance` (W-54 "Farm's response"). */
export declare const respond: import("convex/server").RegisteredMutation<"public", {
    stance?: "agrees" | "disagrees" | "partly" | undefined;
    note: string;
    photoIds: import("convex/values").GenericId<"_storage">[];
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<void>>;
/** A message on the case from the shopper or the farm. Both of them (and staff) see it. */
export declare const sendMessage: import("convex/server").RegisteredMutation<"public", {
    photoIds: import("convex/values").GenericId<"_storage">[];
    disputeId: import("convex/values").GenericId<"disputes">;
    body: string;
    as: "consumer" | "farmer";
}, Promise<{
    messageId: import("convex/values").GenericId<"disputeMessages">;
}>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    disputeId: import("convex/values").GenericId<"disputes">;
    as: "consumer" | "farmer";
}, Promise<void>>;
/** M-69 / W-54 or F-48: one case, for whichever party is looking. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<{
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
    as: "consumer";
} | {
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
    as: "farmer";
} | null>>;
/** The shopper's case for an order (W-51 / M-63 link), or null. */
export declare const forOrder: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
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
/** The farm's view of the case on one of its orders, or null. */
export declare const forFarmOrder: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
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
/** The shopper's cases, newest first. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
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
}[]>>;
/** Scheduled 2 hours before the farm's reply deadline: reminds the farm if it hasn't replied. */
export declare const replyReminder: import("convex/server").RegisteredMutation<"internal", {
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<null>>;
/** Scheduled at the farm's reply deadline: marks the case overdue and alerts staff. */
export declare const replyOverdue: import("convex/server").RegisteredMutation<"internal", {
    disputeId: import("convex/values").GenericId<"disputes">;
}, Promise<null>>;
