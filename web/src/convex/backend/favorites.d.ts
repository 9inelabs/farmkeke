/** Saves or unsaves a listing. Returns whether it's saved now. */
export declare const toggle: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<{
    saved: boolean;
}>>;
/** Whether the viewer saved this listing. False for guests and for ids that aren't listings. */
export declare const isSaved: import("convex/server").RegisteredQuery<"public", {
    listingId: string;
}, Promise<boolean>>;
/** W-47: saved listings, newest saved first, as the shop's listing cards. */
export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    id: import("convex/values").GenericId<"listings">;
    name: string;
    imageUrl: string | null;
    priceKobo: number;
    unit: string;
    farmName: string;
    harvestedOn: string | null;
    available: boolean;
    unavailableReason: string | null;
    savedAt: number;
    backInStock: boolean;
    notify: boolean;
    farmId: import("convex/values").GenericId<"farms">;
    unitId: import("convex/values").GenericId<"units">;
}[]>>;
/**
 * W-47: the shopper has seen their saved items, so "Back in stock" tags reset
 * next time. The page calls this after showing the tags.
 */
export declare const markSeen: import("convex/server").RegisteredMutation<"public", {}, Promise<void>>;
/**
 * W-47 "Notify me": one email (and push) when this item can be bought again.
 * Saves the item if it isn't saved yet. Returns the switch's new state.
 */
export declare const setNotify: import("convex/server").RegisteredMutation<"public", {
    listingId: import("convex/values").GenericId<"listings">;
    on: boolean;
}, Promise<{
    notify: boolean;
    saved: boolean;
}>>;
/**
 * Scheduled by lib/restock when a listing can be bought again: tells everyone
 * who asked ("back_in_stock": push and email, per their preferences), once.
 */
export declare const notifyBackInStock: import("convex/server").RegisteredMutation<"internal", {
    listingId: import("convex/values").GenericId<"listings">;
}, Promise<{
    notified: number;
}>>;
