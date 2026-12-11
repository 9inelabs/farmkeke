import type { Id, TableNames } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
/** Records a sensitive staff action (A-90). A reason is always required. */
export declare function writeAudit(ctx: MutationCtx, entry: {
    actorId: Id<"users">;
    action: string;
    targetTable: TableNames;
    targetId: string;
    reason: string;
    details?: Record<string, unknown>;
}): Promise<void>;
