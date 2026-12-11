import { type Infer } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { type Point } from "./geo";
export declare const sortKey: import("convex/values").VUnion<"newest" | "price_low" | "price_high" | "freshest" | "nearest" | "top_rated", [import("convex/values").VLiteral<"newest", "required">, import("convex/values").VLiteral<"price_low", "required">, import("convex/values").VLiteral<"price_high", "required">, import("convex/values").VLiteral<"freshest", "required">, import("convex/values").VLiteral<"nearest", "required">, import("convex/values").VLiteral<"top_rated", "required">], "required", never>;
export type SortKey = Infer<typeof sortKey>;
/** Filters shared by collection, categoryListings and search. The first block is the live API. */
export declare const listFilterArgs: {
    delivery: import("convex/values").VBoolean<boolean | undefined, "optional">;
    farmLga: import("convex/values").VString<string | undefined, "optional">;
    farmState: import("convex/values").VString<string | undefined, "optional">;
    limit: import("convex/values").VFloat64<number | undefined, "optional">;
    maxPriceKobo: import("convex/values").VFloat64<number | undefined, "optional">;
    minPriceKobo: import("convex/values").VFloat64<number | undefined, "optional">;
    pickup: import("convex/values").VBoolean<boolean | undefined, "optional">;
    sort: import("convex/values").VUnion<"newest" | "price_low" | "price_high" | "freshest" | "nearest" | "top_rated" | undefined, [import("convex/values").VLiteral<"newest", "required">, import("convex/values").VLiteral<"price_low", "required">, import("convex/values").VLiteral<"price_high", "required">, import("convex/values").VLiteral<"freshest", "required">, import("convex/values").VLiteral<"nearest", "required">, import("convex/values").VLiteral<"top_rated", "required">], "optional", never>;
    harvestedWithinDays: import("convex/values").VFloat64<number | undefined, "optional">;
    minRating: import("convex/values").VFloat64<number | undefined, "optional">;
    maxDistanceKm: import("convex/values").VFloat64<number | undefined, "optional">;
    lat: import("convex/values").VFloat64<number | undefined, "optional">;
    lng: import("convex/values").VFloat64<number | undefined, "optional">;
};
export type ListFilters = {
    delivery?: boolean;
    farmLga?: string;
    farmState?: string;
    limit?: number;
    maxPriceKobo?: number;
    minPriceKobo?: number;
    pickup?: boolean;
    sort?: SortKey;
    harvestedWithinDays?: number;
    minRating?: number;
    maxDistanceKm?: number;
};
export declare const DEFAULT_LIMIT = 24;
export declare const MAX_LIMIT = 200;
export declare const pageSize: (limit: number | undefined) => number;
/** Whole days from the harvest date to `today`; null when unknown or in the future. */
export declare function daysSinceHarvest(harvestedOn: string | undefined, today: string | undefined): number | null;
/** "Harvested today", "Harvested yesterday", "Harvested 3 days ago"; null past two weeks. */
export declare function freshnessLabel(harvestedOn: string | undefined, today: string | undefined): string | null;
/** The unit a card shows: the first one still in stock, else the first. */
export declare const offerOf: (listing: Doc<"listings">) => {
    unitId: import("convex/values").GenericId<"units">;
    priceKobo: number;
    stock: number;
    minOrder: number;
};
export declare const ratingOf: (stats: Doc<"reviewStats"> | null) => {
    rating: null;
    ratingCount: number;
} | {
    rating: number;
    ratingCount: number;
};
/** Median of the farm's recent payment-to-acceptance times, in hours (1 decimal); null with no history. */
export declare function responseTimeHours(ctx: QueryCtx, farmId: Id<"farms">): Promise<number | null>;
/** Called when a farm accepts an order: keeps the last few response times. */
export declare function recordResponseTime(ctx: MutationCtx, farmId: Id<"farms">, hours: number): Promise<void>;
/** W-58: median minutes the farm took to answer a shopper's message; null with no history. */
export declare function replyTimeMinutes(ctx: QueryCtx, farmId: Id<"farms">): Promise<number | null>;
/** "Usually replies within an hour" / "within 3 hours" / "within 2 days". */
export declare function replyNoteFor(minutes: number | null): string | null;
/** Called when a farm answers a shopper's message: keeps the last few reply times. */
export declare function recordReplyMinutes(ctx: MutationCtx, farmId: Id<"farms">, minutes: number): Promise<void>;
/** A candidate listing with what filters and sorts need. */
export type Entry = {
    listing: Doc<"listings">;
    farm: Doc<"farms">;
    priceKobo: number;
    inStock: boolean;
    rating: number | null;
    ratingCount: number;
    distanceKm: number | null;
};
/** Per-query reader with caches for farms, units, categories and review stats. */
export declare function shopReader(ctx: QueryCtx, opts: {
    today?: string;
    from: Point | null;
}): {
    farm: (id: Id<"farms">) => Promise<{
        _id: import("convex/values").GenericId<"farms">;
        _creationTime: number;
        latitude?: number | undefined;
        longitude?: number | undefined;
        photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
        farmSize?: "under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined;
        farmType?: "crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined;
        description?: string | undefined;
        suspendedReason?: string | undefined;
        closedAt?: number | undefined;
        paystackSubaccountCode?: string | undefined;
        subaccountSyncedAt?: number | undefined;
        subaccountError?: string | undefined;
        owedKobo?: number | undefined;
        ledgerTotals?: {
            lastPaidKobo?: number | undefined;
            lastPaidAt?: number | undefined;
            earnedKobo: number;
            commissionKobo: number;
            recoveredKobo: number;
            paidOrders: number;
            complete: boolean;
        } | undefined;
        profileConfirmedAt?: number | undefined;
        collectionConfirmedAt?: number | undefined;
        phone: string;
        name: string;
        lga: string;
        state: string;
        address: string;
        userId: import("convex/values").GenericId<"users">;
        status: "active" | "suspended";
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        categoryIds: import("convex/values").GenericId<"categories">[];
        collectionAddress: string;
        leadTimeHours: number;
        bankCode: string;
        bankName: string;
        accountNumber: string;
        accountName: string;
        applicationId: import("convex/values").GenericId<"farmerApplications">;
        openDays: number[];
        holidayMode: boolean;
        trusted: boolean;
    } | null>;
    openFarm: (id: Id<"farms">) => Promise<{
        _id: import("convex/values").GenericId<"farms">;
        _creationTime: number;
        latitude?: number | undefined;
        longitude?: number | undefined;
        photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
        farmSize?: "under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined;
        farmType?: "crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined;
        description?: string | undefined;
        suspendedReason?: string | undefined;
        closedAt?: number | undefined;
        paystackSubaccountCode?: string | undefined;
        subaccountSyncedAt?: number | undefined;
        subaccountError?: string | undefined;
        owedKobo?: number | undefined;
        ledgerTotals?: {
            lastPaidKobo?: number | undefined;
            lastPaidAt?: number | undefined;
            earnedKobo: number;
            commissionKobo: number;
            recoveredKobo: number;
            paidOrders: number;
            complete: boolean;
        } | undefined;
        profileConfirmedAt?: number | undefined;
        collectionConfirmedAt?: number | undefined;
        phone: string;
        name: string;
        lga: string;
        state: string;
        address: string;
        userId: import("convex/values").GenericId<"users">;
        status: "active" | "suspended";
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        categoryIds: import("convex/values").GenericId<"categories">[];
        collectionAddress: string;
        leadTimeHours: number;
        bankCode: string;
        bankName: string;
        accountNumber: string;
        accountName: string;
        applicationId: import("convex/values").GenericId<"farmerApplications">;
        openDays: number[];
        holidayMode: boolean;
        trusted: boolean;
    } | null>;
    unit: (id: Id<"units">) => Promise<{
        _id: import("convex/values").GenericId<"units">;
        _creationTime: number;
        slug: string;
        sortOrder: number;
        singular: string;
        plural: string;
        retired: boolean;
    } | null>;
    category: (id: Id<"categories"> | undefined) => Promise<{
        _id: import("convex/values").GenericId<"categories">;
        _creationTime: number;
        subtypes?: {
            name: string;
            slug: string;
        }[] | undefined;
        name: string;
        slug: string;
        illustration: string;
        sortOrder: number;
        hidden: boolean;
    } | null>;
    rating: (farmId: Id<"farms">) => Promise<{
        rating: number | null;
        ratingCount: number;
    }>;
    productCount: (farmId: Id<"farms">) => Promise<number>;
    entry: (listing: Doc<"listings">) => Promise<Entry | null>;
    card: (listing: Doc<"listings">, known?: Entry) => Promise<{
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }>;
    farmRow: (f: Doc<"farms">) => Promise<{
        id: import("convex/values").GenericId<"farms">;
        name: string;
        area: string;
        photoUrl: string | null;
        lga: string;
        state: string;
        verified: boolean;
        rating: number | null;
        ratingCount: number;
        productCount: number;
        distanceKm: number | null;
    }>;
};
export type ShopReader = ReturnType<typeof shopReader>;
/** Farm-level filters (area, rating, distance), shared by listings and farm rows. */
export declare function farmPasses(f: {
    farm: Doc<"farms">;
    rating: number | null;
    distanceKm: number | null;
}, args: ListFilters): boolean;
/** Checks filter arguments that need other arguments. */
export declare function checkFilters(args: ListFilters, today: string | undefined, from: Point | null): void;
export declare function passes(e: Entry, args: ListFilters, today: string | undefined): boolean;
/** Sorts in place. With no sort the input order is kept (newest, or search relevance). In-stock listings come first. */
export declare function sortEntries(entries: Entry[], sort: SortKey | undefined): Entry[];
/** Filters, sorts and pages candidate listings into `{ items, hasMore, total }`. */
export declare function listPage(shop: ShopReader, candidates: Doc<"listings">[], args: ListFilters, today: string | undefined, options?: {
    inStockOnly?: boolean;
}): Promise<{
    items: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    hasMore: boolean;
    total: number;
    entries: Entry[];
}>;
