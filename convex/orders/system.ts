// Order timers (A-85). Scheduled per order with runAt, with cron sweeps
// (crons.ts) as a safety net. Since the Paystack split (17 Nov 2026) the farm
// has its share from the moment the order is paid, so a delivered or
// collected order simply closes 24 hours later unless a problem is reported.
import { v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import { internalMutation, type MutationCtx } from "../_generated/server";
import { checkBill, expireBill, remindBill } from "../lib/bill";
import { notifyConsumer, notifyFarm, notifyStaff } from "../lib/notify";
import { endWithFullRefund, SYSTEM, transition, type OrderStatus } from "../lib/orders";
import { getRules, HOUR } from "../lib/settings";

const BATCH = 50;
// A guest's unconfirmed delivery order (audit SEC-06) expires after this
const UNCONFIRMED_GUEST_MS = 24 * 3_600_000;

// Waiting for the farm to accept: paid pickup orders, unpaid delivery orders
const WAITING: OrderStatus[] = ["paid", "placed"];
// Waiting for the shopper to collect: at the farm, or at a pickup point (older orders)
const COLLECTING: OrderStatus[] = ["ready_for_collection", "at_pickup_point"];

async function expire(ctx: MutationCtx, order: Doc<"orders">) {
  const ended = await endWithFullRefund(ctx, order, "expired", SYSTEM, {}, "No response within the time allowed", true);
  await notifyConsumer(
    ctx,
    ended,
    "order_expired",
    `Order ${order.number} expired`,
    order.status === "placed"
      ? `Order ${order.number} expired because the farm didn't respond in time. You haven't been charged.`
      : `Order ${order.number} expired because the farm didn't respond in time. Your money will be refunded.`,
  );
  await notifyFarm(
    ctx,
    ended,
    "order_expired",
    `Order ${order.number} expired`,
    "You didn't respond within the time allowed, so the order expired.",
  );
  // A delivery checkout's bill may now be complete (or have nothing left)
  await checkBill(ctx, order.checkoutId);
}

/** Runs at the order's accept deadline: no answer means expired and refunded in full. */
export const expireOne = internalMutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null || !WAITING.includes(order.status)) return;
    const now = Date.now();
    // Staff may have extended the deadline (A-52); wait for the new one.
    if (order.respondBy !== undefined && order.respondBy > now + 1000) {
      const expiryJobId = await ctx.scheduler.runAt(order.respondBy, internal.orders.system.expireOne, {
        orderId: order._id,
      });
      await ctx.db.patch("orders", order._id, { expiryJobId });
      return;
    }
    await expire(ctx, order);
  },
});

/** Cron safety net: expires any paid order past its deadline. */
export const expireUnanswered = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const due = [];
    for (const status of WAITING) {
      due.push(
        ...(await ctx.db
          .query("orders")
          .withIndex("by_status_and_respondBy", (q) => q.eq("status", status).lte("respondBy", now))
          .take(BATCH)),
      );
    }
    for (const order of due.slice(0, BATCH)) await expire(ctx, order);
    // Audit SEC-06: a guest's delivery order never confirmed with a code
    // expires after a day; the farm never saw it, so only the shopper is told
    const unconfirmed = await ctx.db
      .query("orders")
      .withIndex("by_status", (q) => q.eq("status", "awaiting_verification").lt("_creationTime", now - UNCONFIRMED_GUEST_MS))
      .take(BATCH);
    for (const order of unconfirmed) {
      const ended = await endWithFullRefund(ctx, order, "expired", SYSTEM, {}, "The shopper didn't confirm their contact within a day", true);
      await notifyConsumer(
        ctx,
        ended,
        "order_expired",
        `Order ${order.number} expired`,
        "You didn't confirm your phone or email within a day, so the order wasn't sent to the farm. You haven't been charged.",
      );
      await checkBill(ctx, order.checkoutId);
    }
    if (due.length >= BATCH || unconfirmed.length >= BATCH) await ctx.scheduler.runAfter(0, internal.orders.system.expireUnanswered, {});
    return { expired: Math.min(due.length, BATCH) + unconfirmed.length };
  },
});

/** Cron: "deadline near" push + SMS to farms with a few hours left (section 5). */
export const remindFarmers = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const soon = [];
    for (const status of WAITING) {
      soon.push(
        ...(await ctx.db
          .query("orders")
          .withIndex("by_status_and_respondBy", (q) =>
            q.eq("status", status).gt("respondBy", now).lte("respondBy", now + 4 * HOUR),
          )
          .take(200)),
      );
    }
    let sent = 0;
    for (const order of soon) {
      if (order.respondReminderAt !== undefined) continue;
      const hoursLeft = Math.max(1, Math.round(((order.respondBy ?? now) - now) / HOUR));
      await notifyFarm(
        ctx,
        order,
        "order_deadline",
        `Order ${order.number} is waiting`,
        order.status === "placed"
          ? `About ${hoursLeft} hour${hoursLeft === 1 ? "" : "s"} left to accept or decline, or it expires.`
          : `About ${hoursLeft} hour${hoursLeft === 1 ? "" : "s"} left to accept or decline, or it expires and is refunded.`,
      );
      await ctx.db.patch("orders", order._id, { respondReminderAt: now });
      sent++;
    }
    return { sent };
  },
});

/**
 * Cron: a day after delivery or collection, with no problem reported, an
 * order closes (completed) and the shopper is asked for a review. Pickup
 * orders left past their 3 days are flagged for staff too.
 */
export const flagUnconfirmed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const rules = await getRules(ctx);
    const cutoff = now - rules.unconfirmedAfterHours * HOUR;
    let flagged = 0;
    for (const status of ["delivered", "collected"] as const) {
      const late = await ctx.db
        .query("orders")
        .withIndex("by_status_and_deliveredAt", (q) => q.eq("status", status).lte("deliveredAt", cutoff))
        .take(200);
      for (const order of late) {
        // No problem reported within the day: the order closes and the
        // shopper is asked for a review. Held money stays held: closing
        // never releases it (owner, 12 Dec 2026). Staff release it from
        // Admin, Money, Payouts once someone confirms the delivery.
        await transition(ctx, order, "completed", SYSTEM, { endedAt: now }, "Closed a day after delivery, with no problem reported");
        await ctx.scheduler.runAfter(0, internal.reviews.remind, { orderId: order._id });
        flagged++;
      }
    }
    // Nobody confirmed (owner, 22 Nov 2026): a paid delivery 2 days after
    // payment, or a farm pickup 2 days after its collect-by time, closes on
    // its own. Any money held for the farm stays held until staff confirm.
    // Audit X-01 (9 Dec 2026): only a delivery that was sent out closes this
    // way. One still waiting at the farm 2 days after payment was never
    // dispatched, so staff are alerted (once) instead of it being marked
    // delivered.
    const closeBefore = now - UNCONFIRMED_CLOSE_HOURS * HOUR;
    for (const status of UNDELIVERED) {
      const waiting = await ctx.db
        .query("orders")
        .withIndex("by_status_and_deliveredAt", (q) => q.eq("status", status))
        .take(500);
      for (const order of waiting) {
        if (order.fulfilment !== "delivery" || order.paidAt === undefined || order.paidAt > closeBefore) continue;
        if (status === "out_for_delivery") {
          await closeUnconfirmed(ctx, order, "delivered", now);
          flagged++;
        } else if (order.unconfirmedFlaggedAt === undefined) {
          await flagNeverSent(ctx, order, now);
          flagged++;
        }
      }
    }
    for (const status of COLLECTING) {
      const waiting = await ctx.db
        .query("orders")
        .withIndex("by_status_and_collectBy", (q) => q.eq("status", status).gt("collectBy", 0).lte("collectBy", closeBefore))
        .take(200);
      for (const order of waiting) {
        await closeUnconfirmed(ctx, order, "collected", now);
        flagged++;
      }
    }

    const overdue = [];
    for (const status of COLLECTING) {
      overdue.push(
        ...(await ctx.db
          .query("orders")
          .withIndex("by_status_and_collectBy", (q) => q.eq("status", status).gt("collectBy", 0).lte("collectBy", now))
          .take(200)),
      );
    }
    for (const order of overdue) {
      if (order.pickupOverdueAt === undefined) {
        await markPickupOverdue(ctx, order, now);
        flagged++;
      }
    }
    return { flagged };
  },
});

/** How long after payment (delivery) or the collect-by time (pickup) an order nobody confirmed closes. */
export const UNCONFIRMED_CLOSE_HOURS = 48;
// Paid delivery orders still waiting for someone to say they arrived
const UNDELIVERED: OrderStatus[] = ["accepted", "preparing", "ready_for_rider", "out_for_delivery"];

/** A paid delivery never sent out 2 days after payment: staff follow up (audit X-01). */
async function flagNeverSent(ctx: MutationCtx, order: Doc<"orders">, now: number) {
  await ctx.db.patch("orders", order._id, { unconfirmedFlaggedAt: now });
  await notifyStaff(
    ctx,
    {
      kind: "order_not_sent",
      title: `Order ${order.number} was never sent out`,
      body: "It was paid 2 days ago and still hasn't left the farm. Send it out, or cancel and refund it.",
      href: `/admin/orders/${order._id}`,
      orderId: order._id,
    },
    "dispatch.manage",
  );
}

async function closeUnconfirmed(ctx: MutationCtx, order: Doc<"orders">, reached: "delivered" | "collected", now: number) {
  const done = await transition(ctx, order, reached, SYSTEM, { deliveredAt: now }, "Nobody confirmed it within 2 days");
  await transition(ctx, done, "completed", SYSTEM, { endedAt: now }, "Closed: nobody confirmed it within 2 days");
  await notifyConsumer(
    ctx,
    done,
    "order_completed",
    `Order ${order.number} is closed`,
    order.heldAt !== undefined
      ? "Nobody confirmed it within 2 days, so we've closed it. If you haven't received it, or anything was wrong, report a problem on the order or contact Farmkeke support."
      : "Nobody confirmed it within 2 days, so we've closed it. If anything was wrong, contact Farmkeke support.",
  );
}

async function markPickupOverdue(ctx: MutationCtx, order: Doc<"orders">, now: number) {
  await ctx.db.patch("orders", order._id, { pickupOverdueAt: now });
  await notifyConsumer(
    ctx,
    order,
    "pickup_overdue",
    order.status === "ready_for_collection"
      ? `Order ${order.number} is still waiting at the farm`
      : `Order ${order.number} is still at the pickup point`,
    "Your collection time has passed. Contact Farmkeke support so we can sort it out.",
  );
}

/** A day before a pickup order's collect-by time: remind the shopper (scheduled by lib/orders.pickupDeadline). */
export const pickupReminder = internalMutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null || !COLLECTING.includes(order.status) || order.collectBy === undefined) return;
    if (order.collectBy <= Date.now()) return;
    const point = order.pickupPointId ? await ctx.db.get("pickupPoints", order.pickupPointId) : null;
    const farm = point === null ? await ctx.db.get("farms", order.farmId) : null;
    await notifyConsumer(
      ctx,
      order,
      "pickup_reminder",
      `Collect order ${order.number} by tomorrow`,
      `It's waiting at ${point?.name ?? farm?.name ?? "the farm"}. Your code is ${order.pickupCode ?? "in the app"}.`,
    );
  },
});

/** Runs when a pickup order's 3 days to collect are up (scheduled by lib/orders.pickupDeadline). */
export const pickupWindowEnded = internalMutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get("orders", args.orderId);
    if (order === null || !COLLECTING.includes(order.status) || order.pickupOverdueAt !== undefined) return;
    const now = Date.now();
    if (order.collectBy !== undefined && order.collectBy > now + 1000) return;
    await markPickupOverdue(ctx, order, now);
  },
});

/** Six hours after a delivery bill went out (scheduled by lib/bill.checkBill). */
export const billReminder = internalMutation({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args) => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (checkout !== null) await remindBill(ctx, checkout);
  },
});

/** Twelve hours after a delivery bill went out: unpaid means cancelled. */
export const billExpired = internalMutation({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args) => {
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    if (checkout !== null) await expireBill(ctx, checkout);
  },
});
