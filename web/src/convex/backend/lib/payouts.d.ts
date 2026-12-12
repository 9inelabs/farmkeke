import type { Doc } from "../_generated/dataModel";
/** The order's money is held by Farmkeke and not yet in a payout. */
export declare const stillHeld: (o: Doc<"orders">) => boolean;
/** Where a held order's money stands, for staff and the farm. */
export type PayoutState = "awaiting_delivery" | "awaiting_confirmation" | "problem" | "on_hold" | "ready" | "nothing_due" | "in_payout";
export declare function payoutState(o: Doc<"orders">): PayoutState | null;
/**
 * Paystack's fee for a transfer of `amountKobo` to a Nigerian bank (NGN, as
 * published by Paystack, Dec 2026): ₦10 up to ₦5,000, ₦25 up to ₦50,000,
 * ₦50 above. Check against Paystack's pricing page if they change it.
 */
export declare function paystackTransferFee(amountKobo: number): 5000 | 1000 | 2500;
/**
 * What a farm receives from `beforeFeeKobo` (its shares, less any debt): the
 * fee is charged on the amount sent, so it's the smallest fee whose band the
 * amount after it falls in. ₦5,010 sends ₦5,000 with a ₦10 fee.
 */
export declare function afterTransferFee(beforeFeeKobo: number): {
    feeKobo: number;
    amountKobo: number;
};
/** A farm's payout from its ready orders' shares and what it owes (negative: a credit). */
export declare function payoutAmounts(grossKobo: number, owedKobo: number): {
    grossKobo: number;
    debtKobo: number;
    feeKobo: number;
    amountKobo: number;
};
/** The shopper can confirm a held order arrived in good condition (nobody has yet, no open problem). */
export declare const canConfirmReceipt: (o: Doc<"orders">) => boolean;
/**
 * A held order can be reported until its money is released to the farm:
 * once it reached the shopper (or the rider is bringing it), even after the
 * order closed.
 */
export declare const canReportHeld: (o: Doc<"orders">) => boolean;
