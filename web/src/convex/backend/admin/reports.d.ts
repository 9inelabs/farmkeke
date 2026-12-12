export declare const list: import("convex/server").RegisteredQuery<"public", {
    status: "open" | "actioned" | "dismissed";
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
        _id: import("convex/values").GenericId<"contentReports">;
        kind: "review" | "message" | "user";
        reason: "other" | "abuse" | "spam" | "scam" | "inappropriate" | "blocked";
        details: string | null;
        snapshot: string | null;
        status: "open" | "actioned" | "dismissed";
        outcome: string | null;
        createdAt: number;
        handledAt: number | null;
        handledBy: string | null;
        reporter: {
            side: "farm" | "shop";
            name: string;
        };
        reported: {
            userId: import("convex/values").GenericId<"users"> | null;
            isFarm: boolean;
            name: string;
            blocked: boolean;
        };
        order: {
            _id: import("convex/values").GenericId<"orders">;
            number: string;
        } | null;
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
        } | null;
        messageRemoved: boolean | null;
        reviewHidden: boolean | null;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Sidebar badge: open reports (up to 99). */
export declare const openCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
export declare const act: import("convex/server").RegisteredMutation<"public", {
    note: string;
    action: "dismiss" | "resolve" | "remove_message" | "hide_review";
    reportId: import("convex/values").GenericId<"contentReports">;
}, Promise<null>>;
/** Puts back a removed message or a hidden review. */
export declare const restore: import("convex/server").RegisteredMutation<"public", {
    note: string;
    reportId: import("convex/values").GenericId<"contentReports">;
}, Promise<null>>;
