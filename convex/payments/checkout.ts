// Paying for a checkout with Paystack (M-43 to M-46, W-24). One checkout =
// one Paystack transaction, split by Paystack between the farms and Farmkeke
// (lib/split.ts, 17 Nov 2026). Success arrives by webhook, by the return page,
// or by `verify`; `settleCharge` handles all three and is idempotent.
// Delivery bills can also be paid by anyone holding the bill's pay link
// (`payToken`), e.g. a guest paying from another phone.
import { ConvexError, v } from "convex/values";
import { internal } from "../_generated/api";
import type { Doc, Id } from "../_generated/dataModel";
import { action, env, internalMutation, mutation, query, type QueryCtx } from "../_generated/server";
import { getViewer, requireUser } from "../lib/auth";
import { assertPayable, canPay } from "../lib/bill";
import { ENDED, markCheckoutPaid, orderRow } from "../lib/orders";
import {
  chargeArgs,
  paymentEmail,
  paymentsLive,
  paystack,
  testStepOn,
  websiteUrl,
  type PaystackTransaction,
} from "../lib/paystack";
import { hitLimit } from "../lib/rateLimit";
import { ordersPaidBy, paystackSplit, planSplit } from "../lib/split";
import { paymentMethod } from "../schema";

const START_LIMIT = { max: 10, windowMs: 10 * 60_000 };

const cardArgs = v.object({
  authorizationCode: v.string(),
  brand: v.string(),
  last4: v.string(),
  expMonth: v.string(),
  expYear: v.string(),
  bank: v.optional(v.string()),
  reusable: v.boolean(),
  signature: v.optional(v.string()),
});

/** The pay page's view of a checkout (owner, or a pay-link holder for a bill). */
async function payView(ctx: QueryCtx, checkout: Doc<"checkouts">, isOwner: boolean, isGuest: boolean) {
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkout._id))
      .take(50);
    const last = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkout._id))
      .order("desc")
      .first();
    return {
      _id: checkout._id,
      reference: checkout.reference,
      status: checkout.status,
      fulfilment: checkout.fulfilment,
      itemsTotalKobo: checkout.itemsTotalKobo,
      deliveryFeeKobo: checkout.deliveryFeeKobo,
      totalKobo: checkout.totalKobo,
      paidAt: checkout.paidAt ?? null,
      // Someone else's bill: first name only, and no phone or email
      contact: isOwner ? checkout.contact : { name: checkout.contact.name.split(/\s+/)[0] ?? "", phone: "", email: undefined },
      // Cards are saved to the owner's account, never a pay-link holder's
      canSaveCard: isOwner && !isGuest,
      isOwner,
      // Delivery bill: when it was sent and when it must be paid by
      billedAt: checkout.billedAt ?? null,
      payBy: checkout.payBy ?? null,
      // The owner can share the pay link; others already have it
      payToken: isOwner ? (checkout.payToken ?? null) : null,
      abandonReason: checkout.abandonReason ?? null,
      lastAttempt:
        last === null
          ? null
          : {
              status: last.status,
              method: last.method ?? null,
              reason: last.failureReason ?? null,
              reference: last.reference,
              // Phase 5: W-27 "Card ending 4081", W-29 "Transfer started 10:41"
              channel: last.channel ?? null,
              cardBrand: last.cardBrand ?? null,
              cardLast4: last.cardLast4 ?? null,
              startedAt: last.startedAt ?? last._creationTime,
            },
      // A bill only covers the orders farms accepted
      orders: await Promise.all(
        orders
          .filter((o) => checkout.fulfilment !== "delivery" || checkout.status === "awaiting_bill" || !ENDED.includes(o.status) || o.escrow !== "none")
          .map((o) => orderRow(ctx, o)),
      ),
      payments: { live: paymentsLive(), testStep: testStepOn() },
    };
}

/** W-24 pay page: the checkout's state and its orders. Owner only. */
export const get = query({
  args: { checkoutId: v.string() },
  handler: async (ctx, args) => {
    const user = await getViewer(ctx);
    const id = ctx.db.normalizeId("checkouts", args.checkoutId);
    const checkout = id ? await ctx.db.get("checkouts", id) : null;
    if (user === null || checkout === null || checkout.userId !== user._id) return null;
    return await payView(ctx, checkout, true, user.isAnonymous === true);
  },
});

/** The delivery bill behind a pay link (farmkeke.com/pay/…), for whoever has the link. */
export const bill = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (args.token.length < 32) return null;
    const checkout = await ctx.db
      .query("checkouts")
      .withIndex("by_payToken", (q) => q.eq("payToken", args.token))
      .unique();
    if (checkout === null) return null;
    const user = await getViewer(ctx);
    const isOwner = user !== null && user._id === checkout.userId;
    return await payView(ctx, checkout, isOwner, user?.isAnonymous === true);
  },
});

/** Checks the caller owns the checkout and opens a payment attempt. */
export const beginAttempt = internalMutation({
  args: {
    checkoutId: v.id("checkouts"),
    method: paymentMethod,
    saveCard: v.optional(v.boolean()),
    savedCardId: v.optional(v.id("savedCards")),
    payToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    canPay(checkout, user._id, args.payToken);
    assertPayable(checkout);
    const isOwner = checkout.userId === user._id;
    await hitLimit(ctx, `pay:${user._id}`, START_LIMIT.max, START_LIMIT.windowMs);
    let authorizationCode: string | undefined;
    let savedCard: { brand: string; last4: string } | undefined;
    if (args.method === "saved_card") {
      const card = args.savedCardId ? await ctx.db.get("savedCards", args.savedCardId) : null;
      if (card === null || card.userId !== user._id) throw new ConvexError({ code: "CARD_NOT_FOUND" });
      authorizationCode = card.authorizationCode;
      savedCard = { brand: card.brand, last4: card.last4 };
    }
    const previous = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkout._id))
      .take(100);
    const reference = `${checkout.reference}-${previous.length + 1}`;
    const email = paymentEmail(checkout.contact.email ?? (user.isAnonymous ? undefined : user.email), checkout.contact.phone);
    // The bill covers the orders still to pay for: one cancelled since it went out comes off
    const due = await ordersPaidBy(ctx, checkout._id);
    if (due.length === 0) throw new ConvexError({ code: "CHECKOUT_EXPIRED" });
    const itemsTotalKobo = due.reduce((sum, o) => sum + o.itemsTotalKobo, 0);
    const deliveryFeeKobo = due.reduce((sum, o) => sum + o.deliveryFeeKobo, 0);
    if (itemsTotalKobo + deliveryFeeKobo !== checkout.totalKobo) {
      await ctx.db.patch("checkouts", checkout._id, { itemsTotalKobo, deliveryFeeKobo, totalKobo: itemsTotalKobo + deliveryFeeKobo });
      checkout.totalKobo = itemsTotalKobo + deliveryFeeKobo;
    }
    // Each farm's share goes to its Paystack subaccount; a farm without one can't be paid yet
    const split = await planSplit(ctx, checkout._id);
    const notReady = split.filter((p) => p.subaccount === undefined && p.shareKobo > 0);
    if (paymentsLive() && notReady.length > 0) {
      for (const p of notReady) await ctx.scheduler.runAfter(0, internal.payments.subaccounts.sync, { farmId: p.farmId });
      throw new ConvexError({ code: "FARM_NOT_READY", message: "A farm in this order isn't ready to receive payments yet. Try again in a few minutes." });
    }
    await ctx.db.insert("paymentAttempts", {
      checkoutId: checkout._id,
      userId: user._id,
      reference,
      provider: "paystack",
      method: args.method,
      status: "started",
      amountKobo: checkout.totalKobo,
      currency: "NGN",
      email,
      // Guests can't keep cards (no account to keep them on); nor can someone paying another person's bill
      saveCard: args.saveCard === true && !user.isAnonymous && isOwner ? true : undefined,
      savedCardId: args.savedCardId,
      startedAt: Date.now(),
      // A saved card is known before Paystack answers (W-27 "Card ending 4081")
      cardBrand: savedCard?.brand,
      cardLast4: savedCard?.last4,
      split,
    });
    return {
      reference,
      amountKobo: checkout.totalKobo,
      email,
      authorizationCode,
      checkoutReference: checkout.reference,
      split: paystackSplit(split, `Farmkeke ${reference}`),
    };
  },
});

/** Records the Paystack split made for an attempt. */
export const attemptSplit = internalMutation({
  args: { reference: v.string(), splitCode: v.string() },
  handler: async (ctx, args) => {
    const attempt = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .unique();
    if (attempt !== null) await ctx.db.patch("paymentAttempts", attempt._id, { splitCode: args.splitCode });
  },
});

/** Records the Paystack page we opened. */
export const attemptOpened = internalMutation({
  args: { reference: v.string(), authorizationUrl: v.string() },
  handler: async (ctx, args) => {
    const attempt = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .unique();
    if (attempt === null || attempt.status !== "started") return;
    await ctx.db.patch("paymentAttempts", attempt._id, { status: "opened", authorizationUrl: args.authorizationUrl });
  },
});

/** M-43 Pay: opens a Paystack payment (or charges a saved card). */
export const start = action({
  args: {
    checkoutId: v.id("checkouts"),
    method: paymentMethod,
    saveCard: v.optional(v.boolean()),
    savedCardId: v.optional(v.id("savedCards")),
    // Where Paystack sends the shopper back; the website by default
    returnTo: v.optional(v.union(v.literal("web"), v.literal("app"))),
    // Paying a delivery bill through its pay link
    payToken: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ accessCode: string; authorizationUrl: string; reference: string }> => {
    if (!paymentsLive()) throw new ConvexError({ code: "PAYMENTS_NOT_LIVE" });
    const { returnTo, ...attemptArgs } = args;
    const begun: {
      reference: string;
      amountKobo: number;
      email: string;
      authorizationCode?: string;
      checkoutReference: string;
      split: Record<string, unknown> | null;
    } = await ctx.runMutation(internal.payments.checkout.beginAttempt, attemptArgs);
    const metadata = { checkoutId: args.checkoutId, checkoutReference: begun.checkoutReference };

    // The split: each farm's share to its subaccount, the rest to Farmkeke
    let splitCode: string | undefined;
    if (begun.split !== null) {
      const made = await paystack<{ split_code: string }>("/split", { body: begun.split });
      if (!made.ok) {
        console.error(`Paystack refused the split for payment ${begun.reference}: ${made.message}`);
        await ctx.runMutation(internal.payments.checkout.settleCharge, { reference: begun.reference, status: "failed", reason: `split: ${made.message}` });
        throw new ConvexError({ code: "PAYMENT_START_FAILED", message: "We couldn't open the payment. Try again." });
      }
      splitCode = made.data.split_code;
      await ctx.runMutation(internal.payments.checkout.attemptSplit, { reference: begun.reference, splitCode });
    }

    if (args.method === "saved_card") {
      const charged = await paystack<PaystackTransaction>("/transaction/charge_authorization", {
        body: {
          email: begun.email,
          amount: begun.amountKobo,
          currency: "NGN",
          authorization_code: begun.authorizationCode,
          reference: begun.reference,
          ...(splitCode ? { split_code: splitCode } : {}),
          metadata,
        },
      });
      await ctx.runMutation(
        internal.payments.checkout.settleCharge,
        charged.ok
          ? chargeArgs(charged.data)
          : { reference: begun.reference, status: "failed", reason: charged.message },
      );
      return { accessCode: "", authorizationUrl: "", reference: begun.reference };
    }

    const callbackUrl =
      returnTo === "app"
        ? `${env.CONVEX_SITE_URL}/paystack/return?checkoutId=${args.checkoutId}${args.payToken ? `&payToken=${encodeURIComponent(args.payToken)}` : ""}`
        : args.payToken
          ? `${websiteUrl()}/pay/${encodeURIComponent(args.payToken)}`
          : `${websiteUrl()}/checkout/pay/${args.checkoutId}`;
    const channels = args.method === "card" ? ["card"] : args.method === "bank_transfer" ? ["bank_transfer"] : ["ussd"];
    const initialize = (only?: string[]) =>
      paystack<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
        body: {
          email: begun.email,
          amount: begun.amountKobo,
          currency: "NGN",
          reference: begun.reference,
          callback_url: callbackUrl,
          ...(only ? { channels: only } : {}),
          ...(splitCode ? { split_code: splitCode } : {}),
          metadata: { ...metadata, cancel_action: callbackUrl },
        },
      });
    let opened = await initialize(channels);
    if (!opened.ok) {
      // Paystack refuses a payment limited to a method the business hasn't
      // switched on (bank transfer and USSD need turning on in Paystack, 12 Dec
      // 2026). Rather than stop the shopper, open it once more with every
      // method the account accepts; Paystack's page lets them pick one. A
      // refused payment creates nothing at Paystack, so the reference is free.
      console.warn(`Paystack refused a ${args.method} payment ${begun.reference}: ${opened.message}`);
      const firstReason = opened.message;
      opened = await initialize();
      if (!opened.ok) {
        console.error(`Paystack refused payment ${begun.reference} with any method: ${opened.message}`);
        await ctx.runMutation(internal.payments.checkout.settleCharge, {
          reference: begun.reference,
          status: "failed",
          reason: opened.message === firstReason ? opened.message : `${args.method}: ${firstReason}; any method: ${opened.message}`,
        });
        throw new ConvexError({ code: "PAYMENT_START_FAILED", message: "We couldn't open the payment. Try again." });
      }
    }
    await ctx.runMutation(internal.payments.checkout.attemptOpened, {
      reference: begun.reference,
      authorizationUrl: opened.data.authorization_url,
    });
    return {
      accessCode: opened.data.access_code,
      authorizationUrl: opened.data.authorization_url,
      reference: begun.reference,
    };
  },
});

/** The caller's checkout state and its attempts still waiting for an answer. */
export const openAttempts = internalMutation({
  args: { checkoutId: v.id("checkouts"), payToken: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    canPay(checkout, user._id, args.payToken);
    const attempts = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_checkoutId", (q) => q.eq("checkoutId", checkout._id))
      .order("desc")
      .take(10);
    return {
      status: checkout.status,
      references: attempts
        .filter((a) => a.provider === "paystack" && (a.status === "started" || a.status === "opened"))
        .map((a) => a.reference),
    };
  },
});

/**
 * M-44 and M-46: asks Paystack about open attempts. Paystack reports a page
 * nobody has finished yet as "abandoned", so that never settles here (an
 * expired checkout abandons its attempts). With `open` (the app checking
 * while the Paystack page is still showing) only a success counts, as a
 * declined card can still be retried on that page.
 */
export const verify = action({
  args: { checkoutId: v.id("checkouts"), payToken: v.optional(v.string()), open: v.optional(v.boolean()) },
  handler: async (ctx, args): Promise<{ status: string; paid: boolean }> => {
    const open: { status: string; references: string[] } = await ctx.runMutation(
      internal.payments.checkout.openAttempts,
      { checkoutId: args.checkoutId, payToken: args.payToken },
    );
    let status = open.status;
    if (status === "awaiting_payment" && paymentsLive()) {
      for (const reference of open.references) {
        const tx = await paystack<PaystackTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
        if (!tx.ok) continue;
        // Still on the payment page: leave it open.
        if (!(args.open ? ["success"] : ["success", "failed", "reversed"]).includes(tx.data.status)) continue;
        const settled: { checkoutStatus: string | null } = await ctx.runMutation(
          internal.payments.checkout.settleCharge,
          chargeArgs(tx.data),
        );
        if (settled.checkoutStatus) status = settled.checkoutStatus;
        if (status === "paid") break;
      }
    }
    return { status, paid: status === "paid" };
  },
});

/**
 * One Paystack answer for one attempt (webhook, return page, verify, saved card).
 * Idempotent. A payment we can't apply becomes a mismatch for staff (A-65).
 */
export const settleCharge = internalMutation({
  args: {
    reference: v.string(),
    status: v.string(),
    amountKobo: v.optional(v.number()),
    currency: v.optional(v.string()),
    channel: v.optional(v.string()),
    email: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    reason: v.optional(v.string()),
    card: v.optional(cardArgs),
    // Phase 5: the card's brand and last 4 digits, also for failed payments
    cardBrand: v.optional(v.string()),
    cardLast4: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ outcome: string; checkoutStatus: string | null }> => {
    const attempt = await ctx.db
      .query("paymentAttempts")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .unique();
    if (attempt === null) {
      if (args.status === "success") {
        const seen = await ctx.db
          .query("unmatchedPaymentEvents")
          .withIndex("by_reference", (q) => q.eq("reference", args.reference))
          .first();
        if (seen === null) {
          await ctx.db.insert("unmatchedPaymentEvents", {
            event: "charge.success",
            reference: args.reference,
            amountKobo: args.amountKobo,
            status: args.status,
          });
        }
      }
      return { outcome: "unmatched", checkoutStatus: null };
    }
    const checkout = await ctx.db.get("checkouts", attempt.checkoutId);
    const checkoutStatus = checkout?.status ?? null;
    if (attempt.status === "success" || attempt.status === "mismatch") return { outcome: "duplicate", checkoutStatus };

    if (args.status !== "success") {
      if (["failed", "abandoned", "reversed"].includes(args.status)) {
        await ctx.db.patch("paymentAttempts", attempt._id, {
          status: args.status === "abandoned" ? "abandoned" : "failed",
          failureReason: args.reason ?? args.status,
          channel: args.channel,
          ...(args.cardLast4 ? { cardLast4: args.cardLast4, cardBrand: args.cardBrand } : {}),
        });
        return { outcome: "failed", checkoutStatus };
      }
      return { outcome: "pending", checkoutStatus };
    }

    const paidAt = args.paidAt ?? Date.now();
    const card = args.card;
    const paid = {
      paidAmountKobo: args.amountKobo,
      paidAt,
      channel: args.channel,
      cardBrand: card?.brand ?? args.cardBrand ?? attempt.cardBrand,
      cardLast4: card?.last4 ?? args.cardLast4 ?? attempt.cardLast4,
    };
    const amountOk = args.amountKobo === attempt.amountKobo && (args.currency ?? "NGN") === "NGN";
    if (checkout === null || checkout.status !== "awaiting_payment" || !amountOk) {
      await ctx.db.patch("paymentAttempts", attempt._id, {
        ...paid,
        status: "mismatch",
        failureReason: !amountOk ? "amount_mismatch" : `checkout_${checkout?.status ?? "missing"}`,
      });
      return { outcome: "mismatch", checkoutStatus };
    }
    await ctx.db.patch("paymentAttempts", attempt._id, { ...paid, status: "success" });
    await markCheckoutPaid(ctx, checkout._id, { provider: "paystack", reference: attempt.reference, paidAt }, attempt.split);

    if (attempt.saveCard && card?.reusable) {
      const existing = card.signature
        ? await ctx.db
            .query("savedCards")
            .withIndex("by_userId_and_signature", (q) => q.eq("userId", attempt.userId).eq("signature", card.signature))
            .first()
        : null;
      const fields = {
        authorizationCode: card.authorizationCode,
        email: args.email ?? attempt.email ?? "",
        brand: card.brand,
        last4: card.last4,
        expMonth: card.expMonth,
        expYear: card.expYear,
        bank: card.bank,
        signature: card.signature,
      };
      if (existing === null) await ctx.db.insert("savedCards", { userId: attempt.userId, ...fields });
      else await ctx.db.patch("savedCards", existing._id, fields);
    }
    return { outcome: "paid", checkoutStatus: "paid" };
  },
});

/** "Pay (test)": marks a checkout paid without Paystack. Only while the test step is on. */
export const markPaidTest = mutation({
  args: { checkoutId: v.id("checkouts"), payToken: v.optional(v.string()) },
  handler: async (ctx, args): Promise<{ checkoutId: Id<"checkouts">; reference: string }> => {
    if (!testStepOn()) throw new ConvexError({ code: "TEST_STEP_OFF" });
    const user = await requireUser(ctx);
    const checkout = await ctx.db.get("checkouts", args.checkoutId);
    canPay(checkout, user._id, args.payToken);
    assertPayable(checkout);
    const reference = `TEST-${checkout.reference}`;
    const paidAt = Date.now();
    await ctx.db.insert("paymentAttempts", {
      checkoutId: checkout._id,
      userId: user._id,
      reference,
      provider: "simulated",
      channel: "test",
      status: "success",
      amountKobo: checkout.totalKobo,
      currency: "NGN",
      paidAmountKobo: checkout.totalKobo,
      paidAt,
      startedAt: paidAt,
    });
    await markCheckoutPaid(ctx, checkout._id, { provider: "simulated", reference, paidAt });
    return { checkoutId: checkout._id, reference };
  },
});
