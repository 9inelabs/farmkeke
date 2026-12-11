/** A day after the consumer confirms: "How was your order?" (section 5, push). */
export declare const remind: import("convex/server").RegisteredMutation<"internal", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** M-73 / W-57: the order to rate, and the review if it's already done. */
export declare const forOrder: import("convex/server").RegisteredQuery<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    orderId: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    farmPhotoUrl: string | null;
    deliveredAt: number | null;
    items: {
        name: string;
        quantity: number;
        imageUrl: string | null;
    }[];
    canReview: boolean;
    review: {
        _id: import("convex/values").GenericId<"reviews">;
        rating: number;
        tags: string[];
        comment: string | null;
        reviewerName: string | null;
        createdAt: number;
        itemRatings: {
            rating: number;
            index: number;
        }[];
    } | null;
} | null>>;
/** Posts the one review for an order: 1 to 5 stars, tags, an optional comment. */
export declare const submit: import("convex/server").RegisteredMutation<"public", {
    comment?: string | undefined;
    itemRatings?: {
        rating: number;
        index: number;
    }[] | undefined;
    orderId: import("convex/values").GenericId<"orders">;
    rating: number;
    tags: string[];
}, Promise<{
    reviewId: import("convex/values").GenericId<"reviews">;
}>>;
/** A farm's rating: average (one decimal), count, and stars[0] = 1★ … stars[4] = 5★. */
export declare const summary: import("convex/server").RegisteredQuery<"public", {
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<{
    average: null;
    count: number;
    stars: number[];
} | {
    average: number;
    count: number;
    stars: number[];
}>>;
/** A farm's reviews, newest first. */
export declare const listPublic: import("convex/server").RegisteredQuery<"public", {
    farmId: import("convex/values").GenericId<"farms">;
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
        _id: import("convex/values").GenericId<"reviews">;
        rating: number;
        tags: string[];
        comment: string | null;
        reviewerName: string | null;
        createdAt: number;
        itemRatings: {
            rating: number;
            index: number;
        }[];
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** F-80: the signed-in farm's rating. */
export declare const mySummary: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    average: null;
    count: number;
    stars: number[];
} | {
    average: number;
    count: number;
    stars: number[];
} | null>>;
/** F-80: the farm's reviews, newest first, optionally one star rating only. */
export declare const listMine: import("convex/server").RegisteredQuery<"public", {
    stars?: number | undefined;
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
        orderId: import("convex/values").GenericId<"orders">;
        orderNumber: string;
        hidden: boolean;
        _id: import("convex/values").GenericId<"reviews">;
        rating: number;
        tags: string[];
        comment: string | null;
        reviewerName: string | null;
        createdAt: number;
        itemRatings: {
            rating: number;
            index: number;
        }[];
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
