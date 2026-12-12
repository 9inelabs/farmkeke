import { type Infer } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { actorKind, orderStatus } from "../schema";
import { type SplitPart } from "./split";
export type OrderStatus = Infer<typeof orderStatus>;
export type Actor = {
    kind: Infer<typeof actorKind>;
    id?: Id<"users">;
};
export declare const SYSTEM: Actor;
export declare const ENDED: OrderStatus[];
export declare const canMove: (from: OrderStatus, to: OrderStatus) => boolean;
export declare function logOrderEvent(ctx: MutationCtx, orderId: Id<"orders">, kind: string, actor: Actor, note?: string): Promise<void>;
/** Moves an order to `to`, recording the event. Returns the updated order. */
export declare function transition(ctx: MutationCtx, order: Doc<"orders">, to: OrderStatus, actor: Actor, patch?: Partial<Omit<Doc<"orders">, "_id" | "_creationTime" | "status">>, note?: string): Promise<Doc<"orders">>;
/**
 * The order has reached the shopper, or the rider is bringing it: they can
 * report a problem (and, while it's on its way, say it arrived without
 * waiting for staff to mark it delivered).
 */
export declare const reachedShopper: (o: Doc<"orders">) => boolean;
/** When the order closes and problems can no longer be reported: a day after delivery or collection. */
export declare const reportBy: (o: Doc<"orders">, rules: {
    unconfirmedAfterHours: number;
}) => number | null;
/**
 * A paid delivery the shopper can say has arrived: on its way, or still
 * waiting for staff to mark it out for delivery (the rider can beat them).
 */
export declare const ARRIVABLE: OrderStatus[];
export declare const canSayArrived: (o: Doc<"orders">) => boolean;
/** Waiting to be collected (at the farm, or at a pickup point for older orders), and paid. */
export declare const COLLECTABLE: OrderStatus[];
export declare const canSayCollected: (o: Doc<"orders">) => boolean;
/**
 * Delivered, on the shopper's word ("It's arrived"). Staff do the same from
 * Dispatch. Whoever confirms first starts the day in which a problem can be
 * reported (buyer protection); the order closes by itself after that.
 */
export declare function deliveredByShopper(ctx: MutationCtx, order: Doc<"orders">, actor: Actor, note: string): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    _creationTime: number;
    address?: {
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        areaName: string;
        lga: string;
        state: string;
    } | undefined;
    commissionKobo?: number | undefined;
    recoveredKobo?: number | undefined;
    pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
    window?: {
        day: string;
        from: string;
        to: string;
    } | undefined;
    paidAt?: number | undefined;
    escrowHold?: boolean | undefined;
    holdReason?: string | undefined;
    pickupCode?: string | undefined;
    respondBy?: number | undefined;
    respondReminderAt?: number | undefined;
    expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
    acceptedAt?: number | undefined;
    preparingAt?: number | undefined;
    packedAt?: number | undefined;
    readyAt?: number | undefined;
    handedOverAt?: number | undefined;
    arrivedAt?: number | undefined;
    collectBy?: number | undefined;
    pickupOverdueAt?: number | undefined;
    deliveredAt?: number | undefined;
    unconfirmedFlaggedAt?: number | undefined;
    confirmedAt?: number | undefined;
    confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
    confirmedById?: import("convex/values").GenericId<"users"> | undefined;
    confirmNote?: string | undefined;
    releasedAt?: number | undefined;
    heldAt?: number | undefined;
    payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
    farmShareKobo?: number | undefined;
    endedAt?: number | undefined;
    declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
    declineNote?: string | undefined;
    cancelReason?: string | undefined;
    riderId?: import("convex/values").GenericId<"riders"> | undefined;
    riderCollectAt?: number | undefined;
    disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
    reviewedAt?: number | undefined;
    deliveryPricedAt?: number | undefined;
    deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
    claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
    number: string;
    deliveryFeeKobo: number;
    userId: import("convex/values").GenericId<"users">;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    fulfilment: "delivery" | "pickup";
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    itemsTotalKobo: number;
    totalKobo: number;
    escrow: "none" | "held" | "released" | "refunded" | "split";
    checkoutId: import("convex/values").GenericId<"checkouts">;
    items: {
        photoId?: import("convex/values").GenericId<"_storage"> | undefined;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        name: string;
        listingId: import("convex/values").GenericId<"listings">;
        unitSingular: string;
        unitPlural: string;
        quantity: number;
    }[];
}>;
/**
 * Pickup at the farm, once the farm accepts: ready to collect straight away
 * (the farm has no "ready" step since 22 Nov 2026). The shopper's days to
 * collect and the "ready to collect" notice start once it's paid.
 */
export declare function readyAtFarm(ctx: MutationCtx, order: Doc<"orders">, actor: Actor, note?: string): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    _creationTime: number;
    address?: {
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        areaName: string;
        lga: string;
        state: string;
    } | undefined;
    commissionKobo?: number | undefined;
    recoveredKobo?: number | undefined;
    pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
    window?: {
        day: string;
        from: string;
        to: string;
    } | undefined;
    paidAt?: number | undefined;
    escrowHold?: boolean | undefined;
    holdReason?: string | undefined;
    pickupCode?: string | undefined;
    respondBy?: number | undefined;
    respondReminderAt?: number | undefined;
    expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
    acceptedAt?: number | undefined;
    preparingAt?: number | undefined;
    packedAt?: number | undefined;
    readyAt?: number | undefined;
    handedOverAt?: number | undefined;
    arrivedAt?: number | undefined;
    collectBy?: number | undefined;
    pickupOverdueAt?: number | undefined;
    deliveredAt?: number | undefined;
    unconfirmedFlaggedAt?: number | undefined;
    confirmedAt?: number | undefined;
    confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
    confirmedById?: import("convex/values").GenericId<"users"> | undefined;
    confirmNote?: string | undefined;
    releasedAt?: number | undefined;
    heldAt?: number | undefined;
    payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
    farmShareKobo?: number | undefined;
    endedAt?: number | undefined;
    declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
    declineNote?: string | undefined;
    cancelReason?: string | undefined;
    riderId?: import("convex/values").GenericId<"riders"> | undefined;
    riderCollectAt?: number | undefined;
    disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
    reviewedAt?: number | undefined;
    deliveryPricedAt?: number | undefined;
    deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
    claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
    number: string;
    deliveryFeeKobo: number;
    userId: import("convex/values").GenericId<"users">;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    fulfilment: "delivery" | "pickup";
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    itemsTotalKobo: number;
    totalKobo: number;
    escrow: "none" | "held" | "released" | "refunded" | "split";
    checkoutId: import("convex/values").GenericId<"checkouts">;
    items: {
        photoId?: import("convex/values").GenericId<"_storage"> | undefined;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        name: string;
        listingId: import("convex/values").GenericId<"listings">;
        unitSingular: string;
        unitPlural: string;
        quantity: number;
    }[];
}>;
/**
 * A paid order ready to collect at the farm: starts the shopper's days to
 * collect and tells them, with their code (push, in-app and email; no text
 * since 22 Nov 2026). Does nothing unpaid, or once the clock is running.
 */
export declare function startPickupClock(ctx: MutationCtx, order: Doc<"orders">): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    _creationTime: number;
    address?: {
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        areaName: string;
        lga: string;
        state: string;
    } | undefined;
    commissionKobo?: number | undefined;
    recoveredKobo?: number | undefined;
    pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
    window?: {
        day: string;
        from: string;
        to: string;
    } | undefined;
    paidAt?: number | undefined;
    escrowHold?: boolean | undefined;
    holdReason?: string | undefined;
    pickupCode?: string | undefined;
    respondBy?: number | undefined;
    respondReminderAt?: number | undefined;
    expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
    acceptedAt?: number | undefined;
    preparingAt?: number | undefined;
    packedAt?: number | undefined;
    readyAt?: number | undefined;
    handedOverAt?: number | undefined;
    arrivedAt?: number | undefined;
    collectBy?: number | undefined;
    pickupOverdueAt?: number | undefined;
    deliveredAt?: number | undefined;
    unconfirmedFlaggedAt?: number | undefined;
    confirmedAt?: number | undefined;
    confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
    confirmedById?: import("convex/values").GenericId<"users"> | undefined;
    confirmNote?: string | undefined;
    releasedAt?: number | undefined;
    heldAt?: number | undefined;
    payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
    farmShareKobo?: number | undefined;
    endedAt?: number | undefined;
    declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
    declineNote?: string | undefined;
    cancelReason?: string | undefined;
    riderId?: import("convex/values").GenericId<"riders"> | undefined;
    riderCollectAt?: number | undefined;
    disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
    reviewedAt?: number | undefined;
    deliveryPricedAt?: number | undefined;
    deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
    claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
    number: string;
    deliveryFeeKobo: number;
    userId: import("convex/values").GenericId<"users">;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    fulfilment: "delivery" | "pickup";
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    itemsTotalKobo: number;
    totalKobo: number;
    escrow: "none" | "held" | "released" | "refunded" | "split";
    checkoutId: import("convex/values").GenericId<"checkouts">;
    items: {
        photoId?: import("convex/values").GenericId<"_storage"> | undefined;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        name: string;
        listingId: import("convex/values").GenericId<"listings">;
        unitSingular: string;
        unitPlural: string;
        quantity: number;
    }[];
}>;
export declare function ledger(ctx: MutationCtx, order: Doc<"orders">, entry: Pick<Doc<"ledgerEntries">, "kind" | "amountKobo" | "status"> & Partial<Pick<Doc<"ledgerEntries">, "note" | "refundId" | "payoutId" | "simulated" | "actorId">>): Promise<import("convex/values").GenericId<"ledgerEntries">>;
export declare const orderNumber: (ctx: MutationCtx) => Promise<string>;
export declare const checkoutReference: (ctx: MutationCtx) => Promise<string>;
/** Four digits the shopper shows at the farm; the farmer enters them to hand over the order. */
export declare const newPickupCode: () => string;
/** Takes stock for every line; throws OUT_OF_STOCK if any unit is short. */
export declare function takeStock(ctx: MutationCtx, items: Doc<"orders">["items"]): Promise<void>;
/** Puts an order's stock back (unpaid, expired, declined other than out of stock). */
export declare function restoreStock(ctx: MutationCtx, order: Doc<"orders">): Promise<void>;
export declare const LOW_STOCK_AT = 3;
/**
 * Marks a checkout paid. Since 12 Dec 2026 the whole payment goes to Farmkeke
 * (lib/payouts.ts): each order holds its farm's share ("held", heldAt) until
 * the order is confirmed and staff pay the farm. `split` is the parts the
 * payment covered when it started (worked out now when not given). Billed
 * orders were accepted before the bill, so their farms just hear it's paid;
 * older pickup checkouts paid at checkout still wait for their farm (24h,
 * scheduled expiry). Returns false if already handled.
 */
export declare function markCheckoutPaid(ctx: MutationCtx, checkoutId: Id<"checkouts">, payment: {
    provider: "paystack" | "simulated";
    reference: string;
    paidAt: number;
}, split?: SplitPart[]): Promise<boolean>;
/**
 * Queues a refund to the original payment method and sends it. Full refunds
 * include the delivery fee; part refunds never do (PRD). Farmkeke pays every
 * refund from its own balance.
 * - Held orders (lib/payouts.ts) not yet paid out: the farm's share of the
 *   refunded products (minus Farmkeke's commission on them) comes off the
 *   share it's still owed. Nothing is owed back.
 * - Orders already paid to the farm (a payout, or the Paystack split of
 *   17 Nov to 12 Dec 2026): the farm owes that part back, taken from its next
 *   payout (farms.owedKobo).
 * Either way, not when staff chose not to charge the farm (`chargeFarm:
 * false`, e.g. the rider's fault): then a held order is marked confirmed by
 * staff so the farm is still paid its share.
 */
export declare function refundOrder(ctx: MutationCtx, order: Doc<"orders">, opts: {
    kind: "full" | "part";
    reason: string;
    actor: Actor;
    amountKobo?: number;
    disputeId?: Id<"disputes">;
    chargeFarm?: boolean;
}): Promise<Id<"refunds"> | null>;
/**
 * Ends an order before it was fulfilled and, if it was paid, refunds it in
 * full from Farmkeke. A held order's share goes with it; an order already
 * paid to the farm (Paystack split) is owed back unless `chargeFarm` is false.
 */
export declare function endWithFullRefund(ctx: MutationCtx, order: Doc<"orders">, to: "declined" | "expired" | "cancelled", actor: Actor, patch: Partial<Omit<Doc<"orders">, "_id" | "_creationTime" | "status">>, reason: string, putStockBack: boolean, chargeFarm?: boolean): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    _creationTime: number;
    address?: {
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        areaName: string;
        lga: string;
        state: string;
    } | undefined;
    commissionKobo?: number | undefined;
    recoveredKobo?: number | undefined;
    pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
    window?: {
        day: string;
        from: string;
        to: string;
    } | undefined;
    paidAt?: number | undefined;
    escrowHold?: boolean | undefined;
    holdReason?: string | undefined;
    pickupCode?: string | undefined;
    respondBy?: number | undefined;
    respondReminderAt?: number | undefined;
    expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
    acceptedAt?: number | undefined;
    preparingAt?: number | undefined;
    packedAt?: number | undefined;
    readyAt?: number | undefined;
    handedOverAt?: number | undefined;
    arrivedAt?: number | undefined;
    collectBy?: number | undefined;
    pickupOverdueAt?: number | undefined;
    deliveredAt?: number | undefined;
    unconfirmedFlaggedAt?: number | undefined;
    confirmedAt?: number | undefined;
    confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
    confirmedById?: import("convex/values").GenericId<"users"> | undefined;
    confirmNote?: string | undefined;
    releasedAt?: number | undefined;
    heldAt?: number | undefined;
    payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
    farmShareKobo?: number | undefined;
    endedAt?: number | undefined;
    declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
    declineNote?: string | undefined;
    cancelReason?: string | undefined;
    riderId?: import("convex/values").GenericId<"riders"> | undefined;
    riderCollectAt?: number | undefined;
    disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
    reviewedAt?: number | undefined;
    deliveryPricedAt?: number | undefined;
    deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
    claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
    number: string;
    deliveryFeeKobo: number;
    userId: import("convex/values").GenericId<"users">;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    farmId: import("convex/values").GenericId<"farms">;
    fulfilment: "delivery" | "pickup";
    contact: {
        email?: string | undefined;
        phone: string;
        name: string;
    };
    itemsTotalKobo: number;
    totalKobo: number;
    escrow: "none" | "held" | "released" | "refunded" | "split";
    checkoutId: import("convex/values").GenericId<"checkouts">;
    items: {
        photoId?: import("convex/values").GenericId<"_storage"> | undefined;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        name: string;
        listingId: import("convex/values").GenericId<"listings">;
        unitSingular: string;
        unitPlural: string;
        quantity: number;
    }[];
}>;
/** Starts the pickup clock when an order is ready at the farm (or, before the change, at a pickup point). */
export declare function pickupDeadline(ctx: MutationCtx, order: Doc<"orders">, now: number): Promise<number>;
/** An order id from a URL; null when it isn't one. */
export declare const orderIdFrom: (ctx: QueryCtx, id: string) => import("convex/values").GenericId<"orders"> | null;
export declare const isActive: (order: Doc<"orders">) => boolean;
export declare function itemsView(ctx: QueryCtx, order: Doc<"orders">): Promise<{
    index: number;
    listingId: import("convex/values").GenericId<"listings">;
    unitId: import("convex/values").GenericId<"units">;
    name: string;
    quantity: number;
    priceKobo: number;
    unitSingular: string;
    unitPlural: string;
    unitLabel: string;
    lineTotalKobo: number;
    imageUrl: string | null;
}[]>;
export declare function pickupPointView(ctx: QueryCtx, pointId: Id<"pickupPoints"> | undefined): Promise<{
    _id: import("convex/values").GenericId<"pickupPoints">;
    name: string;
    address: string;
    state: string;
    lga: string;
    latitude: number;
    longitude: number;
    hours: {
        day: number;
        opens: string;
        closes: string;
    }[];
    phone: string;
    collectWithinDays: number;
    photoUrl: string | null;
} | null>;
/** Pickup at the farm: where and when to collect (the farm's collection details). */
export declare function collectFromView(ctx: QueryCtx, order: Doc<"orders">): Promise<{
    farmName: string;
    address: string;
    lga: string;
    state: string;
    hours: {
        day: number;
        opens: string;
        closes: string;
    }[];
    phone: string;
    collectWithinDays: number;
} | null>;
export declare function eventsView(ctx: QueryCtx, orderId: Id<"orders">): Promise<{
    kind: string;
    status: string;
    at: number;
    actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
    note: string | null;
}[]>;
/** The fields every order view shares (W-51 / M-63 / F-44). */
export declare function orderCore(ctx: QueryCtx, order: Doc<"orders">): Promise<{
    _id: import("convex/values").GenericId<"orders">;
    number: string;
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
    escrow: "none" | "held" | "released" | "refunded" | "split";
    fulfilment: "delivery" | "pickup";
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        area: string;
    } | null;
    farmName: string;
    farmId: import("convex/values").GenericId<"farms">;
    items: {
        index: number;
        listingId: import("convex/values").GenericId<"listings">;
        unitId: import("convex/values").GenericId<"units">;
        name: string;
        quantity: number;
        priceKobo: number;
        unitSingular: string;
        unitPlural: string;
        unitLabel: string;
        lineTotalKobo: number;
        imageUrl: string | null;
    }[];
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    placedAt: number;
    paidAt: number | null;
    respondBy: number | null;
    acceptedAt: number | null;
    preparingAt: number | null;
    packedAt: number | null;
    readyAt: number | null;
    outForDeliveryAt: number | null;
    arrivedAt: number | null;
    collectBy: number | null;
    deliveredAt: number | null;
    confirmedAt: number | null;
    releasedAt: number | null;
    endedAt: number | null;
    declineReason: "other" | "out_of_stock" | "cannot_deliver_in_time" | null;
    cancelReason: string | null;
    window: {
        day: string;
        from: string;
        to: string;
    } | null;
    address: {
        street: string;
        landmark: string;
        areaName: string;
        lga: string;
        state: string;
        note: string | null;
    } | null;
    pickupPoint: {
        _id: import("convex/values").GenericId<"pickupPoints">;
        name: string;
        address: string;
        state: string;
        lga: string;
        latitude: number;
        longitude: number;
        hours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        phone: string;
        collectWithinDays: number;
        photoUrl: string | null;
    } | null;
    collectFrom: {
        farmName: string;
        address: string;
        lga: string;
        state: string;
        hours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        phone: string;
        collectWithinDays: number;
    } | null;
    deliveryPricedAt: number | null;
    paid: boolean;
    rider: {
        name: string;
        phone: string;
    } | null;
    riderCollectAt: number | null;
    disputeId: import("convex/values").GenericId<"disputes"> | null;
    hasRefund: boolean;
    reviewed: boolean;
    isActive: boolean;
    events: {
        kind: string;
        status: string;
        at: number;
        actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
        note: string | null;
    }[];
}>;
/** Short row for lists. */
export declare function orderRow(ctx: QueryCtx, order: Doc<"orders">): Promise<{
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
    /** One photo per item (null when an item has none), up to ROW_PHOTOS items */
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
}>;
