// Report and block (App Store guideline 1.2): reporting chat messages and
// reviews, blocking in chat, and staff handling reports.
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { modules } from "./modules";
import { billDelivery, closeOrder, deliver, handOver, paidOrder, placeDelivery } from "./orderFlow";
import { grantStaff } from "./staff";

beforeEach(() => {
  vi.useFakeTimers();
  delete process.env.PAYSTACK_SECRET_KEY;
  delete process.env.AUTH_RESEND_KEY;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const hours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, opens: "07:00", closes: "19:00" }));
type T = ReturnType<typeof convexTest>;
type U = { id: any; sessionId: any };

async function seed(t: T) {
  return await t.run(async (ctx) => {
    const user = async (fields: Record<string, unknown>) => {
      const id = await ctx.db.insert("users", fields as any);
      const sessionId = await ctx.db.insert("authSessions", { userId: id, expirationTime: Date.now() + 1e10 });
      if (typeof fields.staffRole === "string") await grantStaff(ctx, { id, sessionId }, fields.staffRole);
      return { id, sessionId };
    };
    const guest = await user({ isAnonymous: true, contactVerifiedAt: 1 });
    const account = await user({ name: "Ada Obi", email: "ada@example.com" });
    const farmerA = await user({ name: "Farmer A", email: "a@example.com", phone: "+2348030000001" });
    const farmerB = await user({ name: "Farmer B", email: "b@example.com", phone: "+2348030000002" });
    const admin = await user({ name: "Sam Admin", email: "sam@example.com", staffRole: "super_admin" });
    const support = await user({ name: "Sue Support", email: "sue@example.com", staffRole: "support" });
    const unitId = await ctx.db.insert("units", { slug: "basket", singular: "basket", plural: "baskets", sortOrder: 1, retired: false });
    const areaId = await ctx.db.insert("serviceAreas", { state: "Imo", name: "New Owerri", lga: "Owerri North", deliveryFeeKobo: 100000, active: true, sortOrder: 1 });
    const pointId = await ctx.db.insert("pickupPoints", { name: "Point", address: "Douglas Rd", state: "Imo", lga: "Owerri Municipal", latitude: 5.48, longitude: 7.03, hours, phone: "+2348035550144", collectWithinDays: 2, active: true });
    const appId = await ctx.db.insert("farmerApplications", { userId: farmerA.id, status: "approved", categoryIds: [], seasons: [], collectionHours: [] } as any);
    const farm = async (userId: any, name: string) =>
      await ctx.db.insert("farms", {
        userId, applicationId: appId, name, phone: "+2348030000009", state: "Imo", lga: "Owerri North", address: "x",
        farmSize: "1_to_5", farmType: "crops", categoryIds: [], collectionAddress: "x", collectionHours: hours, leadTimeHours: 4,
        openDays: [0, 1, 2, 3, 4, 5, 6], holidayMode: false, bankCode: "058", bankName: "GTBank", accountNumber: "0123456789",
        accountName: name, status: "active", trusted: true,
      });
    const farmA = await farm(farmerA.id, "Ada Greens");
    const farmB = await farm(farmerB.id, "Okafor Farms");
    const tomatoes = await ctx.db.insert("listings", { farmId: farmA, status: "live", name: "Tomatoes", photoIds: [], units: [{ unitId, priceKobo: 450000, stock: 50, minOrder: 1 }], delivery: true, pickup: true, liveAt: Date.now() });
    return { guest, account, farmerA, farmerB, admin, support, unitId, areaId, pointId, farmA, farmB, tomatoes };
  });
}

const as = (t: T, u: U) => t.withIdentity({ subject: `${u.id}|${u.sessionId}`, tokenIdentifier: `test|${u.id}` });

const page = { cursor: null, numItems: 50 };

async function reviewed(t: T, s: any, comment: string) {
  const orderId = await paidOrder(t, s, s.account, "pickup", 1);
  await deliver(t, s, orderId);
  await closeOrder(t, orderId);
  const { reviewId } = await as(t, s.account).mutation(api.reviews.submit, { orderId, rating: 1, tags: [], comment });
  return { orderId, reviewId };
}

test("report a chat message: only the other side's, once, and staff remove it", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.account, "pickup");
  const shopper = as(t, s.account);
  const farmer = as(t, s.farmerA);
  await shopper.mutation(api.chat.send, { orderId, body: "Hello", photoIds: [] });
  const { messageId } = await farmer.mutation(api.chat.send, { orderId, body: "Rude words", photoIds: [] });
  const mine = (await shopper.query(api.chat.messages, { orderId, paginationOpts: page })).page;
  expect(mine.map((m: any) => [m.body, m.canReport])).toEqual([["Rude words", true], ["Hello", false]]);

  // Not your own, not someone else's order
  const own = mine[1]._id;
  await expect(shopper.mutation(api.moderation.reportMessage, { messageId: own, reason: "abuse" })).rejects.toThrow(/CANNOT_REPORT/);
  await expect(as(t, s.farmerB).mutation(api.moderation.reportMessage, { messageId, reason: "abuse" })).rejects.toThrow(/NOT_FOUND/);

  const first = await shopper.mutation(api.moderation.reportMessage, { messageId, reason: "abuse", details: "Insulted me" });
  expect(first.already).toBe(false);
  expect((await shopper.mutation(api.moderation.reportMessage, { messageId, reason: "spam" })).already).toBe(true);

  // Staff are told; support sees the queue
  const alerts = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "content_report"));
  expect(alerts.length).toBeGreaterThan(0);
  const support = as(t, s.support);
  expect(await support.query(api.admin.reports.openCount, {})).toBe(1);
  const queue = await support.query(api.admin.reports.list, { status: "open", paginationOpts: page });
  expect(queue.page[0]).toMatchObject({
    kind: "message",
    reason: "abuse",
    details: "Insulted me",
    snapshot: "Rude words",
    reporter: { side: "shop", name: "Ada Obi" },
    reported: { isFarm: true, name: "Ada Greens" },
    messageRemoved: false,
  });

  await expect(support.mutation(api.admin.reports.act, { reportId: first.reportId, action: "remove_message", note: " " })).rejects.toThrow(/NOTE_REQUIRED/);
  await support.mutation(api.admin.reports.act, { reportId: first.reportId, action: "remove_message", note: "Abusive" });
  await expect(support.mutation(api.admin.reports.act, { reportId: first.reportId, action: "dismiss", note: "x" })).rejects.toThrow(/ALREADY_HANDLED/);

  // Both sides see it removed; staff still see the words
  const after = (await shopper.query(api.chat.messages, { orderId, paginationOpts: page })).page[0];
  expect(after).toMatchObject({ body: "", removed: true, canReport: false });
  expect((await farmer.query(api.chat.messages, { orderId, paginationOpts: page })).page[0]).toMatchObject({ body: "", removed: true });
  const admin = as(t, s.admin);
  expect((await admin.query(api.admin.chat.messages, { orderId, paginationOpts: page })).page[0]).toMatchObject({ body: "Rude words", removed: true });
  expect((await shopper.query(api.chat.listMine, { paginationOpts: page })).page[0].preview).toBe("Message removed by Farmkeke");

  // The reporter is told; the action is audited
  const told = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).find((n) => n.kind === "report_handled"));
  expect(told).toMatchObject({ userId: s.account.id, title: "We've looked at your report" });
  const audit = await t.run(async (ctx) => (await ctx.db.query("auditLog").collect()).find((a) => a.action === "report.remove_message"));
  expect(audit).toMatchObject({ reason: "Abusive" });
  expect(await support.query(api.admin.reports.openCount, {})).toBe(0);
  expect((await support.query(api.admin.reports.list, { status: "actioned", paginationOpts: page })).page[0]).toMatchObject({ outcome: "Message removed: Abusive", handledBy: "Sue Support" });

  // Put back
  await support.mutation(api.admin.reports.restore, { reportId: first.reportId, note: "Mistake" });
  expect((await shopper.query(api.chat.messages, { orderId, paginationOpts: page })).page[0]).toMatchObject({ body: "Rude words", removed: false });
});

test("report a review: farm or any shopper, not the author; staff hide it", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const { reviewId } = await reviewed(t, s, "Terrible people");
  await expect(as(t, s.account).mutation(api.moderation.reportReview, { reviewId, reason: "abuse" })).rejects.toThrow(/CANNOT_REPORT/);
  await expect(t.mutation(api.moderation.reportReview, { reviewId, reason: "abuse" })).rejects.toThrow(/NOT_SIGNED_IN/);
  const byFarm = await as(t, s.farmerA).mutation(api.moderation.reportReview, { reviewId, reason: "inappropriate", details: "Insults staff" });
  await as(t, s.farmerB).mutation(api.moderation.reportReview, { reviewId, reason: "spam" });
  const support = as(t, s.support);
  const queue = (await support.query(api.admin.reports.list, { status: "open", paginationOpts: page })).page;
  expect(queue.map((r: any) => r.reporter.side)).toEqual(["farm", "shop"]);
  expect(queue[0]).toMatchObject({ kind: "review", snapshot: "1★ · Terrible people", reviewHidden: false });

  // Hiding closes every open report about it, and takes it off the farm's page
  await support.mutation(api.admin.reports.act, { reportId: byFarm.reportId, action: "hide_review", note: "Personal insults" });
  expect(await support.query(api.admin.reports.openCount, {})).toBe(0);
  expect((await t.query(api.reviews.listPublic, { farmId: s.farmA, paginationOpts: page })).page).toEqual([]);
  expect((await as(t, s.farmerA).query(api.reviews.listMine, { paginationOpts: page })).page[0]).toMatchObject({ hidden: true });
  await expect(as(t, s.farmerB).mutation(api.moderation.reportReview, { reviewId, reason: "spam" })).rejects.toThrow(/NOT_FOUND/);
  const told = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "report_handled"));
  expect(told.map((n) => n.href).sort()).toEqual(["/", "/farm/reviews"]);
});

test("block: closes the chat both ways until unblocked; staff are told; the order carries on", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.account, "pickup");
  const shopper = as(t, s.account);
  const farmer = as(t, s.farmerA);
  await farmer.mutation(api.chat.send, { orderId, body: "Hi", photoIds: [] });

  await farmer.mutation(api.moderation.block, { orderId, reason: "abuse" });
  await farmer.mutation(api.moderation.block, { orderId });
  expect(await t.run(async (ctx) => (await ctx.db.query("userBlocks").collect()).length)).toBe(1);
  expect(await farmer.query(api.chat.thread, { orderId })).toMatchObject({ canSend: false, blocked: { byMe: true, byThem: false } });
  expect(await shopper.query(api.chat.thread, { orderId })).toMatchObject({ canSend: false, blocked: { byMe: false, byThem: true } });
  await expect(shopper.mutation(api.chat.send, { orderId, body: "Why?", photoIds: [] })).rejects.toThrow(/CHAT_BLOCKED/);
  await expect(farmer.mutation(api.chat.send, { orderId, body: "Bye", photoIds: [] })).rejects.toThrow(/CHAT_BLOCKED/);

  // Every chat between the two closes, not just this order's
  const second = await paidOrder(t, s, s.account, "pickup");
  expect(await shopper.query(api.chat.thread, { orderId: second })).toMatchObject({ canSend: false });
  // Only the blocker can unblock; the other side's unblock does nothing
  await shopper.mutation(api.moderation.unblock, { orderId });
  expect(await shopper.query(api.chat.thread, { orderId })).toMatchObject({ canSend: false });

  const support = as(t, s.support);
  const queue = (await support.query(api.admin.reports.list, { status: "open", paginationOpts: page })).page;
  expect(queue).toHaveLength(1);
  expect(queue[0]).toMatchObject({ kind: "user", reason: "abuse", reporter: { side: "farm", name: "Ada Greens" }, reported: { isFarm: false, name: "Ada Obi" } });

  // The order itself still goes ahead
  await deliver(t, s, orderId);
  await farmer.mutation(api.moderation.unblock, { orderId });
  expect(await shopper.query(api.chat.thread, { orderId })).toMatchObject({ canSend: true, blocked: { byMe: false, byThem: false } });
  await shopper.mutation(api.chat.send, { orderId, body: "Thanks", photoIds: [] });

  // Strangers can't block through someone else's order
  await expect(as(t, s.farmerB).mutation(api.moderation.block, { orderId })).rejects.toThrow(/NOT_FOUND/);
  await support.mutation(api.admin.reports.act, { reportId: queue[0]._id, action: "resolve", note: "Spoke to both" });
  await expect(as(t, s.account).query(api.admin.reports.list, { status: "open", paginationOpts: page })).rejects.toThrow();
});
