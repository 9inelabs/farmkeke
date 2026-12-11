import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
/** The link to a user's uploaded profile photo, or null when they have none. */
export declare function photoUrlOf(ctx: QueryCtx, user: Doc<"users"> | null): Promise<string | null>;
/** The same, looked up by id (chat rows show the shopper's photo to the farm). */
export declare function photoUrlOfUser(ctx: QueryCtx, userId: Id<"users">): Promise<string | null>;
