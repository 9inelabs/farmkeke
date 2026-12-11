export declare const rebuild: import("convex/server").RegisteredMutation<"internal", {
    dryRun?: boolean | undefined;
}, Promise<{
    counters: number;
    liveListings: number;
    farmsWithResponseTimes: number;
    farmsWithReplyTimes: number;
}>>;
