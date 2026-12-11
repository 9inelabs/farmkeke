export declare const list: import("convex/server").RegisteredQuery<"public", {
    delivery?: "delivered" | "failed" | "pending" | undefined;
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
        id: import("convex/values").GenericId<"smsLog">;
        at: number;
        to: string;
        body: string;
        kind: "code" | "notification" | "test";
        channel: "sms" | "voice";
        sent: "failed" | "sent" | "recorded";
        delivery: "delivered" | "failed" | "pending" | null;
        deliveryStatus: string | null;
        deliveryAt: number | null;
        error: string | null;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Counts since a time (the page passes 24 hours ago), up to 1,000 texts. */
export declare const summary: import("convex/server").RegisteredQuery<"public", {
    since: number;
}, Promise<{
    capped: boolean;
    total: number;
    delivered: number;
    failed: number;
    pending: number;
    notSent: number;
    calls: number;
}>>;
