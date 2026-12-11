import type { Id } from "../_generated/dataModel";
/** W-24 pay page: the checkout's state and its orders. Owner only. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    checkoutId: string;
}, Promise<{
    _id: import("convex/values").GenericId<"checkouts">;
    reference: string;
    status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
    fulfilment: "delivery" | "pickup";
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    paidAt: number | null;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    canSaveCard: boolean;
    isOwner: boolean;
    billedAt: number | null;
    payBy: number | null;
    payToken: string | null;
    abandonReason: string | null;
    lastAttempt: {
        status: "failed" | "abandoned" | "started" | "opened" | "success" | "mismatch";
        method: "card" | "bank_transfer" | "ussd" | "saved_card" | null;
        reason: string | null;
        reference: string;
        channel: string | null;
        cardBrand: string | null;
        cardLast4: string | null;
        startedAt: number;
    } | null;
    orders: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        escrow: "none" | "held" | "released" | "refunded" | "split";
        fulfilment: "delivery" | "pickup";
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        placedAt: number;
        paidAt: number | null;
        respondBy: number | null;
        deliveredAt: number | null;
        itemCount: number;
        summary: string;
        imageUrl: string | null;
        imageUrls: (string | null)[];
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        isActive: boolean;
        checkoutId: import("convex/values").GenericId<"checkouts">;
        deliveryPricedAt: number | null;
        paid: boolean;
    }[];
    payments: {
        live: boolean;
        testStep: boolean;
    };
} | null>>;
/** The delivery bill behind a pay link (farmkeke.com/pay/…), for whoever has the link. */
export declare const bill: import("convex/server").RegisteredQuery<"public", {
    token: string;
}, Promise<{
    _id: import("convex/values").GenericId<"checkouts">;
    reference: string;
    status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
    fulfilment: "delivery" | "pickup";
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    paidAt: number | null;
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    canSaveCard: boolean;
    isOwner: boolean;
    billedAt: number | null;
    payBy: number | null;
    payToken: string | null;
    abandonReason: string | null;
    lastAttempt: {
        status: "failed" | "abandoned" | "started" | "opened" | "success" | "mismatch";
        method: "card" | "bank_transfer" | "ussd" | "saved_card" | null;
        reason: string | null;
        reference: string;
        channel: string | null;
        cardBrand: string | null;
        cardLast4: string | null;
        startedAt: number;
    } | null;
    orders: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        escrow: "none" | "held" | "released" | "refunded" | "split";
        fulfilment: "delivery" | "pickup";
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        placedAt: number;
        paidAt: number | null;
        respondBy: number | null;
        deliveredAt: number | null;
        itemCount: number;
        summary: string;
        imageUrl: string | null;
        imageUrls: (string | null)[];
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        isActive: boolean;
        checkoutId: import("convex/values").GenericId<"checkouts">;
        deliveryPricedAt: number | null;
        paid: boolean;
    }[];
    payments: {
        live: boolean;
        testStep: boolean;
    };
} | null>>;
/** Checks the caller owns the checkout and opens a payment attempt. */
export declare const beginAttempt: import("convex/server").RegisteredMutation<"internal", {
    payToken?: string | undefined;
    saveCard?: boolean | undefined;
    savedCardId?: import("convex/values").GenericId<"savedCards"> | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
    method: "card" | "bank_transfer" | "ussd" | "saved_card";
}, Promise<{
    reference: string;
    amountKobo: number;
    email: string;
    authorizationCode: string | undefined;
    checkoutReference: string;
    split: {
        name: string;
        type: string;
        currency: string;
        subaccounts: {
            subaccount: string;
            share: number;
        }[];
        bearer_type: string;
    } | null;
}>>;
/** Records the Paystack split made for an attempt. */
export declare const attemptSplit: import("convex/server").RegisteredMutation<"internal", {
    reference: string;
    splitCode: string;
}, Promise<void>>;
/** Records the Paystack page we opened. */
export declare const attemptOpened: import("convex/server").RegisteredMutation<"internal", {
    reference: string;
    authorizationUrl: string;
}, Promise<void>>;
/** M-43 Pay: opens a Paystack payment (or charges a saved card). */
export declare const start: import("convex/server").RegisteredAction<"public", {
    payToken?: string | undefined;
    saveCard?: boolean | undefined;
    savedCardId?: import("convex/values").GenericId<"savedCards"> | undefined;
    returnTo?: "app" | "web" | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
    method: "card" | "bank_transfer" | "ussd" | "saved_card";
}, Promise<{
    accessCode: string;
    authorizationUrl: string;
    reference: string;
}>>;
/** The caller's checkout state and its attempts still waiting for an answer. */
export declare const openAttempts: import("convex/server").RegisteredMutation<"internal", {
    payToken?: string | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<{
    status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
    references: string[];
}>>;
/**
 * M-44 and M-46: asks Paystack about open attempts. Paystack reports a page
 * nobody has finished yet as "abandoned", so that never settles here (an
 * expired checkout abandons its attempts). With `open` (the app checking
 * while the Paystack page is still showing) only a success counts, as a
 * declined card can still be retried on that page.
 */
export declare const verify: import("convex/server").RegisteredAction<"public", {
    open?: boolean | undefined;
    payToken?: string | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<{
    status: string;
    paid: boolean;
}>>;
/**
 * One Paystack answer for one attempt (webhook, return page, verify, saved card).
 * Idempotent. A payment we can't apply becomes a mismatch for staff (A-65).
 */
export declare const settleCharge: import("convex/server").RegisteredMutation<"internal", {
    email?: string | undefined;
    card?: {
        bank?: string | undefined;
        signature?: string | undefined;
        authorizationCode: string;
        brand: string;
        last4: string;
        expMonth: string;
        expYear: string;
        reusable: boolean;
    } | undefined;
    reason?: string | undefined;
    paidAt?: number | undefined;
    amountKobo?: number | undefined;
    channel?: string | undefined;
    currency?: string | undefined;
    cardBrand?: string | undefined;
    cardLast4?: string | undefined;
    status: string;
    reference: string;
}, Promise<{
    outcome: string;
    checkoutStatus: string | null;
}>>;
/** "Pay (test)": marks a checkout paid without Paystack. Only while the test step is on. */
export declare const markPaidTest: import("convex/server").RegisteredMutation<"public", {
    payToken?: string | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<{
    checkoutId: Id<"checkouts">;
    reference: string;
}>>;
