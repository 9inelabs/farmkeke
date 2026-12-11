import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
export type DisputeViewer = "consumer" | "farmer" | "staff";
export declare const REASON_LABELS: Record<Doc<"disputes">["reason"], string>;
/** Affected units of the item at position `i` of itemIndexes (the whole line when not given). */
export declare const affectedQuantity: (dispute: Pick<Doc<"disputes">, "itemQuantities">, i: number, lineQuantity: number) => number;
/** "Fresh tomatoes × 2", or "Fresh tomatoes: 1 of 2 baskets" when only part of the line is affected. */
export declare function affectedItems(dispute: Pick<Doc<"disputes">, "itemIndexes" | "itemQuantities">, order: Doc<"orders">): string[];
export declare const STANCE_LABELS: Record<NonNullable<Doc<"disputes">["farmStance"]>, string>;
/** Messages a viewer may see: both parties see each other; staff notes to one side go to that side only. */
export declare const visibleTo: (m: Doc<"disputeMessages">, viewer: DisputeViewer) => boolean;
export declare function disputeMessages(ctx: QueryCtx, dispute: Doc<"disputes">, viewer: DisputeViewer, viewerId?: Id<"users">): Promise<{
    _id: import("convex/values").GenericId<"disputeMessages">;
    from: "consumer" | "farmer" | "staff";
    audience: "consumer" | "farmer" | null;
    mine: boolean;
    authorName: string | null;
    body: string;
    photos: string[];
    at: number;
}[]>;
/** The case as one party sees it. */
export declare function disputeView(ctx: QueryCtx, dispute: Doc<"disputes">, viewer: DisputeViewer, viewerId?: Id<"users">): Promise<{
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
}>;
/** Short row for lists. */
export declare function disputeRow(ctx: QueryCtx, dispute: Doc<"disputes">, viewer: DisputeViewer): Promise<{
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
}>;
