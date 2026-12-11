import type { Doc } from "./_generated/dataModel";
import { type QueryCtx } from "./_generated/server";
export declare function ticketView(ctx: QueryCtx, t: Doc<"supportTickets">, readAt: number | undefined, from: "user" | "staff"): Promise<{
    about: {
        listingId: import("convex/values").GenericId<"listings"> | null;
        listingName: string | null;
        farmId: import("convex/values").GenericId<"farms"> | null;
        farmName: string | null;
    } | null;
    _id: import("convex/values").GenericId<"supportTickets">;
    number: string | null;
    side: "farm" | "shop";
    status: "open" | "resolved";
    order: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
    } | null;
    preview: string | null;
    createdAt: number;
    lastMessageAt: number;
    resolvedAt: number | null;
    unread: boolean;
}>;
export declare function supportMessageView(ctx: QueryCtx, m: Doc<"supportMessages">, viewer: "user" | "staff"): Promise<{
    _id: import("convex/values").GenericId<"supportMessages">;
    from: "staff" | "user";
    mine: boolean;
    authorName: string | null;
    body: string;
    photos: string[];
    at: number;
}>;
/** Opens a ticket with its first message. Linked to one of the caller's orders if given. */
export declare const open: import("convex/server").RegisteredMutation<"public", {
    listingId?: string | undefined;
    farmId?: string | undefined;
    orderId?: import("convex/values").GenericId<"orders"> | undefined;
    photoIds: import("convex/values").GenericId<"_storage">[];
    side: "farm" | "shop";
    body: string;
}, Promise<{
    ticketId: import("convex/values").GenericId<"supportTickets">;
    number: string;
}>>;
/** A message on the caller's ticket. Writing again reopens a resolved ticket. */
export declare const send: import("convex/server").RegisteredMutation<"public", {
    photoIds: import("convex/values").GenericId<"_storage">[];
    body: string;
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<{
    messageId: import("convex/values").GenericId<"supportMessages">;
}>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<void>>;
/** The caller's tickets on one side, latest first. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
}, Promise<{
    about: {
        listingId: import("convex/values").GenericId<"listings"> | null;
        listingName: string | null;
        farmId: import("convex/values").GenericId<"farms"> | null;
        farmName: string | null;
    } | null;
    _id: import("convex/values").GenericId<"supportTickets">;
    number: string | null;
    side: "farm" | "shop";
    status: "open" | "resolved";
    order: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
    } | null;
    preview: string | null;
    createdAt: number;
    lastMessageAt: number;
    resolvedAt: number | null;
    unread: boolean;
}[]>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<{
    about: {
        listingId: import("convex/values").GenericId<"listings"> | null;
        listingName: string | null;
        farmId: import("convex/values").GenericId<"farms"> | null;
        farmName: string | null;
    } | null;
    _id: import("convex/values").GenericId<"supportTickets">;
    number: string | null;
    side: "farm" | "shop";
    status: "open" | "resolved";
    order: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
    } | null;
    preview: string | null;
    createdAt: number;
    lastMessageAt: number;
    resolvedAt: number | null;
    unread: boolean;
} | null>>;
/** Messages on the caller's ticket, newest first. */
export declare const messages: import("convex/server").RegisteredQuery<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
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
        _id: import("convex/values").GenericId<"supportMessages">;
        from: "staff" | "user";
        mine: boolean;
        authorName: string | null;
        body: string;
        photos: string[];
        at: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** F-91 / M-91 order picker: the caller's recent orders. */
export declare const orderChoices: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
}, Promise<{
    orderId: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmName: string;
    consumerFirstName: string;
    placedAt: number;
    totalKobo: number;
}[]>>;
