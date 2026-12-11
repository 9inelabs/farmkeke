import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
/**
 * Accepts an uploaded file only if it's a photo under 10 MB, and records it
 * as used (fileClaims) so the daily clean-up keeps it.
 *
 * A file that fails is refused with an error. The error undoes everything
 * the mutation did, including any delete, so a refused file isn't removed
 * here: it stays unclaimed and the daily clean-up deletes it (audit SEC-07).
 * Every mutation that attaches an uploaded file to a record must call this
 * (or claimFile), or the clean-up will delete the file after a day.
 */
export declare function validateImageUpload(ctx: MutationCtx, storageId: Id<"_storage">): Promise<void>;
/** Records an uploaded file as attached to something, so the clean-up keeps it (audit SEC-08). */
export declare function claimFile(ctx: MutationCtx, storageId: Id<"_storage">): Promise<void>;
