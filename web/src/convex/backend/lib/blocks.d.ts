import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
/** Whether me blocked them, and whether they blocked me. */
export declare function blockBetween(ctx: QueryCtx, me: Id<"users">, them: Id<"users">): Promise<{
    byMe: boolean;
    byThem: boolean;
}>;
