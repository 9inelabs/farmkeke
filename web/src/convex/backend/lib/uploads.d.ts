import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
/** Accepts an uploaded file only if it's a photo under 10 MB; deletes it otherwise. */
export declare function validateImageUpload(ctx: MutationCtx, storageId: Id<"_storage">): Promise<void>;
