export declare const get: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    commissionBps: number | null;
    effectiveCommissionBps: number;
    defaultCommissionBps: number;
    commissionEffectiveAt: number | null;
    farmerResponseHours: number;
    unconfirmedAfterHours: number;
    pickupHoldDays: number;
    disputeReplyHours: number;
    disputeDecideHours: number;
    defaults: {
        farmerResponseHours: number;
        unconfirmedAfterHours: number;
        pickupHoldDays: number;
        disputeReplyHours: number;
        disputeDecideHours: number;
    };
}>>;
/** A-84: commission in basis points (500 = 5%). null goes back to the 5% default. */
export declare const setCommission: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    commissionBps: number | null;
}, Promise<void>>;
/** A-85: escrow timers, pickup hold, and the problem-report reply and decision times. */
export declare const setRules: import("convex/server").RegisteredMutation<"public", {
    farmerResponseHours?: number | undefined;
    unconfirmedAfterHours?: number | undefined;
    pickupHoldDays?: number | undefined;
    disputeReplyHours?: number | undefined;
    disputeDecideHours?: number | undefined;
    reason: string;
}, Promise<void>>;
