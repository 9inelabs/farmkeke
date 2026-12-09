// Hands a new order to its farm: the 24 hours to answer start, the expiry is
// scheduled, and the farm and shopper are told. Used when an order is placed,
// and when a guest confirms their contact (audit SEC-06): until then a
// guest's delivery order waits as "awaiting_verification" and the farm never
// sees it.
import { internal } from "../_generated/api";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { notifyConsumer, notifyFarm } from "./notify";
import { getRules, HOUR } from "./settings";

export async function sendToFarm(ctx: MutationCtx, order: Doc<"orders">, farmName: string) {
  const rules = await getRules(ctx);
  const respondBy = Date.now() + rules.farmerResponseHours * HOUR;
  const expiryJobId = await ctx.scheduler.runAt(respondBy, internal.orders.system.expireOne, { orderId: order._id });
  await ctx.db.patch("orders", order._id, { respondBy, expiryJobId });
  const delivery = order.fulfilment === "delivery";
  const sent = { ...order, respondBy, expiryJobId };
  await notifyFarm(
    ctx,
    sent,
    "order_new",
    delivery ? "New delivery order" : "New pickup order",
    `Order ${order.number} is waiting. Accept or decline within ${rules.farmerResponseHours} hours. ` +
      (delivery
        ? "The shopper pays once Farmkeke has priced the delivery; the rider only collects after that."
        : "The shopper pays once you accept; hand it over only when the app shows it's paid."),
  );
  await notifyConsumer(
    ctx,
    sent,
    "order_received",
    `Order ${order.number} received`,
    delivery
      ? `We've sent it to ${farmName}. Once they accept, we'll arrange a rider and send your bill, delivery included.`
      : `We've sent it to ${farmName}. Once they accept, we'll send your bill to pay.`,
  );
}
