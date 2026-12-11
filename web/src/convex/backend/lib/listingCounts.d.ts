import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
type Scope = "farm" | "category" | "subtype";
type ListingFields = Pick<Doc<"listings">, "farmId" | "status" | "categoryId" | "subtype" | "deletedAt">;
/** Shoppers can buy from the farm: active and not on holiday. */
export declare const farmIsOpen: (farm: Pick<Doc<"farms">, "status" | "holidayMode"> | null) => boolean;
/** A listing that shows in the shop when its farm is open. */
export declare const isShopListing: (l: Pick<Doc<"listings">, "status" | "deletedAt">) => boolean;
export declare const subtypeKey: (categoryId: Id<"categories">, subtype: string) => string;
/** Updates the counters for a listing that changed from `before` to `after` (null = didn't exist). */
export declare function syncListingCounts(ctx: MutationCtx, before: ListingFields | null, after: ListingFields | null): Promise<void>;
/** ctx.db.patch for listings, keeping the shop counters right. */
export declare function patchListing(ctx: MutationCtx, listing: Doc<"listings">, fields: Partial<Omit<Doc<"listings">, "_id" | "_creationTime">>): Promise<void>;
/** ctx.db.insert for listings, keeping the shop counters right. */
export declare function insertListing(ctx: MutationCtx, fields: Omit<Doc<"listings">, "_id" | "_creationTime">): Promise<import("convex/values").GenericId<"listings">>;
/**
 * A farm opened or closed for shoppers (suspended, reinstated, holiday mode):
 * its live listings join or leave the category and subtype counts.
 */
export declare function farmVisibilityChanged(ctx: MutationCtx, before: Doc<"farms">, after: Doc<"farms">): Promise<void>;
/** One counter's value (0 when it has never been set). */
export declare function readCount(ctx: QueryCtx, scope: Scope, key: string): Promise<number>;
export {};
