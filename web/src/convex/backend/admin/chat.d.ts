export declare const get: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    orderId: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    conversationId: import("convex/values").GenericId<"conversations"> | null;
    shopper: {
        name: string;
        phone: string;
    };
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        phone: string;
    } | null;
    lastMessageAt: number | null;
    consumerUnread: number;
    farmerUnread: number;
} | null>>;
export declare const messages: import("convex/server").RegisteredQuery<"public", {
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
