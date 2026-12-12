// Chat blocks (moderation.ts): a block by either person closes the order chat
// both ways. Ordering, deliveries and reviews carry on as normal.
import type { Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

async function blocked(ctx: QueryCtx, blockerId: Id<"users">, blockedUserId: Id<"users">) {
  const row = await ctx.db
    .query("userBlocks")
    .withIndex("by_blockerId_and_blockedUserId", (q) => q.eq("blockerId", blockerId).eq("blockedUserId", blockedUserId))
    .unique();
  return row !== null;
}

/** Whether me blocked them, and whether they blocked me. */
export async function blockBetween(ctx: QueryCtx, me: Id<"users">, them: Id<"users">) {
  if (me === them) return { byMe: false, byThem: false };
  const [byMe, byThem] = await Promise.all([blocked(ctx, me, them), blocked(ctx, them, me)]);
  return { byMe, byThem };
}
