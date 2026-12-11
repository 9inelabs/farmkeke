import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
type Entry = Pick<Doc<"ledgerEntries">, "kind" | "amountKobo" | "status" | "_creationTime">;
export type LedgerTotals = NonNullable<Doc<"farms">["ledgerTotals"]>;
export declare const EMPTY_TOTALS: LedgerTotals;
/** Adds (sign 1) or removes (sign -1) one entry's part of the totals. */
export declare function applyEntry(totals: LedgerTotals, e: Entry, sign: 1 | -1): LedgerTotals;
/**
 * Call after a ledger entry is inserted (before null) or its status changes.
 * A farm without totals yet starts them here; they are complete only if this
 * is its first entry, otherwise the backfill completes them.
 */
export declare function ledgerTotalsChanged(ctx: MutationCtx, farmId: Id<"farms">, before: Entry | null, after: Entry | null): Promise<void>;
/** Changes one ledger entry's status and moves its farm's totals to match. */
export declare function setLedgerStatus(ctx: MutationCtx, entry: Doc<"ledgerEntries">, status: Doc<"ledgerEntries">["status"]): Promise<void>;
export {};
