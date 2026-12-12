// Farmer earnings (F-60, F-61). Held payments (since 12 Dec 2026, see
// lib/payouts.ts): Farmkeke holds the farm's share of each paid order (products
// minus Farmkeke's fee) until the shopper confirms it arrived in good
// condition, then staff pay it to the farm's bank. The farm sees what it can
// expect, as a reference (not a wallet), and its payouts. Paystack's transfer
// fee and any refund the farm owes come off a payout. (From 17 Nov to 12 Dec
// 2026 Paystack split each payment and sent the share at once.)
import { paginationOptsValidator } from "convex/server";
import type { Doc } from "./_generated/dataModel";
import { query, type QueryCtx } from "./_generated/server";
import { getViewer } from "./lib/auth";
import { applyEntry, EMPTY_TOTALS } from "./lib/ledgerTotals";
import { payoutState } from "./lib/payouts";
import { paymentsLive } from "./lib/paystack";
import { getRules } from "./lib/settings";

// What the farm sees: its shares, Farmkeke's fee, and its refund debts
const FARM_KINDS: Doc<"ledgerEntries">["kind"][] = ["farm_share", "commission", "farm_debt", "debt_recovered", "transfer_fee"];

const DIRECTION = {
  farm_share: "in",
  commission: "fee",
  transfer_fee: "fee",
  farm_debt: "owed",
  debt_recovered: "recovered",
} as const;

async function viewerFarm(ctx: QueryCtx) {
  const user = await getViewer(ctx);
  if (user === null || user.isAnonymous) return null;
  return await ctx.db
    .query("farms")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .unique();
}

export const summary = query({
  args: {},
  handler: async (ctx) => {
    const farm = await viewerFarm(ctx);
    if (farm === null) return null;
    const rules = await getRules(ctx);

    // Lifetime totals kept on the farm (audit PERF-01); until a farm's are
    // complete (backfill not run yet), add up its latest ledger entries
    let totals = farm.ledgerTotals?.complete ? farm.ledgerTotals : null;
    if (totals === null) {
      totals = EMPTY_TOTALS;
      const entries = await ctx.db
        .query("ledgerEntries")
        .withIndex("by_farmId", (q) => q.eq("farmId", farm._id))
        .order("desc")
        .take(2000);
      for (const e of entries) totals = applyEntry(totals, e, 1);
    }
    const { earnedKobo, commissionKobo, recoveredKobo, paidOrders } = totals;
    const lastPaid =
      totals.lastPaidKobo !== undefined && totals.lastPaidAt !== undefined
        ? { amountKobo: totals.lastPaidKobo, at: totals.lastPaidAt }
        : null;

    // Held payments: what the farm can expect, by where each order stands
    const held = await ctx.db
      .query("orders")
      .withIndex("by_farmId_and_escrow", (q) => q.eq("farmId", farm._id).eq("escrow", "held"))
      .take(500);
    const expected = { totalKobo: 0, readyKobo: 0, waitingKobo: 0, problemKobo: 0, orders: 0 };
    for (const o of held) {
      const state = payoutState(o);
      const share = o.farmShareKobo ?? 0;
      if (share <= 0 || state === null || state === "nothing_due" || state === "in_payout") continue;
      expected.totalKobo += share;
      expected.orders++;
      if (state === "ready") expected.readyKobo += share;
      else if (state === "problem" || state === "on_hold") expected.problemKobo += share;
      else expected.waitingKobo += share;
    }
    const recentPayouts = await ctx.db
      .query("payouts")
      .withIndex("by_farmId", (q) => q.eq("farmId", farm._id))
      .order("desc")
      .take(5);
    const payoutOrders = await Promise.all(
      recentPayouts.map(async (p) => (await ctx.db.query("payoutItems").withIndex("by_payoutId", (q) => q.eq("payoutId", p._id)).take(200)).length),
    );

    const owed = farm.owedKobo ?? 0;
    return {
      /**
       * Held payments: what Farmkeke holds for the farm and will pay once each
       * order is confirmed. A reference, not a balance the farm can withdraw.
       * ready: confirmed, waiting for Farmkeke to send; waiting: not delivered
       * or not confirmed yet; problem: a problem was reported.
       */
      expected,
      /** The farm's latest payouts */
      payouts: recentPayouts.map((p, i) => ({
        _id: p._id,
        orders: payoutOrders[i] ?? 0,
        reference: p.reference,
        status: p.status,
        amountKobo: p.amountKobo,
        grossKobo: p.grossKobo ?? p.amountKobo,
        feeKobo: p.feeKobo ?? 0,
        debtKobo: p.debtKobo ?? 0,
        createdAt: p._creationTime,
        sentAt: p.sentAt ?? null,
      })),
      /** Everything paid to the farm (payouts, and Paystack split payments before 12 Dec 2026) */
      earnedKobo,
      paidOrders,
      lastPaid,
      commissionKobo,
      commissionBps: rules.commissionBps,
      /** Refunds Farmkeke paid that the farm still owes, taken from its next payout */
      owedKobo: Math.max(owed, 0),
      /** Money Farmkeke owes the farm, added to its next payout */
      creditKobo: Math.max(-owed, 0),
      /** Taken from the farm's shares so far to pay refunds back (negative: credits paid) */
      recoveredKobo,
      // Held payments: Farmkeke pays the farm by transfer, so there's nothing to set up at Paystack
      paystack: (paymentsLive() ? "ready" : "test") as "test" | "ready" | "problem" | "setting_up",
      payoutAccount: { bankName: farm.bankName, accountLast4: farm.accountNumber.slice(-4), accountName: farm.accountName },
    };
  },
});

/** F-61: money movements on the farm's orders, newest first. */
export const transactions = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const farm = await viewerFarm(ctx);
    if (farm === null) return { page: [], isDone: true, continueCursor: "" };
    const result = await ctx.db
      .query("ledgerEntries")
      .withIndex("by_farmId", (q) => q.eq("farmId", farm._id))
      .order("desc")
      .paginate(args.paginationOpts);
    const numbers = new Map<string, string>();
    const page = [];
    for (const e of result.page) {
      if (!FARM_KINDS.includes(e.kind)) continue;
      if (!numbers.has(e.orderId)) numbers.set(e.orderId, (await ctx.db.get("orders", e.orderId))?.number ?? "");
      page.push({
        _id: e._id,
        at: e._creationTime,
        kind: e.kind,
        amountKobo: e.amountKobo,
        // farm_share: sent to the farm by Paystack (net of fee and any debt);
        // commission: shown for information; farm_debt: a refund the farm owes;
        // debt_recovered: taken from a share to pay a debt back
        direction: DIRECTION[e.kind as keyof typeof DIRECTION],
        status: e.status,
        orderId: e.orderId,
        orderNumber: numbers.get(e.orderId) ?? "",
        note: e.note ?? null,
        simulated: e.simulated === true,
      });
    }
    return { ...result, page };
  },
});
