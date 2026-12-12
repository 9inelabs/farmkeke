export declare const orders: import("convex/server").RegisteredQuery<"public", {
    from: number;
    to: number;
}, Promise<{
    rows: {
        number: string;
        placedAt: number;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        money: "none" | "held" | "released" | "refunded" | "split";
        fulfilment: "delivery" | "pickup";
        farm: string;
        shopper: string;
        shopperPhone: string;
        itemsKobo: number;
        deliveryKobo: number;
        totalKobo: number;
        paidAt: number | null;
        deliveredAt: number | null;
        farmShareKobo: number | null;
        commissionKobo: number | null;
    }[];
    capped: boolean;
}>>;
/**
 * Each farm's share of each payment: held by Farmkeke until staff pay the farm
 * (12 Dec 2026 on), or split by Paystack straight to the farm before then.
 */
export declare const farmShares: import("convex/server").RegisteredQuery<"public", {
    from: number;
    to: number;
}, Promise<{
    rows: {
        paidAt: number;
        reference: string;
        order: string;
        farm: string;
        shareKobo: number;
        commissionKobo: number;
        recoveredKobo: number;
        splitCode: string;
        test: boolean;
    }[];
    capped: boolean;
}>>;
export declare const customers: import("convex/server").RegisteredQuery<"public", {
    from: number;
    to: number;
}, Promise<{
    rows: {
        joinedAt: number;
        name: string;
        email: string;
        phone: string;
        blocked: boolean;
    }[];
    capped: boolean;
}>>;
