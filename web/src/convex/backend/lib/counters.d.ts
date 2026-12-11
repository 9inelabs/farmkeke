import type { MutationCtx } from "../_generated/server";
/** Next value of a named counter, starting at `start`. Transactional. */
export declare function nextCounter(ctx: MutationCtx, name: string, start: number): Promise<number>;
