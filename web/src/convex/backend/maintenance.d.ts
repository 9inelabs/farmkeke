/** Deletes every document in one clearable table, in batches. Returns how many were deleted. */
export declare const clearTable: import("convex/server").RegisteredMutation<"internal", {
    table: "orders" | "checkouts" | "payouts" | "orderEvents" | "refunds" | "ledgerEntries" | "paymentAttempts" | "unmatchedPaymentEvents" | "payoutItems" | "notifications";
}, Promise<{
    deleted: number;
    more: boolean;
}>>;
/**
 * Audit ADM-01: counts the orders in each in-progress status once, so the
 * dashboard can read counters (lib/orderCounts) instead of the orders. Run
 * once after deploying, on each deployment (and again after clearing orders):
 *   npx convex run maintenance:backfillOrderCounts
 * Goes one status per run and schedules itself for the next.
 */
export declare const backfillOrderCounts: import("convex/server").RegisteredMutation<"internal", {
    index?: number | undefined;
}, Promise<{
    status: null;
    count: number;
} | {
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    count: number;
}>>;
/** Cron (daily): deletes unclaimed uploads at least a day old, uploaded since tracking began. */
export declare const pruneUnusedUploads: import("convex/server").RegisteredMutation<"internal", {
    cursor?: string | null | undefined;
    now?: number | undefined;
}, Promise<{
    checked: number;
    deleted: number;
}>>;
/** Cron (daily, audit SEC-10): deletes rate-limit rows whose window ended long ago. */
export declare const pruneRateLimits: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    deleted: number;
}>>;
/**
 * Audit PERF-01: works out every farm's lifetime money totals from its ledger
 * once (farms with entries from before the totals were kept). Run once after
 * deploying, on each deployment (and again after clearing ledgerEntries):
 *   npx convex run maintenance:backfillLedgerTotals
 * It goes through farms in batches and schedules itself until done. Safe to
 * run again: each farm's totals are recomputed from scratch.
 */
export declare const backfillLedgerTotals: import("convex/server").RegisteredMutation<"internal", {
    cursor?: string | null | undefined;
}, Promise<{
    farms: number;
    more: boolean;
}>>;
