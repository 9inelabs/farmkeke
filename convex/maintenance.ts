// One-off maintenance (clearTable is for the dev deployment only). Internal
// only: callable from the Convex dashboard or `npx convex run`, never by the
// app or website.
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import { applyEntry, EMPTY_TOTALS } from "./lib/ledgerTotals";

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
