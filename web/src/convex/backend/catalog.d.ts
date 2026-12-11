/** Visible categories in display order (M-11, home category row). */
export declare const listCategories: import("convex/server").RegisteredQuery<"public", {}, Promise<{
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
export declare const getCategoryBySlug: import("convex/server").RegisteredQuery<"public", {
    slug: string;
}, Promise<{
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
} | null>>;
/** Units farmers can choose for new listings (retired units are hidden). */
export declare const listUnits: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"units">;
    _creationTime: number;
    slug: string;
    sortOrder: number;
    singular: string;
    plural: string;
    retired: boolean;
}[]>>;
/**
 * W-02 All categories: visible categories in display order, each with its
 * product count (live listings of open farms) and its subtypes with counts.
 */
export declare const listCategoriesWithCounts: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    subtypes: {
        slug: string;
        name: string;
        count: number;
    }[];
    productCount: number;
    _id: import("convex/values").GenericId<"categories">;
    _creationTime: number;
    name: string;
    slug: string;
    illustration: string;
    sortOrder: number;
    hidden: boolean;
}[]>>;
