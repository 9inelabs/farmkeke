// How many orders are in each status right now, kept as counters (audit
// ADM-01 and PERF-02, 9 Dec 2026). The dashboard used to read up to 500
// orders per status, which quietly undercounted and re-read them all on
// every order change. Every status change goes through checkout.place (new
// orders) or lib/orders.transition, which both call orderStatusChanged.
// maintenance.backfillOrderCounts fills the counters in once; until it has
// run, `ready` is false and the dashboard keeps reading orders.
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { OrderStatus } from "./orders";

const key = (status: OrderStatus) => `orders-status:${status}`;
export const ORDER_COUNTS_READY = "orders-status:ready";

async function counter(ctx: QueryCtx, name: string) {
  return await ctx.db
    .query("counters")
    .withIndex("by_name", (q) => q.eq("name", name))
    .unique();
}

async function add(ctx: MutationCtx, name: string, by: number) {
  const row = await counter(ctx, name);
  if (row === null) await ctx.db.insert("counters", { name, value: Math.max(0, by) });
  else await ctx.db.patch("counters", row._id, { value: Math.max(0, row.value + by) });
}

/** Call when an order is created (from null) or moves from one status to another. */
export async function orderStatusChanged(ctx: MutationCtx, from: OrderStatus | null, to: OrderStatus) {
  if (from === to) return;
  if (from !== null) await add(ctx, key(from), -1);
  await add(ctx, key(to), 1);
}

/** Sets one status's count (the backfill). */
export async function setOrderCount(ctx: MutationCtx, status: OrderStatus, value: number) {
  const row = await counter(ctx, key(status));
  if (row === null) await ctx.db.insert("counters", { name: key(status), value });
  else await ctx.db.patch("counters", row._id, { value });
}

/** The live counts for these statuses, or null until the backfill has run. */
export async function orderCounts(ctx: QueryCtx, statuses: OrderStatus[]): Promise<Record<string, number> | null> {
  if ((await counter(ctx, ORDER_COUNTS_READY)) === null) return null;
  const out: Record<string, number> = {};
  for (const s of statuses) out[s] = (await counter(ctx, key(s)))?.value ?? 0;
  return out;
}
