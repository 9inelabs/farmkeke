// Report and block (App Store guideline 1.2 for user-generated content).
// - Anyone signed in can report a chat message from the other side of their
//   order, or a farm review they can see. Staff are told straight away and
//   handle it on Admin, Reports (admin/reports.ts): remove the message, hide
//   the review, or dismiss.
// - Either side of an order can block the other from the order chat. A block
//   closes every chat between the two, both ways, until the blocker unblocks.
//   It doesn't stop the order: the farm still delivers and the shopper can
//   still review. Staff are told about every block so they can look into it.
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { mutation, type MutationCtx } from "./_generated/server";
import { partyOf } from "./chat";
import { requireUser } from "./lib/auth";
import { notifyStaff } from "./lib/notify";
import { hitLimit } from "./lib/rateLimit";

const reasonArg = v.union(v.literal("abuse"), v.literal("spam"), v.literal("scam"), v.literal("inappropriate"), v.literal("other"));
type Reason = Doc<"contentReports">["reason"];

const REASON_LABEL: Record<Reason, string> = {
  abuse: "Abusive or threatening",
  spam: "Spam",
  scam: "Scam or asking to pay outside Farmkeke",
  inappropriate: "Offensive or inappropriate",
  blocked: "Blocked",
  other: "Something else",
};

const MAX_DETAILS = 500;
// Reports and blocks per person per hour
const LIMIT = 20;
const HOUR = 3_600_000;

function cleanDetails(details: string | undefined) {
  const d = details?.trim() || undefined;
  if (d !== undefined && d.length > MAX_DETAILS) throw new ConvexError({ code: "DETAILS_TOO_LONG", max: MAX_DETAILS });
  return d;
}

async function viewerFarmId(ctx: MutationCtx, user: Doc<"users">) {
  if (user.isAnonymous) return null;
  const farm = await ctx.db
    .query("farms")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .unique();
  return farm?._id ?? null;
}

/** Files the report, unless this person already has one open about the same thing. */
async function fileReport(
  ctx: MutationCtx,
  report: Omit<Doc<"contentReports">, "_id" | "_creationTime" | "status">,
  alert: { title: string; body: string },
) {
  const existing = await ctx.db
    .query("contentReports")
    .withIndex("by_reporterId_and_targetKey", (q) => q.eq("reporterId", report.reporterId).eq("targetKey", report.targetKey))
    .collect();
  const open = existing.find((r) => r.status === "open");
  if (open !== undefined) return { reportId: open._id, already: true };
  const reportId = await ctx.db.insert("contentReports", { ...report, status: "open" });
  await notifyStaff(ctx, { kind: "content_report", ...alert, href: "/admin/reports", orderId: report.orderId }, "support.manage");
  return { reportId, already: false };
}

export const reportMessage = mutation({
  args: { messageId: v.id("messages"), reason: reasonArg, details: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const message = await ctx.db.get("messages", args.messageId);
    if (message === null) throw new ConvexError({ code: "NOT_FOUND" });
    const order = await ctx.db.get("orders", message.orderId);
    if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
    const side = await partyOf(ctx, order, user);
    if (side === null) throw new ConvexError({ code: "NOT_FOUND" });
    // Only the other side's messages: not your own, not Farmkeke's
    if (message.side === side || message.side === "staff") throw new ConvexError({ code: "CANNOT_REPORT" });
    const details = cleanDetails(args.details);
    await hitLimit(ctx, `report:${user._id}`, LIMIT, HOUR);
    const snapshot = [message.body, message.photoIds.length > 0 ? `(${message.photoIds.length} photo${message.photoIds.length === 1 ? "" : "s"})` : ""]
      .filter(Boolean)
      .join(" ");
    const farm = await ctx.db.get("farms", order.farmId);
    return await fileReport(
      ctx,
      {
        kind: "message",
        reporterId: user._id,
        reporterSide: side,
        targetKey: `message:${message._id}`,
        messageId: message._id,
        orderId: order._id,
        farmId: order.farmId,
        reportedUserId: message.senderId,
        reason: args.reason,
        details,
        snapshot: snapshot.slice(0, 2000),
      },
      {
        title: `Message reported on order ${order.number}`,
        body: `${side === "shop" ? "The shopper" : (farm?.name ?? "The farm")} reported a message: ${REASON_LABEL[args.reason]}.`,
      },
    );
  },
});

export const reportReview = mutation({
  args: { reviewId: v.id("reviews"), reason: reasonArg, details: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const review = await ctx.db.get("reviews", args.reviewId);
    if (review === null || review.hidden === true) throw new ConvexError({ code: "NOT_FOUND" });
    if (review.userId === user._id) throw new ConvexError({ code: "CANNOT_REPORT" });
    const details = cleanDetails(args.details);
    await hitLimit(ctx, `report:${user._id}`, LIMIT, HOUR);
    const farmId = await viewerFarmId(ctx, user);
    const farm = await ctx.db.get("farms", review.farmId);
    const snapshot = [`${review.rating}★`, review.tags.join(", "), review.comment ?? ""].filter(Boolean).join(" · ");
    return await fileReport(
      ctx,
      {
        kind: "review",
        reporterId: user._id,
        reporterSide: farmId === review.farmId ? "farm" : "shop",
        targetKey: `review:${review._id}`,
        reviewId: review._id,
        orderId: review.orderId,
        farmId: review.farmId,
        reportedUserId: review.userId,
        reason: args.reason,
        details,
        snapshot: snapshot.slice(0, 2000),
      },
      {
        title: `Review of ${farm?.name ?? "a farm"} reported`,
        body: `${farmId === review.farmId ? "The farm" : "A shopper"} reported a review: ${REASON_LABEL[args.reason]}.`,
      },
    );
  },
});

/** The order's other person: the farm's owner for the shopper, the shopper for the farm. */
async function otherPerson(ctx: MutationCtx, orderId: Id<"orders">, user: Doc<"users">) {
  const order = await ctx.db.get("orders", orderId);
  if (order === null) throw new ConvexError({ code: "NOT_FOUND" });
  const side = await partyOf(ctx, order, user);
  if (side === null) throw new ConvexError({ code: "NOT_FOUND" });
  const farm = await ctx.db.get("farms", order.farmId);
  if (farm === null) throw new ConvexError({ code: "NOT_FOUND" });
  const otherId = side === "shop" ? farm.userId : order.userId;
  if (otherId === user._id) throw new ConvexError({ code: "CANNOT_BLOCK" });
  return { order, farm, side, otherId };
}

/** Report the other person on the order, without blocking them. */
export const reportPerson = mutation({
  args: { orderId: v.id("orders"), reason: reasonArg, details: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const { order, farm, side, otherId } = await otherPerson(ctx, args.orderId, user);
    const details = cleanDetails(args.details);
    await hitLimit(ctx, `report:${user._id}`, LIMIT, HOUR);
    const who = side === "shop" ? farm.name : (order.contact.name.split(/\s+/)[0] ?? "the shopper");
    return await fileReport(
      ctx,
      {
        kind: "user",
        reporterId: user._id,
        reporterSide: side,
        targetKey: `user:${otherId}`,
        orderId: order._id,
        farmId: order.farmId,
        reportedUserId: otherId,
        reason: args.reason,
        details,
        snapshot: `Reported ${side === "shop" ? "the farm" : "the shopper"} (${who}) on order ${order.number}.`,
      },
      {
        title: `${side === "shop" ? `A shopper reported ${farm.name}` : `${farm.name} reported a shopper`} on order ${order.number}`,
        body: `Reason: ${REASON_LABEL[args.reason]}.`,
      },
    );
  },
});

export const block = mutation({
  args: { orderId: v.id("orders"), reason: v.optional(reasonArg), details: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const { order, farm, side, otherId } = await otherPerson(ctx, args.orderId, user);
    const details = cleanDetails(args.details);
    const existing = await ctx.db
      .query("userBlocks")
      .withIndex("by_blockerId_and_blockedUserId", (q) => q.eq("blockerId", user._id).eq("blockedUserId", otherId))
      .unique();
    if (existing !== null) return null;
    await hitLimit(ctx, `report:${user._id}`, LIMIT, HOUR);
    await ctx.db.insert("userBlocks", { blockerId: user._id, blockedUserId: otherId });
    const who = side === "shop" ? farm.name : (order.contact.name.split(/\s+/)[0] ?? "the shopper");
    await fileReport(
      ctx,
      {
        kind: "user",
        reporterId: user._id,
        reporterSide: side,
        targetKey: `user:${otherId}`,
        orderId: order._id,
        farmId: order.farmId,
        reportedUserId: otherId,
        reason: args.reason ?? "blocked",
        details,
        snapshot: `Blocked ${side === "shop" ? "the farm" : "the shopper"} (${who}) from the chat on order ${order.number}.`,
      },
      {
        title: `${side === "shop" ? "A shopper blocked a farm" : `${farm.name} blocked a shopper`} on order ${order.number}`,
        body: args.reason ? `Reason: ${REASON_LABEL[args.reason]}.` : "Check the chat for anything that needs action.",
      },
    );
    return null;
  },
});

export const unblock = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const { otherId } = await otherPerson(ctx, args.orderId, user);
    const existing = await ctx.db
      .query("userBlocks")
      .withIndex("by_blockerId_and_blockedUserId", (q) => q.eq("blockerId", user._id).eq("blockedUserId", otherId))
      .unique();
    if (existing !== null) await ctx.db.delete("userBlocks", existing._id);
    return null;
  },
});
