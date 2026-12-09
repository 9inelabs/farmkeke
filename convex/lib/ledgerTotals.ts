// A farm's lifetime money totals, kept on the farm (audit PERF-01, 9 Dec
// 2026). Earnings used to add up the farm's latest 2,000 ledger entries, so a
// busy farm's totals went wrong. Every ledger write now moves these totals
// (lib/orders.ledger and the refund status changes), and backfillLedgerTotals
// (maintenance.ts) fills them in once for farms that already had entries.
// `complete` is false while a farm's totals don't yet cover every entry;
// earnings.summary falls back to reading the ledger until then.
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

type Entry = Pick<Doc<"ledgerEntries">, "kind" | "amountKobo" | "status" | "_creationTime">;
export type LedgerTotals = NonNullable<Doc<"farms">["ledgerTotals"]>;

export const EMPTY_TOTALS: LedgerTotals = { earnedKobo: 0, commissionKobo: 0, recoveredKobo: 0, paidOrders: 0, complete: true };

/** Adds (sign 1) or removes (sign -1) one entry's part of the totals. */
export function applyEntry(totals: LedgerTotals, e: Entry, sign: 1 | -1): LedgerTotals {
  if (e.status !== "done") return totals;
  const t = { ...totals };
  if (e.kind === "farm_share") {
    t.earnedKobo += sign * e.amountKobo;
    t.paidOrders += sign;
    if (sign === 1 && (t.lastPaidAt === undefined || e._creationTime >= t.lastPaidAt)) {
      t.lastPaidKobo = e.amountKobo;
      t.lastPaidAt = e._creationTime;
    }
  }
  if (e.kind === "commission") t.commissionKobo += sign * e.amountKobo;
  if (e.kind === "debt_recovered") t.recoveredKobo += sign * e.amountKobo;
  return t;
}

/**
 * Call after a ledger entry is inserted (before null) or its status changes.
 * A farm without totals yet starts them here; they are complete only if this
 * is its first entry, otherwise the backfill completes them.
 */
export async function ledgerTotalsChanged(ctx: MutationCtx, farmId: Id<"farms">, before: Entry | null, after: Entry | null) {
  const farm = await ctx.db.get("farms", farmId);
  if (farm === null) return;
  let totals = farm.ledgerTotals;
  if (totals === undefined) {
    const entries = await ctx.db
      .query("ledgerEntries")
      .withIndex("by_farmId", (q) => q.eq("farmId", farmId))
      .take(2);
    totals = { ...EMPTY_TOTALS, complete: entries.length <= 1 };
  }
  if (before !== null) totals = applyEntry(totals, before, -1);
  if (after !== null) totals = applyEntry(totals, after, 1);
  await ctx.db.patch("farms", farmId, { ledgerTotals: totals });
}

/** Changes one ledger entry's status and moves its farm's totals to match. */
export async function setLedgerStatus(ctx: MutationCtx, entry: Doc<"ledgerEntries">, status: Doc<"ledgerEntries">["status"]) {
  if (entry.status === status) return;
  await ctx.db.patch("ledgerEntries", entry._id, { status });
  await ledgerTotalsChanged(ctx, entry.farmId, entry, { ...entry, status });
}
