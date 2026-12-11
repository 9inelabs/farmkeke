import type { Doc, Id } from "./_generated/dataModel";
import { type MutationCtx, type QueryCtx } from "./_generated/server";
type CartItem = {
    listingId: string;
    unitId: string;
    quantity: number;
    priceKobo?: number;
};
type Change = {
    kind: "unavailable" | "sold_out" | "price" | "quantity";
    listingId: string;
    unitId: string;
    name: string;
    oldPriceKobo?: number;
    priceKobo?: number;
    oldQuantity?: number;
    quantity?: number;
};
/** Checks a cart against live listings, stock and prices (M-32 Cart changed). */
export declare function buildQuote(ctx: QueryCtx, args: {
    items: CartItem[];
    fulfilment?: "delivery" | "pickup";
    serviceAreaId?: string;
}): Promise<{
    area: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
        lga: string;
        state: string;
        deliveryFeeKobo: number;
        latitude: number | undefined;
        longitude: number | undefined;
    } | null;
    changes: Change[];
    deliveryBlockers: {
        listingId: import("convex/values").GenericId<"listings">;
        name: string;
        farmName: string;
    }[];
    pickupBlockers: {
        listingId: import("convex/values").GenericId<"listings">;
        name: string;
        farmName: string;
    }[];
    farms: {
        lines: {
            listingId: import("convex/values").GenericId<"listings">;
            unitId: import("convex/values").GenericId<"units">;
            name: string;
            imageUrl: string | null;
            priceKobo: number;
            quantity: number;
            lineTotalKobo: number;
            stock: number;
            minOrder: number;
            unitSingular: string;
            unitPlural: string;
            delivery: boolean;
            pickup: boolean;
        }[];
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmArea: string;
        collectionArea: string;
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        farmPhotoUrl: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        responseTimeHours: number | null;
        acceptsWithinHours: number;
    }[];
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    deliveryFeeLater: boolean;
    _farms: {
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmArea: string;
        collectionArea: string;
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        farmPhotoUrl: string | null;
        lines: {
            listingId: import("convex/values").GenericId<"listings">;
            unitId: import("convex/values").GenericId<"units">;
            name: string;
            imageUrl: string | null;
            priceKobo: number;
            quantity: number;
            lineTotalKobo: number;
            stock: number;
            minOrder: number;
            unitSingular: string;
            unitPlural: string;
            delivery: boolean;
            pickup: boolean;
            photoId: Id<"_storage"> | undefined;
        }[];
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        responseTimeHours: number | null;
        acceptsWithinHours: number;
    }[];
}>;
/** M-30 / W-20: the cart, checked against the server. */
export declare const quote: import("convex/server").RegisteredQuery<"public", {
    serviceAreaId?: string | undefined;
    fulfilment?: "delivery" | "pickup" | undefined;
    items: {
        priceKobo?: number | undefined;
        unitId: string;
        listingId: string;
        quantity: number;
    }[];
}, Promise<{
    area: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
        lga: string;
        state: string;
        deliveryFeeKobo: number;
        latitude: number | undefined;
        longitude: number | undefined;
    } | null;
    changes: Change[];
    deliveryBlockers: {
        listingId: import("convex/values").GenericId<"listings">;
        name: string;
        farmName: string;
    }[];
    pickupBlockers: {
        listingId: import("convex/values").GenericId<"listings">;
        name: string;
        farmName: string;
    }[];
    farms: {
        lines: {
            listingId: import("convex/values").GenericId<"listings">;
            unitId: import("convex/values").GenericId<"units">;
            name: string;
            imageUrl: string | null;
            priceKobo: number;
            quantity: number;
            lineTotalKobo: number;
            stock: number;
            minOrder: number;
            unitSingular: string;
            unitPlural: string;
            delivery: boolean;
            pickup: boolean;
        }[];
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmArea: string;
        collectionArea: string;
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        farmPhotoUrl: string | null;
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        responseTimeHours: number | null;
        acceptsWithinHours: number;
    }[];
    itemsTotalKobo: number;
    deliveryFeeKobo: number;
    totalKobo: number;
    deliveryFeeLater: boolean;
}>>;
/** M-19 / W-12: what the add-to-cart sheet needs about one listing. */
export declare const listingForCart: import("convex/server").RegisteredQuery<"public", {
    listingId: string;
}, Promise<{
    id: import("convex/values").GenericId<"listings">;
    name: string;
    imageUrl: string | null;
    available: boolean;
    delivery: boolean;
    pickup: boolean;
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    units: {
        unitId: import("convex/values").GenericId<"units">;
        singular: string;
        plural: string;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
} | null>>;
/** M-39 / W-24: prefill contact details from the account or the last order. */
export declare const contactDefaults: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    name: string | null;
    phone: string | null;
    email: string | null;
}>>;
/**
 * M-41 Pay / W-24: places the cart as one checkout and one order per farm.
 * Pickup: the checkout awaits payment now, and stock is held until payment or
 * until it's abandoned. Delivery: the orders go to the farms unpaid and the
 * checkout awaits its bill; stock is held until the bill is paid or lapses.
 * Throws CART_CHANGED when the server's view differs.
 */
export declare const place: import("convex/server").RegisteredMutation<"public", {
    address?: {
        street?: string | undefined;
        landmark?: string | undefined;
        serviceAreaId?: string | undefined;
        latitude?: number | undefined;
        longitude?: number | undefined;
        note?: string | undefined;
        addressId?: string | undefined;
        saveAs?: "home" | "other" | "work" | undefined;
    } | undefined;
    contact?: {
        phone?: string | undefined;
        name?: string | undefined;
        email?: string | undefined;
    } | undefined;
    replaces?: string | undefined;
    fulfilment: "delivery" | "pickup";
    items: {
        unitId: string;
        priceKobo: number;
        listingId: string;
        quantity: number;
    }[];
    expectedTotalKobo: number;
}, Promise<{
    checkoutId: import("convex/values").GenericId<"checkouts">;
    reference: string;
    totalKobo: number;
    orders: {
        orderId: Id<"orders">;
        number: string;
        farmName: string;
        totalKobo: number;
    }[];
    payNow: boolean;
    needsVerification: boolean;
}>>;
/** Cancels an unpaid checkout and puts its stock back. */
export declare function abandonCheckout(ctx: MutationCtx, checkout: Doc<"checkouts">, reason: "replaced" | "payment_not_completed"): Promise<void>;
/** Cron: unpaid checkouts older than an hour give their stock back. */
export declare const abandonStale: import("convex/server").RegisteredMutation<"internal", {
    olderThanMinutes?: number | undefined;
}, Promise<{
    abandoned: number;
}>>;
export {};
