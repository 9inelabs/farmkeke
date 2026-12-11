/** Every banner in display order, with its listing (and whether it can show). */
export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"homeBanners">;
    tag: string;
    title: string;
    buttonLabel: string;
    active: boolean;
    sortOrder: number;
    shown: boolean;
    listing: {
        _id: import("convex/values").GenericId<"listings">;
        name: string;
        status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
        farmName: string | null;
        coverUrl: string | null;
    } | null;
    problem: string | null;
}[]>>;
export declare const create: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
    active: boolean;
    reason: string;
    tag: string;
    title: string;
    buttonLabel: string;
}, Promise<import("convex/values").GenericId<"homeBanners">>>;
export declare const update: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
    active: boolean;
    reason: string;
    tag: string;
    title: string;
    buttonLabel: string;
    bannerId: import("convex/values").GenericId<"homeBanners">;
}, Promise<null>>;
/** Display order: the shop shows the first active banner that can be bought. */
export declare const reorder: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    orderedIds: import("convex/values").GenericId<"homeBanners">[];
}, Promise<null>>;
export declare const remove: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    bannerId: import("convex/values").GenericId<"homeBanners">;
}, Promise<null>>;
