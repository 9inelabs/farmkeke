/** F-20: every listing of the caller's farm, with what each tab needs. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"listings">;
    _creationTime: number;
    name: string;
    status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
    outOfStock: boolean;
    coverUrl: string | null;
    units: {
        singular: string;
        plural: string;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    reviewNote: string | null;
}[]>>;
/** One of the caller's listings with photo URLs and unit names (F-21 to F-31). */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<{
    photos: {
        storageId: import("convex/values").GenericId<"_storage">;
        url: string | null;
    }[];
    units: {
        singular: string;
        plural: string;
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    categoryName: string | null;
    farm: {
        name: string;
        lga: string;
        state: string;
        trusted: boolean;
        photoUrl: string | null;
    };
    problems: Partial<Record<import("./lib/listing").ListingStep, string[]>>;
    outOfStock: boolean;
    expectedReviewAt: number | null;
    _id: import("convex/values").GenericId<"listings">;
    _creationTime: number;
    submittedAt?: number | undefined;
    description?: string | undefined;
    categoryId?: import("convex/values").GenericId<"categories"> | undefined;
    subtype?: string | undefined;
    harvestedOn?: string | undefined;
    reviewNote?: string | undefined;
    liveAt?: number | undefined;
    deletedAt?: number | undefined;
    soldOutAt?: number | undefined;
    restockedAt?: number | undefined;
    delivery: boolean;
    pickup: boolean;
    name: string;
    status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
    farmId: import("convex/values").GenericId<"farms">;
    photoIds: import("convex/values").GenericId<"_storage">[];
} | null>>;
/** F-20 "Add listing": starts a draft. */
export declare const createDraft: import("convex/server").RegisteredMutation<"public", {}, Promise<import("convex/values").GenericId<"listings">>>;
/** F-21: photos in display order; the first is the cover. */
export declare const savePhotos: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
    photoIds: import("convex/values").GenericId<"_storage">[];
}, Promise<void>>;
/** F-22: name, category, description, harvest date, and (Phase 3c) the category subtype. */
export declare const saveDetails: import("convex/server").RegisteredMutation<"public", {
    subtype?: string | undefined;
    harvestedOn?: string | undefined;
    name: string;
    listingId: import("convex/values").GenericId<"listings">;
    description: string;
    categoryId: import("convex/values").GenericId<"categories">;
}, Promise<void>>;
/** F-23: one or more units, each with its own price, stock and minimum order. */
export declare const savePricing: import("convex/server").RegisteredMutation<"public", {
    units: {
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<void>>;
/** F-24: delivery, pickup or both. */
export declare const saveFulfilment: import("convex/server").RegisteredMutation<"public", {
    delivery: boolean;
    pickup: boolean;
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<void>>;
/** F-25 Submit (and F-31 resubmit): live straight away for trusted farms, otherwise reviewed. */
export declare const submit: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<{
    status: "under_review" | "live";
}>>;
/** F-28 Quick update: stock and price for each unit, applied straight away. */
export declare const quickUpdate: import("convex/server").RegisteredMutation<"public", {
    units: {
        unitId: import("convex/values").GenericId<"units">;
        priceKobo: number;
        stock: number;
    }[];
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<void>>;
/** F-29 / F-30: pause, resume, mark out of stock or delete one or many listings. */
export declare const bulkAction: import("convex/server").RegisteredMutation<"public", {
    action: "out_of_stock" | "pause" | "resume" | "delete";
    listingIds: import("convex/values").GenericId<"listings">[];
}, Promise<{
    changed: number;
}>>;
