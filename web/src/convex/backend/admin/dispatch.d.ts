import type { Doc } from "../_generated/dataModel";
/** End of a delivery window in Nigerian time (UTC+1), as a timestamp. */
export declare function windowEnd(w: Doc<"orders">["window"]): number | null;
/** A-53: four columns plus the riders who can take work. `now` comes from the client. */
export declare const board: import("convex/server").RegisteredQuery<"public", {
    now: number;
}, Promise<{
    awaitingBill: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
            phone: string;
            collectionAddress: string;
            lga: string;
        } | null;
        dropOff: {
            kind: "address";
            area: string;
            lga: string;
            street: string;
            landmark: string;
            note: string | null;
            latitude: number | null;
            longitude: number | null;
            name?: undefined;
            address?: undefined;
        } | {
            kind: "pickup_point";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        } | {
            kind: "farm";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        };
        consumer: {
            name: string;
            phone: string;
        };
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        windowEnd: number | null;
        rider: {
            _id: import("convex/values").GenericId<"riders">;
            name: string;
            phone: string;
        } | null;
        riderCollectAt: number | null;
        readyAt: number | null;
        handedOverAt: number | null;
        arrivedAt: number | null;
        collectBy: number | null;
        deliveredAt: number | null;
        late: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        deliveryPricedAt: number | null;
        paid: boolean;
        bill: {
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            billedAt: number | null;
            payBy: number | null;
            totalKobo: number;
        } | null;
        canPrice: boolean;
    }[];
    readyForRider: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
            phone: string;
            collectionAddress: string;
            lga: string;
        } | null;
        dropOff: {
            kind: "address";
            area: string;
            lga: string;
            street: string;
            landmark: string;
            note: string | null;
            latitude: number | null;
            longitude: number | null;
            name?: undefined;
            address?: undefined;
        } | {
            kind: "pickup_point";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        } | {
            kind: "farm";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        };
        consumer: {
            name: string;
            phone: string;
        };
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        windowEnd: number | null;
        rider: {
            _id: import("convex/values").GenericId<"riders">;
            name: string;
            phone: string;
        } | null;
        riderCollectAt: number | null;
        readyAt: number | null;
        handedOverAt: number | null;
        arrivedAt: number | null;
        collectBy: number | null;
        deliveredAt: number | null;
        late: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        deliveryPricedAt: number | null;
        paid: boolean;
        bill: {
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            billedAt: number | null;
            payBy: number | null;
            totalKobo: number;
        } | null;
        canPrice: boolean;
    }[];
    withRider: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
            phone: string;
            collectionAddress: string;
            lga: string;
        } | null;
        dropOff: {
            kind: "address";
            area: string;
            lga: string;
            street: string;
            landmark: string;
            note: string | null;
            latitude: number | null;
            longitude: number | null;
            name?: undefined;
            address?: undefined;
        } | {
            kind: "pickup_point";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        } | {
            kind: "farm";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        };
        consumer: {
            name: string;
            phone: string;
        };
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        windowEnd: number | null;
        rider: {
            _id: import("convex/values").GenericId<"riders">;
            name: string;
            phone: string;
        } | null;
        riderCollectAt: number | null;
        readyAt: number | null;
        handedOverAt: number | null;
        arrivedAt: number | null;
        collectBy: number | null;
        deliveredAt: number | null;
        late: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        deliveryPricedAt: number | null;
        paid: boolean;
        bill: {
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            billedAt: number | null;
            payBy: number | null;
            totalKobo: number;
        } | null;
        canPrice: boolean;
    }[];
    atPickupPoint: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
            phone: string;
            collectionAddress: string;
            lga: string;
        } | null;
        dropOff: {
            kind: "address";
            area: string;
            lga: string;
            street: string;
            landmark: string;
            note: string | null;
            latitude: number | null;
            longitude: number | null;
            name?: undefined;
            address?: undefined;
        } | {
            kind: "pickup_point";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        } | {
            kind: "farm";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        };
        consumer: {
            name: string;
            phone: string;
        };
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        windowEnd: number | null;
        rider: {
            _id: import("convex/values").GenericId<"riders">;
            name: string;
            phone: string;
        } | null;
        riderCollectAt: number | null;
        readyAt: number | null;
        handedOverAt: number | null;
        arrivedAt: number | null;
        collectBy: number | null;
        deliveredAt: number | null;
        late: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        deliveryPricedAt: number | null;
        paid: boolean;
        bill: {
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            billedAt: number | null;
            payBy: number | null;
            totalKobo: number;
        } | null;
        canPrice: boolean;
    }[];
    delivered: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        fulfilment: "delivery" | "pickup";
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
            phone: string;
            collectionAddress: string;
            lga: string;
        } | null;
        dropOff: {
            kind: "address";
            area: string;
            lga: string;
            street: string;
            landmark: string;
            note: string | null;
            latitude: number | null;
            longitude: number | null;
            name?: undefined;
            address?: undefined;
        } | {
            kind: "pickup_point";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        } | {
            kind: "farm";
            name: string;
            address: string;
            area?: undefined;
            lga?: undefined;
            street?: undefined;
            landmark?: undefined;
            note?: undefined;
            latitude?: undefined;
            longitude?: undefined;
        };
        consumer: {
            name: string;
            phone: string;
        };
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        windowEnd: number | null;
        rider: {
            _id: import("convex/values").GenericId<"riders">;
            name: string;
            phone: string;
        } | null;
        riderCollectAt: number | null;
        readyAt: number | null;
        handedOverAt: number | null;
        arrivedAt: number | null;
        collectBy: number | null;
        deliveredAt: number | null;
        late: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        deliveryPricedAt: number | null;
        paid: boolean;
        bill: {
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            billedAt: number | null;
            payBy: number | null;
            totalKobo: number;
        } | null;
        canPrice: boolean;
    }[];
    riders: {
        _id: import("convex/values").GenericId<"riders">;
        name: string;
        phone: string;
        serviceAreaIds: import("convex/values").GenericId<"serviceAreas">[];
        jobs: number;
        plateNumber: string | null;
        bikeModel: string | null;
    }[];
}>>;
/**
 * Staff set the delivery price once they've briefed the rider. When every
 * farm in the checkout has answered and every accepted order is priced, the
 * shopper's bill goes out (lib/bill.checkBill). The price can be changed
 * until then.
 */
export declare const setDeliveryPrice: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    orderId: import("convex/values").GenericId<"orders">;
    feeKobo: number;
}, Promise<{
    billSent: boolean;
}>>;
/** Sidebar badge: accepted delivery orders that still need a delivery price. */
export declare const needsPriceCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
/** A-54: give an order to a rider, with the time they'll collect it from the farm. */
export declare const assignRider: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    riderId: import("convex/values").GenericId<"riders">;
    orderId: import("convex/values").GenericId<"orders">;
    collectAt: number;
}, Promise<void>>;
/**
 * A-54: record a delivery step. "collected_from_farm" is "out for delivery"
 * (the rider has it). Collecting at a pickup point needs the shopper's code;
 * at the farm the code is optional (staff may be marking it on the farm's or
 * the shopper's word), but must match when given.
 */
export declare const recordStep: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    pickupCode?: string | undefined;
    orderId: import("convex/values").GenericId<"orders">;
    step: "delivered" | "collected_from_farm" | "dropped_at_pickup_point" | "collected_by_consumer" | "ready_at_farm";
}, Promise<{
    status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
}>>;
