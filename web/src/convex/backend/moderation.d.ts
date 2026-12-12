export declare const reportMessage: import("convex/server").RegisteredMutation<"public", {
    details?: string | undefined;
    reason: "other" | "abuse" | "spam" | "scam" | "inappropriate";
    messageId: import("convex/values").GenericId<"messages">;
}, Promise<{
    reportId: import("convex/values").GenericId<"contentReports">;
    already: boolean;
}>>;
export declare const reportReview: import("convex/server").RegisteredMutation<"public", {
    details?: string | undefined;
    reason: "other" | "abuse" | "spam" | "scam" | "inappropriate";
    reviewId: import("convex/values").GenericId<"reviews">;
}, Promise<{
    reportId: import("convex/values").GenericId<"contentReports">;
    already: boolean;
}>>;
/** Report the other person on the order, without blocking them. */
export declare const reportPerson: import("convex/server").RegisteredMutation<"public", {
    details?: string | undefined;
    reason: "other" | "abuse" | "spam" | "scam" | "inappropriate";
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<{
    reportId: import("convex/values").GenericId<"contentReports">;
    already: boolean;
}>>;
export declare const block: import("convex/server").RegisteredMutation<"public", {
    reason?: "other" | "abuse" | "spam" | "scam" | "inappropriate" | undefined;
    details?: string | undefined;
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
export declare const unblock: import("convex/server").RegisteredMutation<"public", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<null>>;
