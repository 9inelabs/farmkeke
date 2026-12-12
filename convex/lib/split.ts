// Each farm's part of a payment. Since 12 Dec 2026 (held payments, see
// lib/payouts.ts) the whole payment goes to Farmkeke and nothing is split at
// Paystack: each order holds its farm's share (products minus Farmkeke's
// commission) until staff pay it out. Any refund debt the farm owes, or
// credit it has, is settled in the payout, not here. The parts are still
// stored on the payment attempt (paymentAttempts.split): they record which
// orders the payment covered when it started.
//
// From 17 Nov to 12 Dec 2026 payments were split by Paystack (each farm a
// subaccount); orders paid then have their share already, and no heldAt.
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { ENDED } from "./orders";
import { commissionOn, getRules } from "./settings";

export type SplitPart = {
  orderId: Id<"orders">;
  farmId: Id<"farms">;
  /** Paystack split only (before 12 Dec 2026): the farm's subaccount */
  subaccount?: string;
  /** The farm's share: products minus commission */
  shareKobo: number;
  commissionKobo: number;
  /** Paystack split only: debt taken from the share (negative: a credit). 0 when held. */
  recoveredKobo: number;
  /** Paystack split only (11–12 Dec 2026): a share under Paystack's ₦100 split minimum */
  heldKobo?: number;
};

/** The checkout's orders a payment now pays for: accepted and billed, not ended, not paid. */
export const paysFor = (o: Doc<"orders">) => !ENDED.includes(o.status) && o.escrow === "none" && o.status !== "placed";

export async function ordersPaidBy(ctx: QueryCtx, checkoutId: Id<"checkouts">) {
  const orders = await ctx.db
    .query("orders")
    .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkoutId))
    .take(50);
  return orders.filter(paysFor);
}

/** Each farm's share of a payment for the checkout, as it stands now. */
export async function planSplit(ctx: QueryCtx, checkoutId: Id<"checkouts">): Promise<SplitPart[]> {
  const rules = await getRules(ctx);
  const parts: SplitPart[] = [];
  for (const order of await ordersPaidBy(ctx, checkoutId)) {
    const commissionKobo = commissionOn(order.itemsTotalKobo, rules.commissionBps);
    parts.push({
      orderId: order._id,
      farmId: order.farmId,
      shareKobo: Math.max(0, order.itemsTotalKobo - commissionKobo),
      commissionKobo,
      recoveredKobo: 0,
    });
  }
  return parts;
}
