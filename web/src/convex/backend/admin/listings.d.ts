/** A-40: listings by status, optionally one category or one farm. */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "draft" | "under_review" | "needs_changes" | "live" | "paused" | undefined;
    farmId?: import("convex/values").GenericId<"farms"> | undefined;
    categoryId?: import("convex/values").GenericId<"categories"> | undefined;
    search?: string | undefined;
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
        _id: import("convex/values").GenericId<"listings">;
        name: string;
        status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string | null;
        outOfStock: boolean;
        submittedAt: number | null;
        liveAt: number | null;
        coverUrl: string | null;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** A-41 badge: listings waiting for review (up to 99). */
export declare const queueCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
/** A-41: waiting for review, oldest first. */
export declare const queue: import("convex/server").RegisteredQuery<"public", {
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
        _id: import("convex/values").GenericId<"listings">;
        name: string;
        farmName: string | null;
        coverUrl: string | null;
        submittedAt: number | null;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** A-42: everything about one listing, with photos and its price/unit history. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<{
    listing: {
        _id: import("convex/values").GenericId<"listings">;
        _creationTime: number;
        submittedAt?: number | undefined;
        description?: string | undefined;
        categoryId?: import("convex/values").GenericId<"categories"> | undefined;
        subtype?: string | undefined;
        harvestedOn?: string | undefined;
        reviewNote?: string | undefined;
        liveAt?: number | undefined;
        deletedAt?: number | undefined;
        soldOutAt?: number | undefined;
        restockedAt?: number | undefined;
        units: {
            unitId: import("convex/values").GenericId<"units">;
            priceKobo: number;
            stock: number;
            minOrder: number;
        }[];
        delivery: boolean;
        pickup: boolean;
        name: string;
        status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
        farmId: import("convex/values").GenericId<"farms">;
        photoIds: import("convex/values").GenericId<"_storage">[];
    };
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        trusted: boolean;
        status: "active" | "suspended";
    } | null;
    category: string | null;
    units: {
        unit: string;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    photoUrls: (string | null)[];
    history: {
        _id: import("convex/values").GenericId<"listingEvents">;
        _creationTime: number;
        details?: string | undefined;
        listingId: import("convex/values").GenericId<"listings">;
        kind: string;
        actorId: import("convex/values").GenericId<"users">;
    }[];
    sendBackReasons: readonly ["Photos are unclear or don't show the produce", "Photos look like stock images, not your own produce", "Name or description doesn't match the photos", "Price looks wrong for the unit", "Wrong category", "This produce isn't allowed on Farmkeke"];
} | null>>;
export declare const approve: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
    reason: string;
}, Promise<void>>;
/** A-43: return a listing waiting for review, saying what to fix (F-31). */
export declare const sendBack: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    listingId: import("convex/values").GenericId<"listings">;
    reason: string;
}, Promise<void>>;
/** A-43: take down a live or paused listing, saying what to fix (F-31). */
export declare const unpublish: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    listingId: import("convex/values").GenericId<"listings">;
    reason: string;
}, Promise<void>>;
