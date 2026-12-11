// One-off maintenance (clearTable is for the dev deployment only). Internal
// only: callable from the Convex dashboard or `npx convex run`, never by the
// app or website.
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { applyEntry, EMPTY_TOTALS } from "./lib/ledgerTotals";
import { ORDER_COUNTS_READY, setOrderCount } from "./lib/orderCounts";
import type { OrderStatus } from "./lib/orders";

// Only order/payment/notification test data can be cleared. Users, farms,
// listings, areas, categories and settings are never in this list.
const CLEARABLE = v.union(
  v.literal("orders"),
  v.literal("checkouts"),
  v.literal("orderEvents"),
  v.literal("ledgerEntries"),
  v.literal("notifications"),
  v.literal("paymentAttempts"),
  v.literal("unmatchedPaymentEvents"),
  v.literal("refunds"),
  v.literal("payouts"),
  v.literal("payoutItems"),
);

/** Deletes every document in one clearable table, in batches. Returns how many were deleted. */
export const clearTable = internalMutation({
  args: { table: CLEARABLE },
  returns: v.object({ deleted: v.number(), more: v.boolean() }),
  handler: async (ctx, { table }) => {
    const batch = await ctx.db.query(table).take(200);
    for (const doc of batch) await ctx.db.delete(doc._id);
    const more = batch.length === 200;
    if (more) await ctx.scheduler.runAfter(0, internal.maintenance.clearTable, { table });
    return { deleted: batch.length, more };
  },
});

// Statuses the dashboard's pipeline shows (still in progress)
const PIPELINE: OrderStatus[] = [
  "placed", "paid", "accepted", "preparing", "ready_for_rider", "out_for_delivery", "with_rider", "at_pickup_point", "ready_for_collection",
];

/**
 * Audit ADM-01: counts the orders in each in-progress status once, so the
 * dashboard can read counters (lib/orderCounts) instead of the orders. Run
 * once after deploying, on each deployment (and again after clearing orders):
 *   npx convex run maintenance:backfillOrderCounts
 * Goes one status per run and schedules itself for the next.
 */
export const backfillOrderCounts = internalMutation({
  args: { index: v.optional(v.number()) },
  returns: v.object({ status: v.union(v.string(), v.null()), count: v.number() }),
  handler: async (ctx, args) => {
    const i = args.index ?? 0;
    if (i >= PIPELINE.length) {
      const ready = await ctx.db.query("counters").withIndex("by_name", (q) => q.eq("name", ORDER_COUNTS_READY)).unique();
      if (ready === null) await ctx.db.insert("counters", { name: ORDER_COUNTS_READY, value: 1 });
      return { status: null, count: 0 };
    }
    const status = PIPELINE[i]!;
    let count = 0;
    for await (const _ of ctx.db.query("orders").withIndex("by_status", (q) => q.eq("status", status))) count++;
    await setOrderCount(ctx, status, count);
    await ctx.scheduler.runAfter(0, internal.maintenance.backfillOrderCounts, { index: i + 1 });
    return { status, count };
  },
});

// Audit SEC-07 and SEC-08: uploads that never got attached to anything (the
// app closed mid-way, or the file was refused) are deleted after a day.
const UNUSED_UPLOAD_AGE_MS = 24 * 3_600_000;
// How far back each run looks; older unclaimed files were handled by earlier runs
const UNUSED_UPLOAD_WINDOW_MS = 7 * 24 * 3_600_000;
// Set on the first run: files uploaded before claims were recorded are never touched
const UPLOAD_TRACKING_SINCE = "uploads-tracking-since";

/** Cron (daily): deletes unclaimed uploads at least a day old, uploaded since tracking began. */
export const pruneUnusedUploads = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())), now: v.optional(v.number()) },
  returns: v.object({ checked: v.number(), deleted: v.number() }),
  handler: async (ctx, args) => {
    // One run pages through the window with the same "now"
    const now = args.now ?? Date.now();
    const since = await ctx.db.query("counters").withIndex("by_name", (q) => q.eq("name", UPLOAD_TRACKING_SINCE)).unique();
    if (since === null) {
      // First run after this code was deployed: start the clock now
      await ctx.db.insert("counters", { name: UPLOAD_TRACKING_SINCE, value: now });
      return { checked: 0, deleted: 0 };
    }
    const from = Math.max(since.value, now - UNUSED_UPLOAD_WINDOW_MS);
    const page = await ctx.db.system
      .query("_storage")
      .withIndex("by_creation_time", (q) => q.gte("_creationTime", from).lt("_creationTime", now - UNUSED_UPLOAD_AGE_MS))
      .paginate({ cursor: args.cursor ?? null, numItems: 200 });
    const files = page.page;
    if (!page.isDone) await ctx.scheduler.runAfter(0, internal.maintenance.pruneUnusedUploads, { cursor: page.continueCursor, now });
    let deleted = 0;
    for (const file of files) {
      const claimed = await ctx.db
        .query("fileClaims")
        .withIndex("by_storageId", (q) => q.eq("storageId", file._id))
        .first();
      if (claimed === null) {
        await ctx.storage.delete(file._id);
        deleted++;
      }
    }
    return { checked: files.length, deleted };
  },
});

// Every rate-limit window is an hour or less, so a row untouched for 2 days is spent
const RATE_LIMIT_KEEP_MS = 2 * 24 * 3_600_000;

/** Cron (daily, audit SEC-10): deletes rate-limit rows whose window ended long ago. */
export const pruneRateLimits = internalMutation({
  args: {},
  returns: v.object({ deleted: v.number() }),
  handler: async (ctx) => {
    const old = await ctx.db
      .query("paymentRateLimits")
      .withIndex("by_windowStart", (q) => q.lt("windowStart", Date.now() - RATE_LIMIT_KEEP_MS))
      .take(500);
    for (const row of old) await ctx.db.delete("paymentRateLimits", row._id);
    if (old.length === 500) await ctx.scheduler.runAfter(0, internal.maintenance.pruneRateLimits, {});
    return { deleted: old.length };
  },
});

/**
 * Audit PERF-01: works out every farm's lifetime money totals from its ledger
 * once (farms with entries from before the totals were kept). Run once after
 * deploying, on each deployment (and again after clearing ledgerEntries):
 *   npx convex run maintenance:backfillLedgerTotals
 * It goes through farms in batches and schedules itself until done. Safe to
 * run again: each farm's totals are recomputed from scratch.
 */
export const backfillLedgerTotals = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  returns: v.object({ farms: v.number(), more: v.boolean() }),
  handler: async (ctx, args) => {
    const page = await ctx.db.query("farms").paginate({ cursor: args.cursor ?? null, numItems: 20 });
    for (const farm of page.page) {
      let totals = EMPTY_TOTALS;
      for await (const e of ctx.db.query("ledgerEntries").withIndex("by_farmId", (q) => q.eq("farmId", farm._id))) {
        totals = applyEntry(totals, e, 1);
      }
      await ctx.db.patch("farms", farm._id, { ledgerTotals: { ...totals, complete: true } });
    }
    if (!page.isDone) await ctx.scheduler.runAfter(0, internal.maintenance.backfillLedgerTotals, { cursor: page.continueCursor });
    return { farms: page.page.length, more: !page.isDone };
  },
});
