import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
type StockFields = Pick<Doc<"listings">, "units" | "status" | "deletedAt">;
/** A shopper can buy it: live, not removed, some stock left. */
export declare const isBuyable: (l: StockFields) => boolean;
export declare function noteStockChange(ctx: MutationCtx, listing: Doc<"listings">, before: StockFields, after: StockFields): Promise<void>;
export {};
