import { ConvexError } from "convex/values";
import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// Photo formats only. SVG is left out on purpose: it's a document that can
// carry scripts, and the storage link would open it in a browser.
const IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic", "image/heif", "image/gif"]);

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
export async function validateImageUpload(ctx: MutationCtx, storageId: Id<"_storage">) {
  const meta = await ctx.db.system.get("_storage", storageId);
  if (meta === null) throw new ConvexError({ code: "UPLOAD_MISSING" });
  const isImage = IMAGE_TYPES.has((meta.contentType ?? "").toLowerCase().split(";")[0]!.trim());
  if (!isImage || meta.size > MAX_IMAGE_BYTES) {
    throw new ConvexError({ code: isImage ? "UPLOAD_TOO_LARGE" : "UPLOAD_NOT_IMAGE" });
  }
  await claimFile(ctx, storageId);
}

/** Records an uploaded file as attached to something, so the clean-up keeps it (audit SEC-08). */
export async function claimFile(ctx: MutationCtx, storageId: Id<"_storage">) {
  const claimed = await ctx.db
    .query("fileClaims")
    .withIndex("by_storageId", (q) => q.eq("storageId", storageId))
    .first();
  if (claimed === null) await ctx.db.insert("fileClaims", { storageId, claimedAt: Date.now() });
}
