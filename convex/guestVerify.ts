// Audit SEC-06 (9 Dec 2026): a guest's delivery order reaches the farm only
// once the guest confirms their phone (code by text) or email (code by
// email). Guests are free to create, so without this a script could flood
// farms with fake unpaid orders. The orders wait as "awaiting_verification"
// (farms never see that status); a right code sends them to their farms,
// and the guest's later delivery orders go straight through
// (users.contactVerifiedAt). Unconfirmed orders expire after a day
// (orders/system.expireUnanswered). Codes use phoneCodes under the key
// "checkout:<id>", hashed, for 10 minutes and 5 tries.
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { action, internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { getViewer, requireUser } from "./lib/auth";
import { codeHash } from "./lib/codeHash";
import { sendEmail } from "./lib/email";
import { orderCodeEmail } from "./lib/emails";
import { SYSTEM, transition } from "./lib/orders";
import { hitLimit } from "./lib/rateLimit";
import { sendToFarm } from "./lib/sendToFarm";
import { sendSms, smsConfigured } from "./lib/sms";

const CODE_TTL_MS = 10 * 60_000;
const MAX_TRIES = 5;
const HOUR = 3_600_000;
const keyFor = (checkoutId: Id<"checkouts">) => `checkout:${checkoutId}`;

/** The caller's checkout and its orders still waiting for the code. */
async function waitingCheckout(ctx: QueryCtx | MutationCtx, checkoutId: Id<"checkouts">) {
  const user = await requireUser(ctx);
  const checkout = await ctx.db.get("checkouts", checkoutId);
  if (checkout === null || checkout.userId !== user._id) throw new ConvexError({ code: "NOT_FOUND" });
  const orders = (
    await ctx.db
      .query("orders")
      .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkoutId))
      .take(20)
  ).filter((o) => o.status === "awaiting_verification");
  return { user, checkout, orders };
}

const maskPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  const local = d.startsWith("234") ? `0${d.slice(3)}` : d;
  return local.length === 11 ? `${local.slice(0, 4)} *** ${local.slice(7)}` : "your phone";
};
const maskEmail = (e: string) => {
  const [name, domain] = e.split("@");
  return name && domain ? `${name.slice(0, 2)}${"•".repeat(Math.max(1, Math.min(5, name.length - 2)))}@${domain}` : "your email";
};

/**
 * What the confirm step shows: whether it's needed, and where codes can go.
 * null when the checkout isn't the caller's (never throws, so the
 * order-placed screen keeps working after a guest becomes an account).
 */
export const status = query({
  args: { checkoutId: v.id("checkouts") },
  handler: async (ctx, args) => {
    const user = await getViewer(ctx);
    const owned = await ctx.db.get("checkouts", args.checkoutId);
    if (user === null || owned === null || owned.userId !== user._id) return null;
    const { checkout, orders } = await waitingCheckout(ctx, args.checkoutId);
    return {
      needed: orders.length > 0,
      phone: maskPhone(checkout.contact.phone),
      email: checkout.contact.email ? maskEmail(checkout.contact.email) : null,
      textAvailable: smsConfigured(),
    };
  },
});

/** Stores a fresh code for the checkout, within the limits. Returns where to send it. */
export const issue = internalMutation({
  args: { checkoutId: v.id("checkouts"), codeHash: v.string(), by: v.union(v.literal("sms"), v.literal("email")), device: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const { user, checkout, orders } = await waitingCheckout(ctx, args.checkoutId);
    if (orders.length === 0) throw new ConvexError({ code: "ALREADY_CONFIRMED" });
    if (args.by === "email" && !checkout.contact.email) throw new ConvexError({ code: "NO_EMAIL" });
    // The same kind of limits as sign-up codes (audit SEC-05)
    await hitLimit(ctx, `order-code:${args.checkoutId}`, 5, HOUR);
    await hitLimit(ctx, `order-code-session:${user._id}`, 8, HOUR);
    const device = args.device?.trim().slice(0, 64);
    if (device) await hitLimit(ctx, `order-code-device:${device}`, 8, HOUR);
    if (args.by === "sms") await hitLimit(ctx, "order-code:sms-all", 300, HOUR);
    const key = keyFor(args.checkoutId);
    for (const row of await ctx.db.query("phoneCodes").withIndex("by_phone", (q) => q.eq("phone", key)).take(10)) {
      await ctx.db.delete("phoneCodes", row._id);
    }
    await ctx.db.insert("phoneCodes", { phone: key, codeHash: args.codeHash, expiresAt: Date.now() + CODE_TTL_MS, attempts: 0 });
    return { phone: checkout.contact.phone, email: checkout.contact.email ?? null, reference: checkout.reference, userId: user._id };
  },
});

function sixDigits() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(n[0]! % 1_000_000).padStart(6, "0");
}

/** Sends the guest a code by text or email. */
export const sendCode = action({
  args: { checkoutId: v.id("checkouts"), by: v.union(v.literal("sms"), v.literal("email")), device: v.optional(v.string()) },
  handler: async (ctx, args): Promise<null> => {
    if (args.by === "sms" && !smsConfigured()) throw new ConvexError({ code: "SMS_UNAVAILABLE" });
    const code = sixDigits();
    const to: { phone: string; email: string | null; reference: string; userId: Id<"users"> } = await ctx.runMutation(
      internal.guestVerify.issue,
      { checkoutId: args.checkoutId, codeHash: await codeHash(code, keyFor(args.checkoutId)), by: args.by, device: args.device },
    );
    if (args.by === "email") {
      await sendEmail(orderCodeEmail(to.email!, code, to.reference));
      return null;
    }
    const sent = await sendSms(to.phone, `Your Farmkeke code is ${code}. Enter it to send your order to the farm. It expires in 10 minutes.`);
    await ctx.runMutation(internal.notifications.store.logSms, {
      to: to.phone,
      body: "Guest order code (hidden)",
      kind: "code",
      channel: "sms",
      userId: to.userId,
      provider: "termii",
      ...(sent.status === "sent" ? { status: "sent" as const, providerReference: sent.reference } : { status: "failed" as const, error: sent.error }),
    });
    if (sent.status === "failed") throw new ConvexError({ code: "SMS_FAILED" });
    return null;
  },
});

/** Checks the code. A right one sends the checkout's orders to their farms. */
export const confirm = mutation({
  args: { checkoutId: v.id("checkouts"), code: v.string() },
  handler: async (ctx, args) => {
    const { user, orders } = await waitingCheckout(ctx, args.checkoutId);
    if (orders.length === 0) return { sent: 0 };
    const key = keyFor(args.checkoutId);
    const row = await ctx.db.query("phoneCodes").withIndex("by_phone", (q) => q.eq("phone", key)).first();
    if (row === null || row.expiresAt < Date.now()) throw new ConvexError({ code: "CODE_EXPIRED" });
    if (row.attempts >= MAX_TRIES) throw new ConvexError({ code: "TOO_MANY_ATTEMPTS" });
    if ((await codeHash(args.code.trim(), key)) !== row.codeHash) {
      await ctx.db.patch("phoneCodes", row._id, { attempts: row.attempts + 1 });
      throw new ConvexError({ code: "INVALID_CODE", attemptsLeft: Math.max(0, MAX_TRIES - row.attempts - 1) });
    }
    await ctx.db.delete("phoneCodes", row._id);
    await ctx.db.patch("users", user._id, { contactVerifiedAt: Date.now() });
    for (const order of orders) await release(ctx, order);
    return { sent: orders.length };
  },
});

async function release(ctx: MutationCtx, order: Doc<"orders">) {
  const placed = await transition(ctx, order, "placed", SYSTEM, {}, "The shopper confirmed their contact");
  const farm = await ctx.db.get("farms", order.farmId);
  await sendToFarm(ctx, placed, farm?.name ?? "the farm");
}
