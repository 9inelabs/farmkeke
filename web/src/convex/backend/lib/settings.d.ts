import type { QueryCtx } from "../_generated/server";
/** Owner's decision (17 Oct 2026): 5% of the product total. */
export declare const DEFAULT_COMMISSION_BPS = 500;
export declare const DEFAULT_RULES: {
    farmerResponseHours: number;
    unconfirmedAfterHours: number;
    pickupHoldDays: number;
    disputeReplyHours: number;
    disputeDecideHours: number;
};
export type Rules = typeof DEFAULT_RULES & {
    commissionBps: number;
    commissionSet: boolean;
};
export declare function getRules(ctx: QueryCtx): Promise<Rules>;
/** Farmkeke's commission on a product total, rounded to the nearest kobo. */
export declare const commissionOn: (itemsTotalKobo: number, bps: number) => number;
export declare const HOUR = 3600000;
export declare const DAY: number;
