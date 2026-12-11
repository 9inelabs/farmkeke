/** Runs at the order's accept deadline: no answer means expired and refunded in full. */
export declare const expireOne: import("convex/server").RegisteredMutation<"internal", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** Cron safety net: expires any paid order past its deadline. */
export declare const expireUnanswered: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    expired: number;
}>>;
/** Cron: "deadline near" push + SMS to farms with a few hours left (section 5). */
export declare const remindFarmers: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    sent: number;
}>>;
/**
 * Cron: a day after delivery or collection, with no problem reported, an
 * order closes (completed) and the shopper is asked for a review. Pickup
 * orders left past their 3 days are flagged for staff too.
 */
export declare const flagUnconfirmed: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    flagged: number;
}>>;
/** How long after payment (delivery) or the collect-by time (pickup) an order nobody confirmed closes. */
export declare const UNCONFIRMED_CLOSE_HOURS = 48;
/** A day before a pickup order's collect-by time: remind the shopper (scheduled by lib/orders.pickupDeadline). */
export declare const pickupReminder: import("convex/server").RegisteredMutation<"internal", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** Runs when a pickup order's 3 days to collect are up (scheduled by lib/orders.pickupDeadline). */
export declare const pickupWindowEnded: import("convex/server").RegisteredMutation<"internal", {
    orderId: import("convex/values").GenericId<"orders">;
}, Promise<void>>;
/** Six hours after a delivery bill went out (scheduled by lib/bill.checkBill). */
export declare const billReminder: import("convex/server").RegisteredMutation<"internal", {
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<void>>;
/** Twelve hours after a delivery bill went out: unpaid means cancelled. */
export declare const billExpired: import("convex/server").RegisteredMutation<"internal", {
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<void>>;
