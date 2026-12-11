import type { MutationCtx } from "../_generated/server";
export declare function hitLimit(ctx: MutationCtx, key: string, max: number, windowMs: number): Promise<void>;
