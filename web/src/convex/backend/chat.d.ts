import type { Doc } from "./_generated/dataModel";
import { type QueryCtx } from "./_generated/server";
type Side = "shop" | "farm";
/** Which side of the order the user is on, or null if neither. */
export declare function partyOf(ctx: QueryCtx, order: Doc<"orders">, user: Doc<"users">, side?: Side): Promise<Side | null>;
export declare function messageView(ctx: QueryCtx, m: Doc<"messages">, viewer: Side | "staff", readByOther?: number): Promise<{
    _id: import("convex/values").GenericId<"messages">;
    side: "farm" | "staff" | "shop";
    mine: boolean;
    body: string;
    photos: string[];
    removed: boolean;
    canReport: boolean;
    at: number;
    read: boolean;
}>;
export declare const generateUploadUrl: import("convex/server").RegisteredMutation<"public", {}, Promise<string>>;
/** M-74 / W-58 header: the order, who you're talking to, unread, and whether you can write. */
export declare const thread: import("convex/server").RegisteredQuery<"public", {
    side?: "farm" | "shop" | undefined;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    conversationId: import("convex/values").GenericId<"conversations"> | null;
    side: Side;
    canSend: boolean;
    blocked: {
        byMe: boolean;
        byThem: boolean;
    };
    unread: number;
    order: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        summary: string;
        itemCount: number;
        totalKobo: number;
        imageUrl: string | null;
        firstItem: {
            name: string;
            quantity: number;
        } | null;
    };
    replyTimeMinutes: number | null;
    replyNote: string | null;
    counterpart: {
        kind: "farm";
        name: string;
        photoUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        verified: boolean;
        lga: string | null;
    } | {
        kind: "shopper";
        name: string;
        photoUrl: string | null;
        farmId?: undefined;
        verified?: undefined;
        lga?: undefined;
    };
} | null>>;
/** Messages, newest first. */
export declare const messages: import("convex/server").RegisteredQuery<"public", {
    side?: "farm" | "shop" | undefined;
    orderId: import("convex/values").GenericId<"orders">;
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: never[];
    isDone: boolean;
    continueCursor: string;
} | {
    page: {
        _id: import("convex/values").GenericId<"messages">;
        side: "farm" | "staff" | "shop";
        mine: boolean;
        body: string;
        photos: string[];
        removed: boolean;
        canReport: boolean;
        at: number;
        read: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const send: import("convex/server").RegisteredMutation<"public", {
    side?: "farm" | "shop" | undefined;
    photoIds: import("convex/values").GenericId<"_storage">[];
    orderId: import("convex/values").GenericId<"orders">;
    body: string;
}, Promise<{
    messageId: import("convex/values").GenericId<"messages">;
}>>;
/** Alerts the other side once per burst, if they still haven't read it. */
export declare const nudge: import("convex/server").RegisteredMutation<"internal", {
    to: "consumer" | "farmer";
    conversationId: import("convex/values").GenericId<"conversations">;
}, Promise<void>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    side?: "farm" | "shop" | undefined;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** Unread messages across the viewer's chats on one side (tab badge). */
export declare const unread: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
}, Promise<number>>;
/** M-75: the shopper's chats, latest first. */
export declare const listMine: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: never[];
    isDone: boolean;
    continueCursor: string;
} | {
    page: {
        conversationId: import("convex/values").GenericId<"conversations">;
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed" | null;
        name: string;
        photoUrl: string | null;
        lastMessageAt: number;
        preview: string | null;
        unread: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** F-83: the farm's chats, latest first. */
export declare const listForFarm: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: never[];
    isDone: boolean;
    continueCursor: string;
} | {
    page: {
        conversationId: import("convex/values").GenericId<"conversations">;
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed" | null;
        name: string;
        photoUrl: string | null;
        lastMessageAt: number;
        preview: string | null;
        unread: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export {};
