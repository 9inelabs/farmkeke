// Reports of chat messages, reviews and people (moderation.ts). Staff with
// support.view see the queue; support.manage can act: remove the message,
// hide the review, or close the report. The person who reported is told it
// was looked at. Every action is in the audit log.
import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { writeAudit } from "../lib/audit";
import { requireStaff } from "../lib/auth";
import { notify } from "../lib/notify";

const statusArg = v.union(v.literal("open"), v.literal("actioned"), v.literal("dismissed"));

async function reportView(ctx: QueryCtx, r: Doc<"contentReports">) {
  const [reporter, reported, order, farm, message, review, handler] = await Promise.all([
    ctx.db.get("users", r.reporterId),
    r.reportedUserId ? ctx.db.get("users", r.reportedUserId) : null,
    r.orderId ? ctx.db.get("orders", r.orderId) : null,
    r.farmId ? ctx.db.get("farms", r.farmId) : null,
    r.messageId ? ctx.db.get("messages", r.messageId) : null,
    r.reviewId ? ctx.db.get("reviews", r.reviewId) : null,
    r.handledById ? ctx.db.get("users", r.handledById) : null,
  ]);
  // Who wrote it: the farm when the reported person owns the order's farm
  const reportedIsFarm = farm !== null && r.reportedUserId === farm.userId;
  return {
    _id: r._id,
    kind: r.kind,
    reason: r.reason,
    details: r.details ?? null,
    snapshot: r.snapshot ?? null,
    status: r.status,
    outcome: r.outcome ?? null,
    createdAt: r._creationTime,
    handledAt: r.handledAt ?? null,
    handledBy: handler === null ? null : (handler.name ?? handler.email ?? "Staff"),
    reporter: {
      side: r.reporterSide,
      name: r.reporterSide === "farm" ? (farm?.name ?? reporter?.name ?? "Farm") : (reporter?.name ?? order?.contact.name ?? "Shopper"),
    },
    reported: {
      userId: r.reportedUserId ?? null,
      isFarm: reportedIsFarm,
      name: reportedIsFarm ? (farm?.name ?? "Farm") : (reported?.name ?? order?.contact.name ?? "Shopper"),
      blocked: reported?.blockedAt !== undefined,
    },
    order: order === null ? null : { _id: order._id, number: order.number },
    farm: farm === null ? null : { _id: farm._id, name: farm.name },
    // The thing as it is now
    messageRemoved: message === null ? null : message.removedAt !== undefined,
    reviewHidden: review === null ? null : review.hidden === true,
  };
}

export const list = query({
  args: { paginationOpts: paginationOptsValidator, status: statusArg },
  handler: async (ctx, args) => {
    await requireStaff(ctx, "support.view");
    const result = await ctx.db
      .query("contentReports")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order(args.status === "open" ? "asc" : "desc")
      .paginate(args.paginationOpts);
    return { ...result, page: await Promise.all(result.page.map((r) => reportView(ctx, r))) };
  },
});

/** Sidebar badge: open reports (up to 99). */
export const openCount = query({
  args: {},
  handler: async (ctx) => {
    await requireStaff(ctx, "support.view");
    const open = await ctx.db
      .query("contentReports")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .take(100);
    return Math.min(99, open.length);
  },
});

const OUTCOME = {
  remove_message: "Message removed",
  hide_review: "Review hidden",
  resolve: "Dealt with",
  dismiss: "No action needed",
} as const;

export const act = mutation({
  args: {
    reportId: v.id("contentReports"),
    action: v.union(v.literal("remove_message"), v.literal("hide_review"), v.literal("resolve"), v.literal("dismiss")),
    note: v.string(),
  },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "support.manage");
    const report = await ctx.db.get("contentReports", args.reportId);
    if (report === null) throw new ConvexError({ code: "NOT_FOUND" });
    if (report.status !== "open") throw new ConvexError({ code: "ALREADY_HANDLED" });
    const note = args.note.trim();
    if (note.length === 0) throw new ConvexError({ code: "NOTE_REQUIRED" });
    const now = Date.now();

    if (args.action === "remove_message") {
      const message = report.messageId ? await ctx.db.get("messages", report.messageId) : null;
      if (message === null) throw new ConvexError({ code: "NOT_FOUND" });
      await ctx.db.patch("messages", message._id, { removedAt: now });
      // Don't leave the removed words in the chat list's preview
      const c = await ctx.db.get("conversations", message.conversationId);
      const latest = await ctx.db
        .query("messages")
        .withIndex("by_conversationId", (q) => q.eq("conversationId", message.conversationId))
        .order("desc")
        .first();
      if (c !== null && latest?._id === message._id) await ctx.db.patch("conversations", c._id, { lastMessagePreview: "Message removed by Farmkeke" });
    } else if (args.action === "hide_review") {
      const review = report.reviewId ? await ctx.db.get("reviews", report.reviewId) : null;
      if (review === null) throw new ConvexError({ code: "NOT_FOUND" });
      await ctx.db.patch("reviews", review._id, { hidden: true });
    }

    const status = args.action === "dismiss" ? ("dismissed" as const) : ("actioned" as const);
    const outcome = `${OUTCOME[args.action]}: ${note}`;
    // Every open report about the same thing closes together
    const same = await ctx.db
      .query("contentReports")
      .withIndex("by_targetKey", (q) => q.eq("targetKey", report.targetKey))
      .collect();
    for (const r of same) {
      if (r.status !== "open") continue;
      await ctx.db.patch("contentReports", r._id, { status, outcome, handledById: staff._id, handledAt: now });
      await notify(ctx, {
        userId: r.reporterId,
        side: r.reporterSide,
        kind: "report_handled",
        title: "We've looked at your report",
        body:
          status === "actioned"
            ? "Thanks for telling us. We've taken action."
            : "Thanks for telling us. We checked and didn't find anything that breaks our rules.",
        // A review's order is the reviewer's, not necessarily the reporter's
        href:
          r.kind === "review"
            ? r.reporterSide === "farm"
              ? "/farm/reviews"
              : "/"
            : r.orderId
              ? r.reporterSide === "farm"
                ? `/farm-order/${r.orderId}/chat`
                : `/order/${r.orderId}/chat`
              : "/",
        ...(r.kind === "review" ? {} : { orderId: r.orderId }),
      });
    }
    await writeAudit(ctx, {
      actorId: staff._id,
      action: `report.${args.action}`,
      targetTable: "contentReports",
      targetId: report._id,
      reason: note,
      details: { kind: report.kind, target: report.targetKey, order: report.orderId ?? null },
    });
    return null;
  },
});

/** Puts back a removed message or a hidden review. */
export const restore = mutation({
  args: { reportId: v.id("contentReports"), note: v.string() },
  handler: async (ctx, args) => {
    const staff = await requireStaff(ctx, "support.manage");
    const report = await ctx.db.get("contentReports", args.reportId);
    if (report === null) throw new ConvexError({ code: "NOT_FOUND" });
    const note = args.note.trim();
    if (note.length === 0) throw new ConvexError({ code: "NOTE_REQUIRED" });
    if (report.messageId) {
      const message = await ctx.db.get("messages", report.messageId);
      if (message?.removedAt !== undefined) await ctx.db.patch("messages", message._id, { removedAt: undefined });
    } else if (report.reviewId) {
      const review = await ctx.db.get("reviews", report.reviewId);
      if (review?.hidden === true) await ctx.db.patch("reviews", review._id, { hidden: false });
    } else {
      throw new ConvexError({ code: "NOTHING_TO_RESTORE" });
    }
    await writeAudit(ctx, {
      actorId: staff._id,
      action: "report.restore",
      targetTable: "contentReports",
      targetId: report._id,
      reason: note,
      details: { kind: report.kind, target: report.targetKey },
    });
    return null;
  },
});
