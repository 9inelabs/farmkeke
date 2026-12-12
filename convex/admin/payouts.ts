// Admin → Money → Payouts (held payments, 12 Dec 2026; see lib/payouts.ts).
// Farmkeke holds each farm's share of a paid order. Staff see what's waiting:
// - ready: confirmed by the shopper (or pickup code, or by phone), grouped by
//   farm, released together in one Paystack transfer (transfer fee and any
//   refund debt come off the farm's payout);
// - delivered but not confirmed: staff call the shopper, then confirm by phone;
// - problem reported: waits for the decision;
// - on the way: paid, not delivered yet.
// Releasing money and confirming by phone need "payouts.release" (Founder,
// Admin and Finance by default). Nothing is ever released automatically.
import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { writeAudit } from "../lib/audit";
import { requireStaff } from "../lib/auth";
import { nextCounter } from "../lib/counters";
import { ledger, logOrderEvent } from "../lib/orders";
import { naira, notifyConsumer, notifyFarm } from "../lib/notify";
import { payoutAmounts, payoutState } from "../lib/payouts";
import { paymentsLive } from "../lib/paystack";
import { freshReference } from "../payments/payouts";

/** Held orders read for the queue; more than this and the page says so. */
const HELD_READ = 2000;

async function heldOrders(ctx: QueryCtx) {
  return await ctx.db
    .query("orders")
    .withIndex("by_escrow", (q) => q.eq("escrow", "held"))
    .take(HELD_READ);
}

const orderLine = (o: Doc<"orders">) => ({
  orderId: o._id,
  number: o.number,
  status: o.status,
  fulfilment: o.fulfilment,
  shareKobo: o.farmShareKobo ?? 0,
  itemsTotalKobo: o.itemsTotalKobo,
  commissionKobo: o.commissionKobo ?? 0,
  shopperName: o.contact.name,
  shopperPhone: o.contact.phone,
  paidAt: o.paidAt ?? null,
  deliveredAt: o.deliveredAt ?? null,
  confirmedAt: o.confirmedAt ?? null,
  confirmedVia: o.confirmedVia ?? null,
  confirmNote: o.confirmNote ?? null,
  disputeId: o.disputeId ?? null,
});

/** What's held and waiting, by state; ready orders grouped by farm with what each farm would receive. */
export const queue = query({
  args: {},
  handler: async (ctx) => {
    await requireStaff(ctx, "money.view");
    const held = await heldOrders(ctx);
    const farms = new Map<Id<"farms">, Doc<"farms"> | null>();
    const farmOf = async (id: Id<"farms">) => {
      if (!farms.has(id)) farms.set(id, await ctx.db.get("farms", id));
      return farms.get(id)!;
    };
    const ready = new Map<Id<"farms">, Doc<"orders">[]>();
    const unconfirmed: Doc<"orders">[] = [];
    const problems: Doc<"orders">[] = [];
    const onHold: Doc<"orders">[] = [];
    let onTheWayKobo = 0;
    let onTheWay = 0;
    let heldKobo = 0;
    for (const o of held) {
      const state = payoutState(o);
      heldKobo += o.farmShareKobo ?? 0;
      if (state === "ready") ready.set(o.farmId, [...(ready.get(o.farmId) ?? []), o]);
      else if (state === "awaiting_confirmation") unconfirmed.push(o);
      else if (state === "problem") problems.push(o);
      else if (state === "on_hold") onHold.push(o);
      else if (state === "awaiting_delivery") {
        onTheWay++;
        onTheWayKobo += o.farmShareKobo ?? 0;
      }
    }
    const withFarm = async (o: Doc<"orders">) => ({ ...orderLine(o), farmId: o.farmId, farmName: (await farmOf(o.farmId))?.name ?? "Farm" });
    const readyFarms = await Promise.all(
      [...ready.entries()].map(async ([farmId, orders]) => {
        const farm = await farmOf(farmId);
        const gross = orders.reduce((sum, o) => sum + (o.farmShareKobo ?? 0), 0);
        const amounts = payoutAmounts(gross, farm?.owedKobo ?? 0);
        const sending = await ctx.db
          .query("payouts")
          .withIndex("by_farmId", (q) => q.eq("farmId", farmId))
          .order("desc")
          .first();
        return {
          farmId,
          farmName: farm?.name ?? "Farm",
          farmPhone: farm?.phone ?? null,
          bankName: farm?.bankName ?? "",
          accountLast4: farm?.accountNumber.slice(-4) ?? "",
          accountName: farm?.accountName ?? "",
          orders: orders.sort((a, b) => (a.confirmedAt ?? 0) - (b.confirmedAt ?? 0)).map(orderLine),
          ...amounts,
          canRelease: amounts.amountKobo > 0 && farm !== null,
          // A payout still on its way to this farm
          payoutInFlight: sending !== null && sending.status === "pending",
        };
      }),
    );
    readyFarms.sort((a, b) => b.amountKobo - a.amountKobo);
    return {
      live: paymentsLive(),
      capped: held.length === HELD_READ,
      heldKobo,
      readyKobo: readyFarms.reduce((sum, f) => sum + f.grossKobo, 0),
      ready: readyFarms,
      unconfirmed: await Promise.all(unconfirmed.sort((a, b) => (a.deliveredAt ?? 0) - (b.deliveredAt ?? 0)).map(withFarm)),
      problems: await Promise.all(problems.map(withFarm)),
      onHold: await Promise.all(onHold.map(withFarm)),
      onTheWay,
      onTheWayKobo,
    };
  },
});

/** Payouts sent, sending and failed, newest first. */
export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "money.view");
    const result = await ctx.db.query("payouts").order("desc").paginate(args.paginationOpts);
    const page = await Promise.all(
      result.page.map(async (p) => {
        const farm = await ctx.db.get("farms", p.farmId);
        const items = await ctx.db
          .query("payoutItems")
          .withIndex("by_payoutId", (q) => q.eq("payoutId", p._id))
          .take(200);
        const releasedBy = p.releasedBy ? await ctx.db.get("users", p.releasedBy) : null;
        return {
          _id: p._id,
          reference: p.reference,
          farmId: p.farmId,
          farmName: farm?.name ?? "Farm",
          status: p.status,
          sending: p.sending === true || (p.status === "pending" && p.transferCode !== undefined),
          amountKobo: p.amountKobo,
          grossKobo: p.grossKobo ?? p.amountKobo,
          feeKobo: p.feeKobo ?? 0,
          debtKobo: p.debtKobo ?? 0,
          bankName: p.bankName,
          accountLast4: p.accountLast4,
          simulated: p.provider === "simulated",
          failureReason: p.failureReason ?? null,
          createdAt: p._creationTime,
          sentAt: p.sentAt ?? null,
          releasedByName: releasedBy?.name ?? null,
          orderNumbers: await Promise.all(items.map(async (i) => (await ctx.db.get("orders", i.orderId))?.number ?? "")),
        };
      }),
    );
    return { ...result, page };
  },
});

/**
 * Staff called the shopper, who said the order arrived in good condition: it
 * becomes ready to pay out. Only for a delivered (or collected) order nobody
 * has confirmed yet.
 */
export const confirmByPhone = mutation({
  args: { orderId: v.id("orders"), note: v.string() },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "payouts.release");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    const state = payoutState(order);
    if (state !== "awaiting_confirmation") throw new ConvexError({ code: "CANNOT_CONFIRM", state });
    const note = args.note.trim();
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "order.confirm_by_phone",
      targetTable: "orders",
      targetId: order._id,
      reason: note,
      details: { number: order.number, shareKobo: order.farmShareKobo ?? 0 },
    });
    await ctx.db.patch("orders", order._id, {
      confirmedAt: Date.now(),
      confirmedVia: "staff",
      confirmedById: staff._id,
      confirmNote: note,
    });
    await logOrderEvent(ctx, order._id, "confirmed", { kind: "staff", id: staff._id }, `Confirmed by phone: ${note}`);
    return null;
  },
});

/**
 * Pays a farm its ready orders in one Paystack transfer. `orderIds` are the
 * orders staff saw on the page; each must still be ready. The farm receives
 * the shares, minus any refund debt it owes (or plus a credit), minus
 * Paystack's transfer fee.
 */
export const release = mutation({
  args: { farmId: v.id("farms"), orderIds: v.array(v.id("orders")) },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "payouts.release");
    const farm = await ctx.db.get("farms", args.farmId);
    if (farm === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (args.orderIds.length === 0 || args.orderIds.length > 200) throw new ConvexError({ code: "NO_ORDERS" });
    const ids = [...new Set(args.orderIds)];
    const orders: Doc<"orders">[] = [];
    for (const id of ids) {
      const o = await ctx.db.get("orders", id);
      if (o === null || o.farmId !== farm._id) throw new ConvexError({ code: "NOT_FOUND" });
      // Something changed since the page loaded (a problem report, a refund, another release)
      if (payoutState(o) !== "ready") throw new ConvexError({ code: "NOT_READY", number: o.number });
      orders.push(o);
    }
    const gross = orders.reduce((sum, o) => sum + (o.farmShareKobo ?? 0), 0);
    const amounts = payoutAmounts(gross, farm.owedKobo ?? 0);
    if (amounts.amountKobo <= 0) throw new ConvexError({ code: "NOTHING_TO_SEND", ...amounts });

    const now = Date.now();
    const reference = `FKP-${await nextCounter(ctx, "payout", 10001)}`;
    const provider = paymentsLive() ? ("paystack" as const) : ("simulated" as const);
    const payoutId = await ctx.db.insert("payouts", {
      farmId: farm._id,
      amountKobo: amounts.amountKobo,
      grossKobo: amounts.grossKobo,
      debtKobo: amounts.debtKobo,
      feeKobo: amounts.feeKobo,
      status: "pending",
      reference,
      provider,
      bankName: farm.bankName,
      accountLast4: farm.accountNumber.slice(-4),
      attempts: 0,
      releasedBy: staff._id,
    });
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "payout.release",
      targetTable: "payouts",
      targetId: payoutId,
      reason: `Released ${orders.length} confirmed order${orders.length === 1 ? "" : "s"} to ${farm.name}`,
      details: { reference, farm: farm.name, orders: orders.map((o) => o.number), ...amounts },
    });
    const simulated = provider === "simulated" ? true : undefined;
    for (const o of orders) {
      await ctx.db.patch("orders", o._id, { payoutId, escrow: "released", releasedAt: now });
      await ctx.db.insert("payoutItems", {
        payoutId,
        orderId: o._id,
        farmId: farm._id,
        itemsTotalKobo: o.itemsTotalKobo,
        commissionKobo: o.commissionKobo ?? 0,
        amountKobo: o.farmShareKobo ?? 0,
      });
      await ledger(ctx, o, { kind: "farm_share", amountKobo: o.farmShareKobo ?? 0, status: "pending", note: `Paid out in ${reference}`, payoutId, simulated, actorId: staff._id });
      await logOrderEvent(ctx, o._id, "released", { kind: "staff", id: staff._id }, `Paid out in ${reference}`);
    }
    // The fee and any debt are recorded against the first order of the payout
    const first = orders[0]!;
    if (amounts.debtKobo !== 0) {
      await ctx.db.patch("farms", farm._id, { owedKobo: (farm.owedKobo ?? 0) - amounts.debtKobo });
      await ledger(ctx, first, {
        kind: "debt_recovered",
        amountKobo: amounts.debtKobo,
        status: "pending",
        note: amounts.debtKobo > 0 ? `Taken from ${reference} for an earlier refund` : `Credit added to ${reference}`,
        payoutId,
        simulated,
        actorId: staff._id,
      });
    }
    await ledger(ctx, first, { kind: "transfer_fee", amountKobo: amounts.feeKobo, status: "pending", note: `Paystack transfer fee for ${reference}`, payoutId, simulated, actorId: staff._id });
    await notifyFarm(
      ctx,
      first,
      "payout_started",
      `${naira(amounts.amountKobo)} is on its way to your bank`,
      `Farmkeke is paying you for ${orders.length === 1 ? `order ${first.number}` : `${orders.length} orders`}: ${naira(amounts.grossKobo)}${amounts.debtKobo > 0 ? `, minus ${naira(amounts.debtKobo)} for an earlier refund` : amounts.debtKobo < 0 ? `, plus a ${naira(-amounts.debtKobo)} credit` : ""}, minus Paystack's ${naira(amounts.feeKobo)} transfer fee. It goes to ${farm.bankName} ••${farm.accountNumber.slice(-4)}.`,
      // One text per payout: the one when it lands (payments/payouts.ts)
      false,
    );
    await ctx.scheduler.runAfter(0, internal.payments.payouts.send, { payoutId });
    return { payoutId, reference, ...amounts };
  },
});

/** Sends a failed payout again, with a fresh Paystack reference, to the farm's current bank account. */
export const retry = mutation({
  args: { payoutId: v.id("payouts"), reason: v.string() },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "payouts.release");
    const payout = await ctx.db.get("payouts", args.payoutId);
    if (payout === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (payout.status !== "failed") throw new ConvexError({ code: "WRONG_STATUS", status: payout.status });
    const farm = await ctx.db.get("farms", payout.farmId);
    if (farm === null) throw new ConvexError({ code: "NOT_FOUND" });
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "payout.retry",
      targetTable: "payouts",
      targetId: payout._id,
      reason: args.reason,
      details: { reference: payout.reference, amountKobo: payout.amountKobo, failureReason: payout.failureReason ?? null },
    });
    // The farm may have changed its bank account since
    await ctx.db.patch("payouts", payout._id, { bankName: farm.bankName, accountLast4: farm.accountNumber.slice(-4) });
    await freshReference(ctx, payout);
    await ctx.scheduler.runAfter(0, internal.payments.payouts.send, { payoutId: payout._id });
    return null;
  },
});

/** Reminds the shopper to confirm (or report) a delivered order staff can't reach by phone. */
export const remindShopper = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "payouts.release");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (payoutState(order) !== "awaiting_confirmation") throw new ConvexError({ code: "CANNOT_CONFIRM" });
    await notifyConsumer(
      ctx,
      order,
      "confirm_receipt",
      `Did order ${order.number} arrive in good condition?`,
      "Please confirm on your order page, or report a problem, so we can pay the farm.",
    );
    return null;
  },
});
