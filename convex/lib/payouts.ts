// Held payments (12 Dec 2026, replacing the Paystack split of 17 Nov). The
// shopper's whole payment goes to Farmkeke's Paystack balance. Each paid order
// holds the farm's share (its products minus Farmkeke's commission) until:
//   1. the shopper confirms it arrived in good condition (or the farm scans
//      their pickup code, or staff confirm it by phone), then
//   2. staff with "payouts.release" release the farm's ready orders in one
//      Paystack transfer to its bank account. The transfer fee comes off the
//      farm's payout; so does any refund debt it owes.
// Nothing is ever released automatically. The shopper can report a problem
// until the order's money is released.
import type { Doc } from "../_generated/dataModel";

/** The order's money is held by Farmkeke and not yet in a payout. */
export const stillHeld = (o: Doc<"orders">) => o.heldAt !== undefined && o.payoutId === undefined;

/** Where a held order's money stands, for staff and the farm. */
export type PayoutState =
  | "awaiting_delivery"
  | "awaiting_confirmation"
  | "problem"
  | "on_hold"
  | "ready"
  | "nothing_due"
  | "in_payout";

export function payoutState(o: Doc<"orders">): PayoutState | null {
  if (o.heldAt === undefined) return null;
  if (o.payoutId !== undefined) return "in_payout";
  if ((o.farmShareKobo ?? 0) <= 0) return "nothing_due";
  if (o.status === "disputed") return "problem";
  if (o.escrowHold) return "on_hold";
  if (o.confirmedAt !== undefined) return "ready";
  if (o.deliveredAt !== undefined || o.status === "delivered" || o.status === "collected" || o.status === "completed") {
    return "awaiting_confirmation";
  }
  return "awaiting_delivery";
}

/**
 * Paystack's fee for a transfer of `amountKobo` to a Nigerian bank (NGN, as
 * published by Paystack, Dec 2026): ₦10 up to ₦5,000, ₦25 up to ₦50,000,
 * ₦50 above. Check against Paystack's pricing page if they change it.
 */
export function paystackTransferFee(amountKobo: number) {
  if (amountKobo <= 500_000) return 1_000;
  if (amountKobo <= 5_000_000) return 2_500;
  return 5_000;
}

/**
 * What a farm receives from `beforeFeeKobo` (its shares, less any debt): the
 * fee is charged on the amount sent, so it's the smallest fee whose band the
 * amount after it falls in. ₦5,010 sends ₦5,000 with a ₦10 fee.
 */
export function afterTransferFee(beforeFeeKobo: number) {
  for (const fee of [1_000, 2_500, 5_000]) {
    const sent = beforeFeeKobo - fee;
    if (sent > 0 && paystackTransferFee(sent) === fee) return { feeKobo: fee, amountKobo: sent };
  }
  const fee = paystackTransferFee(beforeFeeKobo);
  return { feeKobo: fee, amountKobo: beforeFeeKobo - fee };
}

/** A farm's payout from its ready orders' shares and what it owes (negative: a credit). */
export function payoutAmounts(grossKobo: number, owedKobo: number) {
  // Debt comes off, up to the whole of the shares; a credit is added
  const debtKobo = owedKobo > 0 ? Math.min(owedKobo, grossKobo) : owedKobo;
  const beforeFee = grossKobo - debtKobo;
  if (beforeFee <= 0) return { grossKobo, debtKobo, feeKobo: 0, amountKobo: 0 };
  const sent = afterTransferFee(beforeFee);
  // Less than the fee itself: nothing can be sent yet
  if (sent.amountKobo <= 0) return { grossKobo, debtKobo, feeKobo: sent.feeKobo, amountKobo: 0 };
  return { grossKobo, debtKobo, ...sent };
}

const RECEIVED: Doc<"orders">["status"][] = ["delivered", "collected", "completed"];

/** The shopper can confirm a held order arrived in good condition (nobody has yet, no open problem). */
export const canConfirmReceipt = (o: Doc<"orders">) =>
  stillHeld(o) && o.confirmedAt === undefined && (o.farmShareKobo ?? 0) > 0 && RECEIVED.includes(o.status);

/**
 * A held order can be reported until its money is released to the farm:
 * once it reached the shopper (or the rider is bringing it), even after the
 * order closed.
 */
export const canReportHeld = (o: Doc<"orders">) =>
  stillHeld(o) &&
  o.disputeId === undefined &&
  (o.farmShareKobo ?? 0) > 0 &&
  (RECEIVED.includes(o.status) || o.status === "out_for_delivery");
