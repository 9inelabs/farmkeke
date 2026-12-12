// The order state machine, timeline, money ledger, payment (Paystack split) and refunds.
// Every status change goes through `transition`, which writes an orderEvents
// row with its actor. Every money movement writes a ledgerEntries row.
import { ConvexError, type Infer } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { actorKind, orderStatus } from "../schema";
import { nextCounter } from "./counters";
import { claimSlot, naira, notify, notifyConsumer, notifyFarm } from "./notify";
import { ledgerTotalsChanged } from "./ledgerTotals";
import { orderStatusChanged } from "./orderCounts";
import { noteStockChange } from "./restock";
import { commissionOn, DAY, getRules, HOUR } from "./settings";
import { ordersPaidBy, planSplit, type SplitPart } from "./split";

export type OrderStatus = Infer<typeof orderStatus>;
export type Actor = { kind: Infer<typeof actorKind>; id?: Id<"users"> };
export const SYSTEM: Actor = { kind: "system" };

/** Allowed moves. Anything else is a WRONG_STATUS error. */
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  // A guest's delivery order until the guest confirms with a code (SEC-06)
  awaiting_verification: ["placed", "expired", "cancelled"],
  awaiting_payment: ["paid", "cancelled"],
  // Delivery: unpaid until the bill (lib/bill.ts); the farm answers first
  placed: ["accepted", "declined", "expired", "cancelled"],
  paid: ["accepted", "declined", "expired", "cancelled"],
  // Since 22 Nov 2026 the farm only accepts (or declines). Delivery: staff mark
  // it out for delivery (or the shopper says it arrived). Pickup at the farm:
  // ready to collect at once. "preparing" and "ready_for_rider" are kept for
  // older orders, which staff move on from Dispatch.
  accepted: ["ready_for_collection", "out_for_delivery", "with_rider", "delivered", "preparing", "cancelled"],
  preparing: ["ready_for_rider", "ready_for_collection", "out_for_delivery", "with_rider", "delivered", "cancelled"],
  ready_for_rider: ["out_for_delivery", "with_rider", "delivered", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  // Pickup through a Farmkeke pickup point (orders from before pickup moved to the farm)
  with_rider: ["at_pickup_point", "cancelled"],
  at_pickup_point: ["collected", "cancelled"],
  // Pickup at the farm: the shopper collects with their code
  ready_for_collection: ["collected", "cancelled"],
  delivered: ["completed", "disputed"],
  collected: ["completed", "disputed"],
  // Resolved by staff (Phase 3b): released or split → completed, refunded → cancelled
  disputed: ["completed", "cancelled"],
  completed: [],
  declined: [],
  expired: [],
  cancelled: [],
};

export const ENDED: OrderStatus[] = ["completed", "declined", "expired", "cancelled"];

export const canMove = (from: OrderStatus, to: OrderStatus) => NEXT[from].includes(to);

export async function logOrderEvent(
  ctx: MutationCtx,
  orderId: Id<"orders">,
  kind: string,
  actor: Actor,
  note?: string,
) {
  await ctx.db.insert("orderEvents", { orderId, kind, actorKind: actor.kind, actorId: actor.id, note });
}

/** Moves an order to `to`, recording the event. Returns the updated order. */
export async function transition(
  ctx: MutationCtx,
  order: Doc<"orders">,
  to: OrderStatus,
  actor: Actor,
  patch: Partial<Omit<Doc<"orders">, "_id" | "_creationTime" | "status">> = {},
  note?: string,
): Promise<Doc<"orders">> {
  if (!canMove(order.status, to)) {
    throw new ConvexError({ code: "WRONG_STATUS", status: order.status });
  }
  await ctx.db.patch("orders", order._id, { ...patch, status: to });
  await orderStatusChanged(ctx, order.status, to);
  await logOrderEvent(ctx, order._id, to, actor, note);
  return { ...order, ...patch, status: to };
}

/**
 * The order has reached the shopper, or the rider is bringing it: they can
 * report a problem (and, while it's on its way, say it arrived without
 * waiting for staff to mark it delivered).
 */
export const reachedShopper = (o: Doc<"orders">) =>
  o.status === "delivered" || o.status === "collected" || o.status === "out_for_delivery";

/** When the order closes and problems can no longer be reported: a day after delivery or collection. */
export const reportBy = (o: Doc<"orders">, rules: { unconfirmedAfterHours: number }) =>
  o.deliveredAt === undefined ? null : o.deliveredAt + rules.unconfirmedAfterHours * HOUR;

/**
 * A paid delivery the shopper can say has arrived: on its way, or still
 * waiting for staff to mark it out for delivery (the rider can beat them).
 */
export const ARRIVABLE: OrderStatus[] = ["out_for_delivery", "accepted", "preparing", "ready_for_rider"];
export const canSayArrived = (o: Doc<"orders">) =>
  o.fulfilment === "delivery" && o.escrow !== "none" && ARRIVABLE.includes(o.status);

/** Waiting to be collected (at the farm, or at a pickup point for older orders), and paid. */
export const COLLECTABLE: OrderStatus[] = ["ready_for_collection", "at_pickup_point"];
export const canSayCollected = (o: Doc<"orders">) => o.escrow !== "none" && COLLECTABLE.includes(o.status);

/**
 * Delivered, on the shopper's word ("It's arrived"). Staff do the same from
 * Dispatch. Whoever confirms first starts the day in which a problem can be
 * reported (buyer protection); the order closes by itself after that.
 */
export async function deliveredByShopper(ctx: MutationCtx, order: Doc<"orders">, actor: Actor, note: string) {
  if (!canSayArrived(order)) return order;
  return await transition(ctx, order, "delivered", actor, { deliveredAt: Date.now() }, note);
}

/**
 * Pickup at the farm, once the farm accepts: ready to collect straight away
 * (the farm has no "ready" step since 22 Nov 2026). The shopper's days to
 * collect and the "ready to collect" notice start once it's paid.
 */
export async function readyAtFarm(ctx: MutationCtx, order: Doc<"orders">, actor: Actor, note?: string) {
  const ready = await transition(ctx, order, "ready_for_collection", actor, { readyAt: order.readyAt ?? Date.now() }, note);
  return await startPickupClock(ctx, ready);
}

/**
 * A paid order ready to collect at the farm: starts the shopper's days to
 * collect and tells them, with their code (push, in-app and email; no text
 * since 22 Nov 2026). Does nothing unpaid, or once the clock is running.
 */
export async function startPickupClock(ctx: MutationCtx, order: Doc<"orders">) {
  if (order.status !== "ready_for_collection" || order.collectBy !== undefined || order.escrow === "none") return order;
  const now = Date.now();
  const collectBy = await pickupDeadline(ctx, order, now);
  const patch = { arrivedAt: order.arrivedAt ?? now, collectBy };
  await ctx.db.patch("orders", order._id, patch);
  const ready = { ...order, ...patch };
  const farm = await ctx.db.get("farms", order.farmId);
  await notifyConsumer(
    ctx,
    ready,
    "ready_for_pickup",
    `Order ${order.number} is ready to collect`,
    `Collect it from ${farm?.name ?? "the farm"}${farm?.collectionAddress ? `, ${farm.collectionAddress}` : ""}. Show your code ${order.pickupCode ?? ""} at the farm.`,
  );
  return ready;
}

export async function ledger(
  ctx: MutationCtx,
  order: Doc<"orders">,
  entry: Pick<Doc<"ledgerEntries">, "kind" | "amountKobo" | "status"> &
    Partial<Pick<Doc<"ledgerEntries">, "note" | "refundId" | "payoutId" | "simulated" | "actorId">>,
) {
  const id = await ctx.db.insert("ledgerEntries", {
    orderId: order._id,
    checkoutId: order.checkoutId,
    farmId: order.farmId,
    ...entry,
  });
  // The farm's lifetime totals move with every entry (audit PERF-01)
  const saved = await ctx.db.get("ledgerEntries", id);
  if (saved !== null) await ledgerTotalsChanged(ctx, order.farmId, null, saved);
  return id;
}

export const orderNumber = async (ctx: MutationCtx) => `FK-${await nextCounter(ctx, "order", 10001)}`;
export const checkoutReference = async (ctx: MutationCtx) => `CK-${await nextCounter(ctx, "checkout", 10001)}`;

/** Four digits the shopper shows at the farm; the farmer enters them to hand over the order. */
export const newPickupCode = () => String(Math.floor(1000 + Math.random() * 9000));

// ---------------------------------------------------------------------------
// Stock

/** Takes stock for every line; throws OUT_OF_STOCK if any unit is short. */
export async function takeStock(ctx: MutationCtx, items: Doc<"orders">["items"]) {
  for (const item of items) {
    const listing = await ctx.db.get("listings", item.listingId);
    const unit = listing?.units.find((u) => u.unitId === item.unitId);
    if (listing === null || unit === undefined || unit.stock < item.quantity) {
      throw new ConvexError({ code: "OUT_OF_STOCK", listingId: item.listingId });
    }
    const units = listing.units.map((u) => (u.unitId === item.unitId ? { ...u, stock: u.stock - item.quantity } : u));
    await ctx.db.patch("listings", listing._id, { units });
    await noteStockChange(ctx, listing, listing, { ...listing, units });
  }
}

/** Puts an order's stock back (unpaid, expired, declined other than out of stock). */
export async function restoreStock(ctx: MutationCtx, order: Doc<"orders">) {
  for (const item of order.items) {
    const listing = await ctx.db.get("listings", item.listingId);
    if (listing === null || listing.deletedAt !== undefined) continue;
    if (!listing.units.some((u) => u.unitId === item.unitId)) continue;
    const units = listing.units.map((u) => (u.unitId === item.unitId ? { ...u, stock: u.stock + item.quantity } : u));
    await ctx.db.patch("listings", listing._id, { units });
    // W-47: an unpaid or cancelled order can bring a sold-out item back
    await noteStockChange(ctx, listing, listing, { ...listing, units });
  }
}

// A unit is "running low" at this many or fewer (or below its minimum order).
export const LOW_STOCK_AT = 3;

/**
 * F-28 "Running low": after a paid order, tells the farm about each ordered
 * unit now low or sold out. At most once a day per listing unit.
 */
async function alertLowStock(ctx: MutationCtx, order: Doc<"orders">) {
  const farm = await ctx.db.get("farms", order.farmId);
  if (farm === null) return;
  for (const item of order.items) {
    const listing = await ctx.db.get("listings", item.listingId);
    if (listing === null || listing.deletedAt !== undefined) continue;
    const unit = listing.units.find((u) => u.unitId === item.unitId);
    if (unit === undefined || unit.stock > Math.max(LOW_STOCK_AT, unit.minOrder - 1)) continue;
    if (!(await claimSlot(ctx, `low_stock:${listing._id}:${unit.unitId}`, DAY))) continue;
    await notify(ctx, {
      userId: farm.userId,
      side: "farm",
      kind: "low_stock",
      title: unit.stock <= 0 ? `${listing.name} is sold out` : `${listing.name} is running low`,
      body: unit.stock <= 0 ? "Add stock so shoppers can order it again." : `${unit.stock} left. Add stock so shoppers can keep ordering.`,
      href: `/listing/${listing._id}`,
    });
  }
}

// ---------------------------------------------------------------------------
// Payment success

/**
 * Marks a checkout paid. Paystack has already split the money (lib/split.ts):
 * each farm's share is on its way to the farm, Farmkeke has its commission
 * and the delivery fee, so a paid order is "released" at once and nothing is
 * held. `split` is each farm's part as the payment was made (worked out now
 * when not given). Billed orders were accepted before the bill, so their
 * farms just hear it's paid; older pickup checkouts paid at checkout still
 * wait for their farm (24h, scheduled expiry). Returns false if already handled.
 */
export async function markCheckoutPaid(
  ctx: MutationCtx,
  checkoutId: Id<"checkouts">,
  payment: { provider: "paystack" | "simulated"; reference: string; paidAt: number },
  split?: SplitPart[],
): Promise<boolean> {
  const checkout = await ctx.db.get("checkouts", checkoutId);
  if (checkout === null || checkout.status !== "awaiting_payment") return false;
  const parts = split ?? (await planSplit(ctx, checkoutId));
  const orders = await ordersPaidBy(ctx, checkoutId);
  const now = Date.now();
  await ctx.db.patch("checkouts", checkoutId, {
    status: "paid",
    paidAt: payment.paidAt,
    paymentProvider: payment.provider,
    paymentReference: payment.reference,
  });
  const rules = await getRules(ctx);
  const simulated = payment.provider === "simulated" ? true : undefined;
  for (const order of orders) {
    const part = parts.find((p) => p.orderId === order._id);
    const commissionKobo = part?.commissionKobo ?? commissionOn(order.itemsTotalKobo, rules.commissionBps);
    const shareKobo = part?.shareKobo ?? order.itemsTotalKobo - commissionKobo;
    const recoveredKobo = part?.recoveredKobo ?? 0;
    const heldKobo = part?.heldKobo ?? 0;
    const money = {
      escrow: "released" as const,
      paidAt: payment.paidAt,
      releasedAt: payment.paidAt,
      farmShareKobo: shareKobo,
      commissionKobo,
      recoveredKobo,
    };

    let paid: Doc<"orders">;
    const billed = order.status !== "awaiting_payment";
    if (billed) {
      await ctx.db.patch("orders", order._id, money);
      paid = { ...order, ...money };
      await logOrderEvent(ctx, order._id, "paid", SYSTEM);
    } else {
      // An older pickup checkout, paid before its farm answered
      const respondBy = now + rules.farmerResponseHours * HOUR;
      const expiryJobId = await ctx.scheduler.runAt(respondBy, internal.orders.system.expireOne, { orderId: order._id });
      paid = await transition(ctx, order, "paid", SYSTEM, { ...money, respondBy, expiryJobId });
    }

    // The ledger: what went where when Paystack split the payment
    await ledger(ctx, paid, { kind: "farm_share", amountKobo: shareKobo, status: "done", note: "Sent by Paystack", simulated });
    if (commissionKobo > 0) {
      await ledger(ctx, paid, { kind: "commission", amountKobo: commissionKobo, status: "done", note: `${rules.commissionBps / 100}%`, simulated });
    }
    if (order.deliveryFeeKobo > 0) {
      await ledger(ctx, paid, { kind: "delivery_fee", amountKobo: order.deliveryFeeKobo, status: "done", simulated });
    }
    if (recoveredKobo !== 0) {
      await ledger(ctx, paid, {
        kind: "debt_recovered",
        amountKobo: recoveredKobo,
        status: "done",
        note:
          heldKobo > 0
            ? `${naira(heldKobo)} share held for the farm's next order (under Paystack's ₦100 minimum)`
            : recoveredKobo > 0
              ? "Taken from this order's share for an earlier refund"
              : "Credit added to this order's share",
        simulated,
      });
      const farm = await ctx.db.get("farms", order.farmId);
      if (farm !== null) await ctx.db.patch("farms", farm._id, { owedKobo: (farm.owedKobo ?? 0) - recoveredKobo });
    }

    const shareLine =
      heldKobo > 0
        ? `Your share, ${naira(heldKobo)}, is under ₦100, the smallest amount Paystack can send, so it's added to your share of your next order.`
        : `Your share, ${naira(shareKobo)}${recoveredKobo > 0 ? ` (after ${naira(recoveredKobo)} for an earlier refund)` : ""}, comes from Paystack with its next settlement, less its fee.`;
    if (billed) {
      await notifyFarm(
        ctx,
        paid,
        "order_paid",
        `Order ${order.number} is paid`,
        `${order.fulfilment === "delivery" || order.pickupPointId !== undefined ? "A Farmkeke rider will collect it. Have it ready." : "The shopper can collect it now. You can scan their pickup code when they come."} ${shareLine}`,
      );
      await notifyConsumer(ctx, paid, "order_placed", `Order ${order.number} is paid`, "Thank you, we've received your payment.");
      // Pickup at the farm: ready since the farm accepted; the days to collect start now
      await startPickupClock(ctx, paid);
    } else {
      await notifyFarm(
        ctx,
        paid,
        "order_new",
        "New order",
        `Order ${order.number} is paid and waiting. Accept or decline within ${rules.farmerResponseHours} hours.`,
      );
      await alertLowStock(ctx, paid);
      await notifyConsumer(ctx, paid, "order_placed", `Order ${order.number} placed`, "Thank you, we've received your payment.");
    }
  }

  // An order cancelled after the payment page opened, but paid for anyway:
  // Paystack's split already sent that farm its share. Record it, refund the
  // shopper for the whole order (from Farmkeke), and the farm owes its share
  // back from its next orders.
  for (const part of parts) {
    if (orders.some((o) => o._id === part.orderId)) continue;
    const order = await ctx.db.get("orders", part.orderId);
    if (order === null || order.escrow !== "none" || !ENDED.includes(order.status)) continue;
    const money = {
      escrow: "released" as const,
      paidAt: payment.paidAt,
      releasedAt: payment.paidAt,
      farmShareKobo: part.shareKobo,
      commissionKobo: part.commissionKobo,
      recoveredKobo: part.recoveredKobo,
    };
    await ctx.db.patch("orders", order._id, money);
    const paid = { ...order, ...money };
    await logOrderEvent(ctx, order._id, "paid", SYSTEM, "Paid after it was cancelled: refunded in full");
    await ledger(ctx, paid, { kind: "farm_share", amountKobo: part.shareKobo, status: "done", note: "Sent by Paystack", simulated });
    if (part.commissionKobo > 0) await ledger(ctx, paid, { kind: "commission", amountKobo: part.commissionKobo, status: "done", simulated });
    if (order.deliveryFeeKobo > 0) await ledger(ctx, paid, { kind: "delivery_fee", amountKobo: order.deliveryFeeKobo, status: "done", simulated });
    if (part.recoveredKobo !== 0) {
      await ledger(ctx, paid, { kind: "debt_recovered", amountKobo: part.recoveredKobo, status: "done", simulated });
      const farm = await ctx.db.get("farms", order.farmId);
      if (farm !== null) await ctx.db.patch("farms", farm._id, { owedKobo: (farm.owedKobo ?? 0) - part.recoveredKobo });
    }
    await ctx.db.patch("orders", order._id, { escrow: "refunded" });
    await refundOrder(ctx, { ...paid, escrow: "refunded" }, {
      kind: "full",
      reason: "The order was cancelled before the payment went through",
      actor: SYSTEM,
      chargeFarm: true,
    });
    await notifyConsumer(
      ctx,
      paid,
      "order_cancelled",
      `Refund for order ${order.number}`,
      `Order ${order.number} was cancelled before your payment went through, so Farmkeke is refunding ${naira(order.totalKobo)} in full. Banks usually take 3 to 10 working days to show it.`,
    );
  }
  return true;
}

// ---------------------------------------------------------------------------
// Refunds

/**
 * Queues a refund to the original payment method and sends it. Full refunds
 * include the delivery fee; part refunds never do (PRD). Paystack split
 * orders (farmShareKobo set): Farmkeke pays the refund from its own balance,
 * and the farm owes back its portion (the refunded products minus Farmkeke's
 * commission on them), taken from its share of its next orders, unless staff
 * chose not to charge the farm (`chargeFarm: false`, e.g. the rider's fault).
 */
export async function refundOrder(
  ctx: MutationCtx,
  order: Doc<"orders">,
  opts: {
    kind: "full" | "part";
    reason: string;
    actor: Actor;
    // Part refunds only: product amount to refund
    amountKobo?: number;
    disputeId?: Id<"disputes">;
    chargeFarm?: boolean;
  },
): Promise<Id<"refunds"> | null> {
  const checkout = await ctx.db.get("checkouts", order.checkoutId);
  if (checkout === null) return null;
  const amountKobo = opts.kind === "full" ? order.totalKobo : Math.min(opts.amountKobo ?? 0, order.itemsTotalKobo);
  if (!Number.isInteger(amountKobo) || amountKobo <= 0) throw new ConvexError({ code: "INVALID_AMOUNT" });
  const provider = checkout.paymentProvider === "paystack" ? "paystack" : "simulated";
  // What the farm owes back: its share of the refunded products
  const refundedItemsKobo = opts.kind === "full" ? order.itemsTotalKobo : amountKobo;
  const farmPart =
    order.itemsTotalKobo > 0 ? Math.round((refundedItemsKobo * (order.itemsTotalKobo - (order.commissionKobo ?? 0))) / order.itemsTotalKobo) : 0;
  const farmDebtKobo = order.farmShareKobo !== undefined && opts.chargeFarm !== false && farmPart > 0 ? farmPart : undefined;
  const refundId = await ctx.db.insert("refunds", {
    orderId: order._id,
    checkoutId: order.checkoutId,
    userId: order.userId,
    farmId: order.farmId,
    amountKobo,
    kind: opts.kind,
    reason: opts.reason,
    status: "queued",
    provider,
    transactionReference: checkout.paymentReference ?? checkout.reference,
    attempts: 0,
    disputeId: opts.disputeId,
    actorId: opts.actor.id,
    farmDebtKobo,
  });
  if (farmDebtKobo !== undefined) {
    const farm = await ctx.db.get("farms", order.farmId);
    if (farm !== null) await ctx.db.patch("farms", farm._id, { owedKobo: (farm.owedKobo ?? 0) + farmDebtKobo });
    await ledger(ctx, order, {
      kind: "farm_debt",
      amountKobo: farmDebtKobo,
      status: "done",
      note: opts.reason,
      refundId,
      simulated: provider === "simulated" ? true : undefined,
      actorId: opts.actor.id,
    });
    await notifyFarm(
      ctx,
      order,
      "farm_debt",
      `${naira(farmDebtKobo)} will come off your next orders`,
      `Farmkeke refunded the shopper for order ${order.number}. Your share of that, ${naira(farmDebtKobo)}, comes off your share of your next orders.`,
    );
  }
  await ledger(ctx, order, {
    kind: "refund",
    amountKobo,
    status: "pending",
    note: opts.reason,
    refundId,
    simulated: provider === "simulated" ? true : undefined,
    actorId: opts.actor.id,
  });
  await ctx.scheduler.runAfter(0, internal.payments.refunds.send, { refundId });
  return refundId;
}

/**
 * Ends an order before it was fulfilled and, if it was paid, refunds it in
 * full from Farmkeke, with the farm charged its share unless `chargeFarm` is
 * false (the farm already has it: Paystack split the payment).
 */
export async function endWithFullRefund(
  ctx: MutationCtx,
  order: Doc<"orders">,
  to: "declined" | "expired" | "cancelled",
  actor: Actor,
  patch: Partial<Omit<Doc<"orders">, "_id" | "_creationTime" | "status">>,
  reason: string,
  putStockBack: boolean,
  chargeFarm = true,
) {
  // Paid: Paystack split the payment, so Farmkeke refunds it
  const wasPaid = order.farmShareKobo !== undefined && order.escrow === "released";
  const ended = await transition(
    ctx,
    order,
    to,
    actor,
    { ...patch, endedAt: Date.now(), escrow: wasPaid ? "refunded" : order.escrow },
    reason,
  );
  if (order.expiryJobId) await cancelJob(ctx, order.expiryJobId);
  if (putStockBack) await restoreStock(ctx, order);
  if (wasPaid) await refundOrder(ctx, ended, { kind: "full", reason: to, actor, chargeFarm });
  return ended;
}

async function cancelJob(ctx: MutationCtx, jobId: Id<"_scheduled_functions">) {
  const job = await ctx.db.system.get("_scheduled_functions", jobId);
  if (job !== null && job.state.kind === "pending") await ctx.scheduler.cancel(jobId);
}

/** Starts the pickup clock when an order is ready at the farm (or, before the change, at a pickup point). */
export async function pickupDeadline(ctx: MutationCtx, order: Doc<"orders">, now: number) {
  const rules = await getRules(ctx);
  const point = order.pickupPointId ? await ctx.db.get("pickupPoints", order.pickupPointId) : null;
  const days = Math.max(rules.pickupHoldDays, point?.collectWithinDays ?? 0);
  const collectBy = now + days * DAY;
  await ctx.scheduler.runAt(collectBy, internal.orders.system.pickupWindowEnded, { orderId: order._id });
  // A reminder a day before the window ends (only when the hold is longer than a day)
  if (collectBy - DAY > now) {
    await ctx.scheduler.runAt(collectBy - DAY, internal.orders.system.pickupReminder, { orderId: order._id });
  }
  return collectBy;
}

// ---------------------------------------------------------------------------
// Views

/** An order id from a URL; null when it isn't one. */
export const orderIdFrom = (ctx: QueryCtx, id: string) => ctx.db.normalizeId("orders", id);

export const isActive = (order: Doc<"orders">) => !ENDED.includes(order.status);

export async function itemsView(ctx: QueryCtx, order: Doc<"orders">) {
  return await Promise.all(
    order.items.map(async (item, index) => ({
      index,
      listingId: item.listingId,
      unitId: item.unitId,
      name: item.name,
      quantity: item.quantity,
      priceKobo: item.priceKobo,
      unitSingular: item.unitSingular,
      unitPlural: item.unitPlural,
      unitLabel: item.quantity === 1 ? item.unitSingular : item.unitPlural,
      lineTotalKobo: item.priceKobo * item.quantity,
      imageUrl: item.photoId ? await ctx.storage.getUrl(item.photoId) : null,
    })),
  );
}

export async function pickupPointView(ctx: QueryCtx, pointId: Id<"pickupPoints"> | undefined) {
  if (pointId === undefined) return null;
  const p = await ctx.db.get("pickupPoints", pointId);
  if (p === null) return null;
  const rules = await getRules(ctx);
  return {
    _id: p._id,
    name: p.name,
    address: p.address,
    state: p.state,
    lga: p.lga,
    latitude: p.latitude,
    longitude: p.longitude,
    hours: p.hours,
    phone: p.phone,
    collectWithinDays: Math.max(rules.pickupHoldDays, p.collectWithinDays),
    photoUrl: p.photoStorageId ? await ctx.storage.getUrl(p.photoStorageId) : null,
  };
}

/** Pickup at the farm: where and when to collect (the farm's collection details). */
export async function collectFromView(ctx: QueryCtx, order: Doc<"orders">) {
  if (order.fulfilment !== "pickup" || order.pickupPointId !== undefined) return null;
  const farm = await ctx.db.get("farms", order.farmId);
  if (farm === null) return null;
  const rules = await getRules(ctx);
  return {
    farmName: farm.name,
    address: farm.collectionAddress,
    lga: farm.lga,
    state: farm.state,
    hours: farm.collectionHours,
    phone: farm.phone,
    collectWithinDays: rules.pickupHoldDays,
  };
}

export async function eventsView(ctx: QueryCtx, orderId: Id<"orders">) {
  const events = await ctx.db
    .query("orderEvents")
    .withIndex("by_orderId", (q) => q.eq("orderId", orderId))
    .take(100);
  return events.map((e) => ({ kind: e.kind, status: e.kind, at: e._creationTime, actorKind: e.actorKind, note: e.note ?? null }));
}

/** The fields every order view shares (W-51 / M-63 / F-44). */
export async function orderCore(ctx: QueryCtx, order: Doc<"orders">) {
  const farm = await ctx.db.get("farms", order.farmId);
  const rider = order.riderId ? await ctx.db.get("riders", order.riderId) : null;
  const refund = await ctx.db
    .query("refunds")
    .withIndex("by_orderId", (q) => q.eq("orderId", order._id))
    .first();
  return {
    _id: order._id,
    number: order.number,
    status: order.status,
    escrow: order.escrow,
    fulfilment: order.fulfilment,
    farm: farm === null ? null : { _id: farm._id, name: farm.name, area: farm.lga },
    farmName: farm?.name ?? "Farm",
    farmId: order.farmId,
    items: await itemsView(ctx, order),
    itemsTotalKobo: order.itemsTotalKobo,
    deliveryFeeKobo: order.deliveryFeeKobo,
    totalKobo: order.totalKobo,
    placedAt: order._creationTime,
    paidAt: order.paidAt ?? null,
    respondBy: order.respondBy ?? null,
    acceptedAt: order.acceptedAt ?? null,
    preparingAt: order.preparingAt ?? null,
    packedAt: order.packedAt ?? null,
    readyAt: order.readyAt ?? null,
    outForDeliveryAt: order.handedOverAt ?? null,
    arrivedAt: order.arrivedAt ?? null,
    collectBy: order.collectBy ?? null,
    deliveredAt: order.deliveredAt ?? null,
    confirmedAt: order.confirmedAt ?? null,
    releasedAt: order.releasedAt ?? null,
    endedAt: order.endedAt ?? null,
    declineReason: order.declineReason ?? null,
    cancelReason: order.cancelReason ?? null,
    window: order.window ?? null,
    address: order.address
      ? {
          street: order.address.street,
          landmark: order.address.landmark,
          areaName: order.address.areaName,
          lga: order.address.lga,
          state: order.address.state,
          // Phase 5 (W-23): the shopper's note for the rider
          note: order.address.note ?? null,
        }
      : null,
    pickupPoint: await pickupPointView(ctx, order.pickupPointId),
    collectFrom: await collectFromView(ctx, order),
    // Delivery: staff price the delivery after the farm accepts; the shopper pays after
    deliveryPricedAt: order.deliveryPricedAt ?? null,
    paid: order.escrow !== "none",
    rider:
      rider === null || !["accepted", "preparing", "ready_for_rider", "out_for_delivery", "with_rider"].includes(order.status)
        ? null
        : { name: rider.name, phone: rider.phone },
    riderCollectAt: order.riderCollectAt ?? null,
    disputeId: order.disputeId ?? null,
    hasRefund: refund !== null,
    reviewed: order.reviewedAt !== undefined,
    isActive: isActive(order),
    events: await eventsView(ctx, order._id),
  };
}

/** Order lists show this many item photos, then "+N". */
const ROW_PHOTOS = 4;

/** Short row for lists. */
export async function orderRow(ctx: QueryCtx, order: Doc<"orders">) {
  const farm = await ctx.db.get("farms", order.farmId);
  const first = order.items[0];
  return {
    _id: order._id,
    number: order.number,
    status: order.status,
    escrow: order.escrow,
    fulfilment: order.fulfilment,
    farmId: order.farmId,
    farmName: farm?.name ?? "Farm",
    placedAt: order._creationTime,
    paidAt: order.paidAt ?? null,
    respondBy: order.respondBy ?? null,
    deliveredAt: order.deliveredAt ?? null,
    itemCount: order.items.length,
    summary: first ? `${first.quantity} × ${first.name}${order.items.length > 1 ? ` + ${order.items.length - 1} more` : ""}` : "",
    imageUrl: first?.photoId ? await ctx.storage.getUrl(first.photoId) : null,
    /** One photo per item (null when an item has none), up to ROW_PHOTOS items */
    imageUrls: await Promise.all(order.items.slice(0, ROW_PHOTOS).map((i) => (i.photoId ? ctx.storage.getUrl(i.photoId) : null))),
    itemsTotalKobo: order.itemsTotalKobo,
    deliveryFeeKobo: order.deliveryFeeKobo,
    totalKobo: order.totalKobo,
    window: order.window ?? null,
    isActive: isActive(order),
    checkoutId: order.checkoutId,
    deliveryPricedAt: order.deliveryPricedAt ?? null,
    paid: order.escrow !== "none",
  };
}
