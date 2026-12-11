import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
export declare const BILL_PAY_HOURS = 12;
export declare const BILL_REMINDER_HOURS = 6;
export declare const MAX_OPEN_BILLS = 3;
export declare const MAX_DELIVERY_FEE_KOBO = 5000000;
/** An order the farm has accepted and the shopper hasn't paid for. */
export declare const awaitingPayment: (o: Doc<"orders">) => boolean;
/**
 * Sends the bill once it's complete: every farm has answered (accepted, or
 * declined / expired / cancelled) and every accepted order has a delivery
 * price. A checkout with no orders left is closed. Safe to call after any
 * change to the checkout's orders.
 */
export declare function checkBill(ctx: MutationCtx, checkoutId: Id<"checkouts">): Promise<void>;
/**
 * A bill already sent, and one of its orders was cancelled before it was
 * paid: the bill covers only the orders still to pay for, so the shopper is
 * never asked to pay for a cancelled order. With nothing left, the checkout
 * closes (open payment pages are abandoned). The pay link stays the same.
 */
export declare function rebillAfterCancel(ctx: MutationCtx, checkoutId: Id<"checkouts">): Promise<void>;
/** Six hours in: one reminder if the bill is still unpaid. */
export declare function remindBill(ctx: MutationCtx, checkout: Doc<"checkouts">): Promise<void>;
/**
 * Twelve hours up: the bill lapses. Its orders are cancelled, their stock
 * goes back, and the farms and the shopper are told. Nothing was paid, so
 * nothing is refunded.
 */
export declare function expireBill(ctx: MutationCtx, checkout: Doc<"checkouts">): Promise<void>;
/**
 * Who may pay a checkout: its owner, or anyone holding the bill's pay link
 * (a guest paying from another phone). Throws when neither.
 */
export declare function canPay(checkout: Doc<"checkouts"> | null, userId: Id<"users">, payToken?: string): asserts checkout is Doc<"checkouts">;
/** A checkout can be paid now: awaiting payment and, for a bill, not past its time. */
export declare function assertPayable(checkout: Doc<"checkouts">): void;
