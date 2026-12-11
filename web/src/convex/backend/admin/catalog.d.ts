export declare const listAllCategories: import("convex/server").RegisteredQuery<"public", {}, Promise<{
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
}[]>>;
export declare const updateCategory: import("convex/server").RegisteredMutation<"public", {
    name?: string | undefined;
    illustration?: string | undefined;
    hidden?: boolean | undefined;
    reason: string;
    categoryId: import("convex/values").GenericId<"categories">;
}, Promise<void>>;
export declare const createCategory: import("convex/server").RegisteredMutation<"public", {
    name: string;
    slug: string;
    illustration: string;
    reason: string;
}, Promise<import("convex/values").GenericId<"categories">>>;
/**
 * W-02 / W-03 sub-chips: replaces a category's subtypes, in display order.
 * Listings keep a removed subtype's slug until the farmer edits them; the
 * shop then just has no chip for it.
 */
export declare const setSubtypes: import("convex/server").RegisteredMutation<"public", {
    subtypes: {
        name: string;
        slug: string;
    }[];
    reason: string;
    categoryId: import("convex/values").GenericId<"categories">;
}, Promise<void>>;
/** Sets display order to the order of the ids given. */
export declare const reorderCategories: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    orderedIds: import("convex/values").GenericId<"categories">[];
}, Promise<void>>;
export declare const listAllUnits: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"units">;
    _creationTime: number;
    slug: string;
    sortOrder: number;
    singular: string;
    plural: string;
    retired: boolean;
}[]>>;
/** New units appear at once in the listing form, app and website (A-81). */
export declare const createUnit: import("convex/server").RegisteredMutation<"public", {
    slug: string;
    singular: string;
    plural: string;
    reason: string;
}, Promise<import("convex/values").GenericId<"units">>>;
/** Rename a unit, or retire / restore it. Retired units stay on old listings. */
export declare const updateUnit: import("convex/server").RegisteredMutation<"public", {
    singular?: string | undefined;
    plural?: string | undefined;
    retired?: boolean | undefined;
    unitId: import("convex/values").GenericId<"units">;
    reason: string;
}, Promise<void>>;
