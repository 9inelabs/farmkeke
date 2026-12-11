import type { Doc } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
export declare function sendToFarm(ctx: MutationCtx, order: Doc<"orders">, farmName: string): Promise<void>;
