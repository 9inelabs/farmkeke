// A-50 All orders, A-51 Order detail, A-52 Intervene (cancel with a full
// refund, extend the farm's deadline, reassign the rider), and the stuck view.
import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { writeAudit } from "../lib/audit";
import { requireStaff } from "../lib/auth";
import { checkBill, rebillAfterCancel } from "../lib/bill";
import { notifyConsumer, notifyFarm } from "../lib/notify";
import { endWithFullRefund, logOrderEvent, orderCore, orderRow, restoreStock, transition, type OrderStatus } from "../lib/orders";
import { HOUR } from "../lib/settings";
import { fulfilment, orderStatus } from "../schema";
import { windowEnd } from "./dispatch";


// Staff can cancel until the order reaches the shopper
const CANCELLABLE: OrderStatus[] = [
  "awaiting_payment",
  "placed",
  "paid",
  "accepted",
  "preparing",
  "ready_for_rider",
  "out_for_delivery",
  "with_rider",
  "at_pickup_point",
  "ready_for_collection",
];
// Still at the farm: the stock can go back
const AT_FARM: OrderStatus[] = [
  "awaiting_payment",
  "placed",
  "paid",
  "accepted",
  "preparing",
  "ready_for_rider",
  "ready_for_collection",
];
const RIDER_STAGES: OrderStatus[] = ["accepted", "preparing", "ready_for_rider", "out_for_delivery", "with_rider"];

async function adminRow(ctx: QueryCtx, o: Doc<"orders">) {
  return {
    ...(await orderRow(ctx, o)),
    consumerName: o.contact.name,
    consumerPhone: o.contact.phone,
    riderId: o.riderId ?? null,
    disputeId: o.disputeId ?? null,
    unconfirmedFlaggedAt: o.unconfirmedFlaggedAt ?? null,
  };
}

/** A-50: filter by status, fulfilment, farm and date (placed between `from` and `to`). */
export const list = query({
  args: {
    farmId: v.optional(v.id("farms")),
    from: v.optional(v.number()),
    fulfilment: v.optional(fulfilment),
    paginationOpts: paginationOptsValidator,
    status: v.optional(orderStatus),
    to: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "orders.view");
    const { farmId, status, from, to } = args;
    const lo = from ?? 0;
    const hi = to ?? Number.MAX_SAFE_INTEGER;
    let q;
    if (farmId !== undefined && status !== undefined) {
      q = ctx.db
        .query("orders")
        .withIndex("by_farmId_and_status", (r) =>
          r.eq("farmId", farmId).eq("status", status).gte("_creationTime", lo).lte("_creationTime", hi),
        );
    } else if (farmId !== undefined) {
      q = ctx.db
        .query("orders")
        .withIndex("by_farmId_and_status", (r) => r.eq("farmId", farmId))
        .filter((f) => f.and(f.gte(f.field("_creationTime"), lo), f.lte(f.field("_creationTime"), hi)));
    } else if (status !== undefined) {
      q = ctx.db
        .query("orders")
        .withIndex("by_status", (r) => r.eq("status", status).gte("_creationTime", lo).lte("_creationTime", hi));
    } else {
      q = ctx.db.query("orders").withIndex("by_creation_time", (r) => r.gte("_creationTime", lo).lte("_creationTime", hi));
    }
    if (args.fulfilment !== undefined) {
      const want = args.fulfilment;
      q = q.filter((f) => f.eq(f.field("fulfilment"), want));
    }
    const result = await q.order("desc").paginate(args.paginationOpts);
    return { ...result, page: await Promise.all(result.page.map((o) => adminRow(ctx, o))) };
  },
});

/** A-50 search: an order by its number ("FK-20311", "20311" or "fk20311"). */
export const findByNumber = query({
  args: { number: v.string() },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "orders.view");
    const digits = args.number.replace(/\D/g, "");
    if (digits.length === 0) return null;
    for (const number of [args.number.trim().toUpperCase(), `FK-${digits}`]) {
      const order = await ctx.db
        .query("orders")
        .withIndex("by_number", (q) => q.eq("number", number))
        .first();
      if (order !== null) return order._id;
    }
    return null;
  },
});

/** A-51: everything about one order. */
export const get = query({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "orders.view");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) return null;
    const consumer = await ctx.db.get("users", order.userId);
    const farm = await ctx.db.get("farms", order.farmId);
    const checkout = await ctx.db.get("checkouts", order.checkoutId);
    const rider = order.riderId ? await ctx.db.get("riders", order.riderId) : null;
    const refunds = await ctx.db
      .query("refunds")
      .withIndex("by_orderId", (q) => q.eq("orderId", order._id))
      .take(20);
    const conversation = await ctx.db
      .query("conversations")
      .withIndex("by_orderId", (q) => q.eq("orderId", order._id))
      .unique();
    const events = await ctx.db
      .query("orderEvents")
      .withIndex("by_orderId", (q) => q.eq("orderId", order._id))
      .take(200);
    const actorNames = new Map<string, string>();
    for (const e of events) {
      if (e.actorId && !actorNames.has(e.actorId)) {
        const u = await ctx.db.get("users", e.actorId);
        actorNames.set(e.actorId, u?.name ?? u?.email ?? "");
      }
    }
    return {
      ...(await orderCore(ctx, order)),
      // The Paystack split: what the farm was sent, Farmkeke's commission, and any debt taken back
      farmShareKobo: order.farmShareKobo ?? null,
      commissionKobo: order.commissionKobo ?? null,
      recoveredKobo: order.recoveredKobo ?? null,
      pickupCode: order.pickupCode ?? null,
      contact: order.contact,
      street: order.address?.street ?? null,
      landmark: order.address?.landmark ?? null,
      // Phase 5 (W-23)
      riderNote: order.address?.note ?? null,
      consumer: {
        userId: order.userId,
        name: consumer?.name ?? order.contact.name,
        email: consumer?.email ?? order.contact.email ?? null,
        isGuest: consumer?.isAnonymous === true,
      },
      farmDetail: farm === null ? null : { _id: farm._id, name: farm.name, phone: farm.phone, collectionAddress: farm.collectionAddress },
      payment: checkout === null ? null : { checkoutReference: checkout.reference, reference: checkout.paymentReference ?? null, provider: checkout.paymentProvider ?? null },
      riderDetail:
        rider === null
          ? null
          : { _id: rider._id, name: rider.name, phone: rider.phone, plateNumber: rider.plateNumber ?? null, bikeModel: rider.bikeModel ?? null },
      // The shopper's bill (all of the checkout's accepted orders); older
      // pickup checkouts were paid at checkout, with no bill
      bill:
        checkout === null || (order.fulfilment !== "delivery" && checkout.billedAt === undefined && checkout.status !== "awaiting_bill")
          ? null
          : {
              status: checkout.status,
              billedAt: checkout.billedAt ?? null,
              payBy: checkout.payBy ?? null,
              totalKobo: checkout.totalKobo,
              abandonReason: checkout.abandonReason ?? null,
              canPrice: order.fulfilment === "delivery" && checkout.status === "awaiting_bill" && ["accepted", "preparing", "ready_for_rider"].includes(order.status),
            },
      unconfirmedFlaggedAt: order.unconfirmedFlaggedAt ?? null,
      refunds: refunds.map((r) => ({ _id: r._id, amountKobo: r.amountKobo, kind: r.kind, status: r.status, reason: r.reason, at: r._creationTime, farmDebtKobo: r.farmDebtKobo ?? 0 })),
      conversationId: conversation?._id ?? null,
      timeline: events.map((e) => ({
        _id: e._id,
        kind: e.kind,
        at: e._creationTime,
        actorKind: e.actorKind,
        actorName: e.actorId ? (actorNames.get(e.actorId) ?? null) : null,
        note: e.note ?? null,
      })),
      notes: events
        .filter((e) => e.kind === "staff_note")
        .map((e) => ({ _id: e._id, at: e._creationTime, note: e.note ?? "", authorName: e.actorId ? (actorNames.get(e.actorId) ?? null) : null })),
    };
  },
});

/** A-51 internal note (kept on the timeline as "staff_note"). */
export const addNote = mutation({
  args: { note: v.string(), orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "orders.view");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    const note = args.note.trim();
    if (note.length === 0) throw new ConvexError({ code: "NOTE_REQUIRED" });
    if (note.length > 4000) throw new ConvexError({ code: "NOTE_TOO_LONG" });
    await logOrderEvent(ctx, order._id, "staff_note", { kind: "staff", id: staff._id }, note);
  },
});

/**
 * A-52: staff cancel. Paid money is refunded in full, delivery fee included.
 * Held orders lose the farm's share; Paystack split orders: the farm owes it
 * back. Unless `chargeFarm` is false (Farmkeke's own fault, e.g. no rider):
 * then the farm is still paid its share.
 */
export const cancel = mutation({
  args: { orderId: v.id("orders"), reason: v.string(), chargeFarm: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "orders.manage");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (!CANCELLABLE.includes(order.status)) throw new ConvexError({ code: "WRONG_STATUS", status: order.status });
    const reason = args.reason.trim();
    const paid = (order.escrow === "released" || order.escrow === "held") && order.farmShareKobo !== undefined;
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "order.cancel",
      targetTable: "orders",
      targetId: order._id,
      reason,
      details: { number: order.number, status: order.status, refundKobo: paid ? order.totalKobo : 0, chargeFarm: args.chargeFarm !== false },
    });
    const actor = { kind: "staff" as const, id: staff._id };
    if (order.status === "awaiting_payment") {
      await transition(ctx, order, "cancelled", actor, { endedAt: Date.now(), cancelReason: reason }, reason);
      await restoreStock(ctx, order);
      await rebillAfterCancel(ctx, order.checkoutId);
      return;
    }
    const ended = await endWithFullRefund(
      ctx,
      order,
      "cancelled",
      actor,
      { cancelReason: reason },
      reason,
      AT_FARM.includes(order.status),
      args.chargeFarm !== false,
    );
    await notifyConsumer(
      ctx,
      ended,
      "order_cancelled",
      `Order ${order.number} was cancelled`,
      paid
        ? "Farmkeke cancelled this order. Farmkeke is refunding you in full to your original payment method. Banks usually take 3 to 10 working days to show it."
        : "Farmkeke cancelled this order. You weren't charged.",
    );
    await notifyFarm(ctx, ended, "order_cancelled", `Order ${order.number} was cancelled`, `Farmkeke cancelled this order: ${reason}`);
    // An unpaid checkout may now be ready to bill, or its bill covers less (or nothing)
    await checkBill(ctx, order.checkoutId);
    if (!paid) await rebillAfterCancel(ctx, order.checkoutId);
  },
});

/** A-52: more time for the farm to accept. expireOne reschedules itself to the new deadline. */
export const extendDeadline = mutation({
  args: { hours: v.number(), orderId: v.id("orders"), reason: v.string() },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "orders.manage");
    if (!Number.isInteger(args.hours) || args.hours < 1 || args.hours > 72) throw new ConvexError({ code: "INVALID_HOURS" });
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (order.status !== "paid" && order.status !== "placed") throw new ConvexError({ code: "WRONG_STATUS", status: order.status });
    const now = Date.now();
    const respondBy = Math.max(now, order.respondBy ?? now) + args.hours * HOUR;
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "order.extend_deadline",
      targetTable: "orders",
      targetId: order._id,
      reason: args.reason,
      details: { number: order.number, hours: args.hours, from: order.respondBy ?? null, to: respondBy },
    });
    await ctx.db.patch("orders", order._id, { respondBy, respondReminderAt: undefined });
    await logOrderEvent(ctx, order._id, "deadline_extended", { kind: "staff", id: staff._id }, `+${args.hours}h: ${args.reason.trim()}`);
    await notifyFarm(
      ctx,
      { ...order, respondBy },
      "deadline_extended",
      `More time for order ${order.number}`,
      `Farmkeke gave you ${args.hours} more hours to accept or decline.`,
    );
    return { respondBy };
  },
});

/** A-52: give the delivery to another rider. */
export const reassignRider = mutation({
  args: { collectAt: v.optional(v.number()), orderId: v.id("orders"), reason: v.string(), riderId: v.id("riders") },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "orders.manage");
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (!RIDER_STAGES.includes(order.status)) throw new ConvexError({ code: "WRONG_STATUS", status: order.status });
    const rider = await ctx.db.get("riders", args.riderId);
    if (rider === null || !rider.active) throw new ConvexError({ code: "RIDER_UNAVAILABLE" });
    const previous = order.riderId ? await ctx.db.get("riders", order.riderId) : null;
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "order.reassign_rider",
      targetTable: "orders",
      targetId: order._id,
      reason: args.reason,
      details: { number: order.number, from: previous?.name ?? null, to: rider.name },
    });
    await ctx.db.patch("orders", order._id, { riderId: rider._id, riderCollectAt: args.collectAt ?? order.riderCollectAt });
    await logOrderEvent(ctx, order._id, "rider_reassigned", { kind: "staff", id: staff._id }, `${rider.name}: ${args.reason.trim()}`);
    if (AT_FARM.includes(order.status)) {
      await notifyFarm(ctx, order, "rider_assigned", `New rider for order ${order.number}`, `${rider.name} (${rider.phone}) will collect it.`);
    }
  },
});

/** A-50 saved view: orders that need a person to look at them. `now` comes from the client. */
export const stuck = query({
  args: { now: v.number() },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "orders.view");
    const now = args.now;
    const out: { order: Doc<"orders">; reason: string }[] = [];
    const scan = async (status: OrderStatus, test: (o: Doc<"orders">) => string | null) => {
      const rows = await ctx.db
        .query("orders")
        .withIndex("by_status", (q) => q.eq("status", status))
        .take(300);
      for (const o of rows) {
        const reason = test(o);
        if (reason) out.push({ order: o, reason });
      }
    };
    await scan("paid", (o) => (o.respondBy !== undefined && o.respondBy < now ? "deadline_passed" : null));
    await scan("placed", (o) => (o.respondBy !== undefined && o.respondBy < now ? "deadline_passed" : null));
    // Delivery accepted two hours ago and still no price: the shopper is waiting for their bill
    const unpriced = (o: Doc<"orders">) =>
      o.fulfilment === "delivery" && o.escrow === "none" && o.deliveryPricedAt === undefined && (o.acceptedAt ?? o._creationTime) < now - 2 * HOUR;
    // The farm only accepts (22 Nov 2026): a paid order at the farm waits for
    // staff to send the rider and mark it out for delivery. Older pickup-at-farm
    // orders still "accepted"/"preparing" wait for staff to mark them ready.
    const atFarmStuck = (o: Doc<"orders">) => {
      if (unpriced(o)) return "needs_delivery_price";
      if (o.escrow === "none") return null;
      if (o.fulfilment === "pickup" && o.pickupPointId === undefined) return "not_ready";
      if (o.riderId === undefined) return "no_rider";
      if (o.riderCollectAt !== undefined && o.riderCollectAt < now - 2 * HOUR) return "not_collected_from_farm";
      return (o.paidAt ?? o._creationTime) < now - 48 * HOUR ? "not_collected_from_farm" : null;
    };
    await scan("accepted", atFarmStuck);
    await scan("preparing", atFarmStuck);
    await scan("ready_for_rider", atFarmStuck);
    await scan("out_for_delivery", (o) => {
      const end = windowEnd(o.window);
      return end !== null && end < now - 2 * HOUR ? "delivery_late" : null;
    });
    await scan("with_rider", (o) => ((o.handedOverAt ?? o._creationTime) < now - 24 * HOUR ? "not_at_pickup_point" : null));
    await scan("at_pickup_point", (o) => (o.collectBy !== undefined && o.collectBy < now ? "not_collected" : null));
    await scan("ready_for_collection", (o) => (o.collectBy !== undefined && o.collectBy < now ? "not_collected" : null));
    return await Promise.all(out.map(async ({ order, reason }) => ({ ...(await adminRow(ctx, order)), reason })));
  },
});
