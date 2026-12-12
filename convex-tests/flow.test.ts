// Phase 6 "done when": a guest orders from two farms, farms act, the order is
// delivered and closes, and the ledger shows each side's split. Plus expiry,
// auth checks and guest claim. Runs against the repo's convex/ code. Every
// order is placed unpaid and paid by bill once the farms have accepted (and,
// for delivery, staff have priced it); Paystack splits each payment at once.
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { modules } from "./modules";
import { billDelivery, payTest, placeDelivery } from "./orderFlow";
import { grantStaff } from "./staff";

beforeEach(() => {
  vi.useFakeTimers();
  delete process.env.PAYSTACK_SECRET_KEY;
});
afterEach(() => vi.useRealTimers());

const hours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, opens: "07:00", closes: "19:00" }));

async function seed(t: ReturnType<typeof convexTest>) {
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
    const staff = await user({ name: "Fin", email: "fin@example.com", staffRole: "finance" });
    const admin = await user({ name: "Sam Admin", email: "sam@example.com", staffRole: "super_admin" });
    const unitId = await ctx.db.insert("units", { slug: "basket", singular: "basket", plural: "baskets", sortOrder: 1, retired: false });
    const areaId = await ctx.db.insert("serviceAreas", { state: "Imo", name: "New Owerri", lga: "Owerri North", deliveryFeeKobo: 100000, active: true, sortOrder: 1 });
    const pointId = await ctx.db.insert("pickupPoints", { name: "Point", address: "Douglas Rd", state: "Imo", lga: "Owerri Municipal", latitude: 5.48, longitude: 7.03, hours, phone: "+2348035550144", collectWithinDays: 2, active: true });
    const appId = await ctx.db.insert("farmerApplications", { userId: farmerA.id, status: "approved", categoryIds: [], seasons: [], collectionHours: [] });
    const farm = async (userId: any, name: string) =>
      await ctx.db.insert("farms", {
        userId, applicationId: appId, name, phone: "+2348030000009", state: "Imo", lga: "Owerri North", address: "x",
        farmSize: "1_to_5", farmType: "crops", categoryIds: [], collectionAddress: "x", collectionHours: hours, leadTimeHours: 4,
        openDays: [0, 1, 2, 3, 4, 5, 6], holidayMode: false, bankCode: "058", bankName: "GTBank", accountNumber: "0123456789",
        accountName: name, status: "active", trusted: true, paystackSubaccountCode: `ACCT_${name.split(" ")[0]}`,
      });
    const farmA = await farm(farmerA.id, "Ada Greens");
    const farmB = await farm(farmerB.id, "Okafor Farms");
    const listing = async (farmId: any, name: string, priceKobo: number) =>
      await ctx.db.insert("listings", { farmId, status: "live", name, photoIds: [], units: [{ unitId, priceKobo, stock: 10, minOrder: 1 }], delivery: true, pickup: true, liveAt: Date.now() });
    const tomatoes = await listing(farmA, "Tomatoes", 450000);
    const yams = await listing(farmB, "Yams", 300000);
    return { guest, account, farmerA, farmerB, staff, admin, unitId, areaId, pointId, farmA, farmB, tomatoes, yams };
  });
}

const as = (t: ReturnType<typeof convexTest>, u: { id: string; sessionId: string }) =>
  t.withIdentity({ subject: `${u.id}|${u.sessionId}`, tokenIdentifier: `test|${u.id}` });

const HOUR = 3_600_000;

test("guest delivery from two farms: one farm expires, the bill covers the other, paid by link, delivered, confirmed and paid out by staff", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const admin = as(t, s.admin);
  const items = [
    { listingId: s.tomatoes, unitId: s.unitId, quantity: 2, priceKobo: 450000 },
    { listingId: s.yams, unitId: s.unitId, quantity: 1, priceKobo: 300000 },
  ];

  const config = await t.query(api.payments.config.get, {});
  expect(config).toEqual({ live: false, testStep: true });

  // The quote is products only: delivery is priced later
  const quote = await guest.query(api.checkout.quote, { items, fulfilment: "delivery", serviceAreaId: s.areaId });
  expect(quote.changes).toEqual([]);
  expect(quote.farms).toHaveLength(2);
  expect(quote).toMatchObject({ totalKobo: 900000 + 300000, deliveryFeeKobo: 0, deliveryFeeLater: true });

  const stale = await guest.query(api.checkout.quote, { items: [{ ...items[0], priceKobo: 1 }] });
  expect(stale.changes[0]).toMatchObject({ kind: "price", priceKobo: 450000 });

  const address = { street: "53b Nob Oluwa", landmark: "Opposite the church", serviceAreaId: s.areaId, note: "Call at the gate" };
  // The bill goes by email, so a guest must give one (until SMS sends)
  await expect(
    guest.mutation(api.checkout.place, {
      items, fulfilment: "delivery", expectedTotalKobo: quote.totalKobo, address, contact: { name: "Guest Shopper", phone: "0803 111 2222" },
    }),
  ).rejects.toThrow(/EMAIL_REQUIRED/);
  const placed = await guest.mutation(api.checkout.place, {
    items, fulfilment: "delivery", expectedTotalKobo: quote.totalKobo, address,
    contact: { name: "Guest Shopper", phone: "0803 111 2222", email: "guest@example.com" },
  });
  expect(placed).toMatchObject({ payNow: false, totalKobo: 1200000 });
  expect(placed.orders.map((o: any) => o.number)).toEqual(["FK-10001", "FK-10002"]);
  const [orderA, orderB] = placed.orders.map((o: any) => o.orderId);

  // Stock is held at placement; nothing to pay yet
  expect(await t.run(async (ctx) => (await ctx.db.get(s.tomatoes))!.units[0].stock)).toBe(8);
  expect(await t.run(async (ctx) => (await ctx.db.get(placed.checkoutId))!.status)).toBe("awaiting_bill");
  await expect(payTest(t, s.guest, placed.checkoutId)).rejects.toThrow(/BILL_NOT_READY/);
  const placedA = await guest.query(api.orders.consumer.get, { orderId: orderA });
  expect(placedA).toMatchObject({ status: "placed", escrow: "none", paid: false, canMarkArrived: false, canReport: false });
  expect(placedA!.respondBy).toBeGreaterThan(Date.now());

  // Farms see unpaid delivery orders straight away, and say so
  const farmerA = as(t, s.farmerA);
  expect(await farmerA.query(api.orders.farmer.counts, {})).toMatchObject({ new: 1 });
  expect(await farmerA.query(api.orders.farmer.get, { orderId: orderA })).toMatchObject({ next: "accept", paymentPending: true });
  // Wrong farmer can't act on someone else's order
  await expect(as(t, s.farmerB).mutation(api.orders.farmer.accept, { orderId: orderA })).rejects.toThrow();
  await farmerA.mutation(api.orders.farmer.accept, { orderId: orderA });
  // Accepting is the farm's only step (22 Nov 2026): the rider only collects once the shopper has paid
  expect(await farmerA.query(api.orders.farmer.get, { orderId: orderA })).toMatchObject({ status: "accepted", next: "waiting_for_payment" });
  expect(await farmerA.query(api.orders.farmer.counts, {})).toMatchObject({ new: 0, accepted: 1 });
  expect((await farmerA.query(api.orders.farmer.dashboard, {}))!.counts).toEqual({ new: 0, accepted: 1, disputed: 0 });
  // Older app builds' tab names still list the accepted orders
  expect((await farmerA.query(api.orders.farmer.list, { tab: "to_prepare" })).map((o: any) => o._id)).toEqual([orderA]);
  // Staff can't send it out (and the shopper can't say it arrived) before it's paid
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: orderA, step: "collected_from_farm" })).rejects.toThrow(/NOT_PAID_YET/);
  await expect(guest.mutation(api.orders.consumer.markArrived, { orderId: orderA })).rejects.toThrow(/NOT_OUT_FOR_DELIVERY/);

  // Staff brief a rider first, then set the price
  await expect(admin.mutation(api.admin.dispatch.setDeliveryPrice, { orderId: orderA, feeKobo: 150000 })).rejects.toThrow(/NO_RIDER/);
  const board = await admin.query(api.admin.dispatch.board, { now: Date.now() });
  expect(board.awaitingBill.map((r: any) => [r.number, r.canPrice])).toEqual([["FK-10001", true]]);
  expect(await admin.query(api.admin.dispatch.needsPriceCount, {})).toBe(1);
  const riderId = await admin.mutation(api.admin.riders.create, {
    name: "Emeka", phone: "08035550000", reason: "New rider", serviceAreaIds: [s.areaId], vehicleType: "motorbike", plateNumber: "owr-1", bikeModel: "Bajaj Boxer",
  });
  await admin.mutation(api.admin.dispatch.assignRider, { orderId: orderA, riderId, collectAt: Date.now() + HOUR });
  // Farm B hasn't answered, so the bill waits
  expect(await admin.mutation(api.admin.dispatch.setDeliveryPrice, { orderId: orderA, feeKobo: 150000, note: "8km" })).toEqual({ billSent: false });
  expect(await admin.query(api.admin.dispatch.needsPriceCount, {})).toBe(0);

  // Farm B's 24 hours run out: it expires (nothing to refund) and the bill goes out for farm A
  vi.advanceTimersByTime(25 * HOUR);
  await t.mutation(internal.orders.system.expireOne, { orderId: orderB });
  const checkout = await t.run(async (ctx) => (await ctx.db.get(placed.checkoutId))!);
  expect(checkout).toMatchObject({ status: "awaiting_payment", itemsTotalKobo: 900000, deliveryFeeKobo: 150000, totalKobo: 1050000 });
  expect(checkout.payBy! - checkout.billedAt!).toBe(12 * HOUR);
  expect(checkout.payToken).toMatch(/^[0-9a-f]{48}$/);
  expect(await t.run(async (ctx) => (await ctx.db.get(orderB))!)).toMatchObject({ status: "expired", escrow: "none" });
  await expect(admin.mutation(api.admin.dispatch.setDeliveryPrice, { orderId: orderA, feeKobo: 1 })).rejects.toThrow(/BILL_ALREADY_SENT/);

  // The bill: in-app, email and SMS (with the pay link)
  await t.finishAllScheduledFunctions(() => vi.advanceTimersByTime(1));
  const billNote = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).find((n) => n.kind === "bill_ready")!);
  expect(billNote).toMatchObject({ side: "shop", href: `/pay/${checkout.payToken}`, smsTo: "+2348031112222" });
  expect(billNote.body).toContain("₦10,500, including ₦1,500 delivery");
  const texts = await t.run(async (ctx) => await ctx.db.query("smsLog").collect());
  expect(texts.some((m) => m.body.includes(`farmkeke.com/pay/${checkout.payToken}`))).toBe(true);

  // Anyone with the link sees the bill (first name only) and can pay it from another phone
  const other = as(t, s.account);
  const viaLink = await other.query(api.payments.checkout.bill, { token: checkout.payToken! });
  expect(viaLink).toMatchObject({ isOwner: false, totalKobo: 1050000, payToken: null, canSaveCard: false, contact: { name: "Guest", phone: "" } });
  expect(viaLink!.orders.map((o: any) => o.number)).toEqual(["FK-10001"]);
  expect(await other.query(api.payments.checkout.bill, { token: "f".repeat(48) })).toBeNull();
  await expect(payTest(t, s.account, placed.checkoutId)).rejects.toThrow(/NOT_FOUND/);
  await payTest(t, s.account, placed.checkoutId, checkout.payToken);
  const paidA = await guest.query(api.orders.consumer.get, { orderId: orderA });
  // Paid: still "accepted" (no farm steps); the shopper could already say it arrived
  // Held payments: the farm's share waits with Farmkeke
  expect(paidA).toMatchObject({ status: "accepted", escrow: "held", paid: true, deliveryFeeKobo: 150000, totalKobo: 1050000, canMarkArrived: true, canMarkCollected: false, canConfirmReceipt: false });
  expect(await farmerA.query(api.orders.farmer.get, { orderId: orderA })).toMatchObject({ next: "rider_collecting", rider: { name: "Emeka" } });
  const paidBoard = await admin.query(api.admin.dispatch.board, { now: Date.now() });
  expect(paidBoard.readyForRider.map((r: any) => r.number)).toEqual(["FK-10001"]);

  // Staff mark it out for delivery from Dispatch when the rider has it
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: orderA, step: "collected_from_farm" });
  const farmView = await farmerA.query(api.orders.farmer.get, { orderId: orderA });
  expect(farmView).toMatchObject({ status: "out_for_delivery", consumer: { firstName: "Guest" }, paymentPending: false, next: null });
  expect(farmView!.money).toMatchObject({ productKobo: 900000, feeKobo: 45000, netKobo: 855000 });
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: orderA, step: "delivered" });

  // Another device (different identity) only gets the view-only Find my order
  expect(await other.query(api.orders.consumer.get, { orderId: orderA })).toBeNull();
  const found = await other.query(api.orders.consumer.find, { number: "FK-10001", phone: "08031112222" });
  expect(found).toMatchObject({ viewOnly: true, canMarkArrived: false, canReport: false, pickupCode: null });
  await expect(other.mutation(api.disputes.open, { orderId: orderA, itemIndexes: [0], note: "x", photoIds: [], reason: "damaged" })).rejects.toThrow(/NOT_FOUND/);

  // No problem reported within a day: the order closes by itself
  vi.advanceTimersByTime(23 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  expect(await t.run(async (ctx) => (await ctx.db.get(orderA))!.status)).toBe("delivered");
  vi.advanceTimersByTime(2 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  // Run everything scheduled: the bill's reminder and lapse find it paid
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  const result = await t.run(async (ctx) => {
    const a = (await ctx.db.get(orderA))!;
    const ledgerA = await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", orderA)).collect();
    const ledgerB = await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", orderB)).collect();
    const payouts = await ctx.db.query("payouts").collect();
    const refunds = await ctx.db.query("refunds").collect();
    const events = await ctx.db.query("orderEvents").withIndex("by_orderId", (q) => q.eq("orderId", orderA)).collect();
    const stockB = (await ctx.db.get(s.yams))!.units[0].stock;
    const notes = await ctx.db.query("notifications").collect();
    const finalCheckout = (await ctx.db.get(placed.checkoutId))!;
    return { a, ledgerA, ledgerB, payouts, refunds, events, stockB, notes, finalCheckout };
  });
  // Closing never pays the farm: its share stays held until someone confirms
  expect(result.a).toMatchObject({ status: "completed", escrow: "held", farmShareKobo: 855000, commissionKobo: 45000, recoveredKobo: 0 });
  expect(result.a.confirmedAt).toBeUndefined();
  expect(result.finalCheckout.status).toBe("paid");
  // Held when it's paid: the farm's share, Farmkeke's commission and delivery fee
  expect(result.ledgerA.map((e) => [e.kind, e.amountKobo, e.status])).toEqual([
    ["hold", 855000, "done"],
    ["commission", 45000, "done"],
    ["delivery_fee", 150000, "done"],
  ]);
  expect(result.payouts).toHaveLength(0);
  expect(result.events.map((e) => e.kind)).toEqual([
    "placed", "accepted", "rider_assigned", "delivery_priced", "bill_sent", "paid",
    "out_for_delivery", "delivered", "completed",
  ]);
  expect(result.events.find((e) => e.kind === "accepted")?.actorKind).toBe("farmer");
  // The farm that expired was never paid, so there's nothing to refund
  expect(result.refunds).toHaveLength(0);
  expect(result.ledgerB).toEqual([]);
  expect(result.stockB).toBe(10);
  expect(result.notes.some((n) => n.kind === "order_expired" && n.side === "shop" && n.body.includes("haven't been charged"))).toBe(true);
  expect(result.notes.some((n) => n.kind === "order_paid" && n.side === "farm")).toBe(true);
  // Paid in time: no reminder lapse
  expect(result.notes.some((n) => n.kind === "bill_expired")).toBe(false);
  expect(result.notes.some((n) => n.kind === "review_reminder")).toBe(true);

  // Admin, Money, Payouts: delivered but not confirmed, with the shopper's phone to call
  const fin = as(t, s.staff);
  let queue = await fin.query(api.admin.payouts.queue, {});
  expect(queue).toMatchObject({ heldKobo: 855000, readyKobo: 0, ready: [] });
  expect(queue.unconfirmed.map((o: any) => [o.number, o.shopperPhone])).toEqual([["FK-10001", "+2348031112222"]]);
  // Support can't confirm or pay
  await expect(as(t, s.guest).mutation(api.admin.payouts.confirmByPhone, { orderId: orderA, note: "x" })).rejects.toThrow();
  await expect(fin.mutation(api.admin.payouts.release, { farmId: result.a.farmId, orderIds: [orderA] })).rejects.toThrow(/NOT_READY/);

  // The shopper confirms it arrived in good condition
  expect(await guest.query(api.orders.consumer.get, { orderId: orderA })).toMatchObject({ canConfirmReceipt: true, canReport: true, reportBy: null });
  await guest.mutation(api.orders.consumer.confirmReceipt, { orderId: orderA });
  await guest.mutation(api.orders.consumer.confirmReceipt, { orderId: orderA });
  expect(await guest.query(api.orders.consumer.get, { orderId: orderA })).toMatchObject({ canConfirmReceipt: false, canReport: true });
  expect((await farmerA.query(api.orders.farmer.get, { orderId: orderA }))!.payout).toMatchObject({ stage: "ready", shareKobo: 855000 });
  expect(await farmerA.query(api.earnings.summary, {})).toMatchObject({ expected: { totalKobo: 855000, readyKobo: 855000, waitingKobo: 0, orders: 1 } });

  // Ready: one line for the farm, the transfer fee off its payout
  queue = await fin.query(api.admin.payouts.queue, {});
  expect(queue.unconfirmed).toEqual([]);
  expect(queue.ready).toHaveLength(1);
  expect(queue.ready[0]).toMatchObject({ farmName: "Ada Greens", grossKobo: 855000, debtKobo: 0, feeKobo: 2500, amountKobo: 852500, canRelease: true });

  // Finance releases it: one transfer, sent (simulated without a Paystack key)
  const released = await fin.mutation(api.admin.payouts.release, { farmId: result.a.farmId, orderIds: [orderA] });
  expect(released).toMatchObject({ reference: "FKP-10001", grossKobo: 855000, feeKobo: 2500, amountKobo: 852500 });
  await expect(fin.mutation(api.admin.payouts.release, { farmId: result.a.farmId, orderIds: [orderA] })).rejects.toThrow(/NOT_READY/);
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const paidOut = await t.run(async (ctx) => ({
    a: (await ctx.db.get(orderA))!,
    payouts: await ctx.db.query("payouts").collect(),
    ledger: await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", orderA)).collect(),
    audit: await ctx.db.query("auditLog").collect(),
  }));
  expect(paidOut.a).toMatchObject({ escrow: "released", payoutId: released.payoutId });
  expect(paidOut.payouts).toHaveLength(1);
  expect(paidOut.payouts[0]).toMatchObject({ status: "sent", amountKobo: 852500, provider: "simulated", reference: "FKP-10001" });
  expect(paidOut.ledger.filter((e) => e.kind !== "hold" && e.kind !== "commission" && e.kind !== "delivery_fee").map((e) => [e.kind, e.amountKobo, e.status])).toEqual([
    ["farm_share", 855000, "done"],
    ["transfer_fee", 2500, "done"],
  ]);
  expect(paidOut.audit.some((a) => a.action === "payout.release")).toBe(true);
  // Paid: the shopper can't report a problem any more, and nothing is expected
  expect(await guest.query(api.orders.consumer.get, { orderId: orderA })).toMatchObject({ canReport: false, canConfirmReceipt: false });
  expect((await farmerA.query(api.orders.farmer.get, { orderId: orderA }))!.payout).toMatchObject({ stage: "paid", reference: "FKP-10001" });
  expect(await farmerA.query(api.earnings.summary, {})).toMatchObject({ expected: { totalKobo: 0, orders: 0 } });
  expect((await fin.query(api.admin.payouts.queue, {})).heldKobo).toBe(0);
  const history = await fin.query(api.admin.payouts.history, { paginationOpts: { numItems: 10, cursor: null } });
  expect(history.page.map((p: any) => [p.reference, p.status])).toEqual([["FKP-10001", "sent"]]);
});

test("delivery bills: price changes until sent, reminder at 6 hours, cancelled unpaid at 12; caps; all farms decline", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const ctxS = { ...s, farmerA: s.farmerA, admin: s.admin };
  const later = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await t.finishAllScheduledFunctions(() => vi.advanceTimersByTime(1));
  };

  const placed = await placeDelivery(t, ctxS, s.guest, { email: "guest@example.com" });
  const orderId = placed.orders[0]!.orderId;
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId });
  // Dispatch staff get a portal alert to price it (Finance doesn't handle dispatch)
  const alerts = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "delivery_to_price"));
  expect(alerts.map((n) => [n.userId, n.side, n.href])).toEqual([[s.admin.id, "staff", `/admin/orders/${orderId}`]]);
  const riderId = await as(t, s.admin).mutation(api.admin.riders.create, { name: "Emeka", phone: "08035550000", reason: "New rider", serviceAreaIds: [s.areaId] });
  await as(t, s.admin).mutation(api.admin.dispatch.assignRider, { orderId, riderId, collectAt: Date.now() + HOUR });
  await expect(as(t, s.admin).mutation(api.admin.dispatch.setDeliveryPrice, { orderId, feeKobo: 10.5 })).rejects.toThrow(/INVALID_AMOUNT/);
  await expect(as(t, s.staff).mutation(api.admin.dispatch.setDeliveryPrice, { orderId, feeKobo: 100000 })).rejects.toThrow(/FORBIDDEN/);
  // One farm: the first price sends the bill
  expect(await as(t, s.admin).mutation(api.admin.dispatch.setDeliveryPrice, { orderId, feeKobo: 120000 })).toEqual({ billSent: true });

  // Six hours in: a reminder (in-app, email and SMS)
  await later(6 * HOUR + 1000);
  const notes = async () => await t.run(async (ctx) => await ctx.db.query("notifications").collect());
  expect((await notes()).filter((n) => n.kind === "bill_reminder")).toHaveLength(1);
  // Twelve hours: cancelled, stock back, farm and shopper told, nothing charged
  await later(6 * HOUR);
  const after = await t.run(async (ctx) => ({
    checkout: (await ctx.db.get(placed.checkoutId))!,
    order: (await ctx.db.get(orderId))!,
    stock: (await ctx.db.get(s.tomatoes))!.units[0].stock,
  }));
  expect(after.checkout).toMatchObject({ status: "abandoned", abandonReason: "bill_not_paid" });
  expect(after.order).toMatchObject({ status: "cancelled", cancelReason: "bill_not_paid", escrow: "none" });
  expect(after.stock).toBe(10);
  expect((await notes()).map((n) => `${n.side}:${n.kind}`)).toEqual(expect.arrayContaining(["farm:order_cancelled", "shop:bill_expired"]));
  await expect(payTest(t, s.guest, placed.checkoutId)).rejects.toThrow(/CHECKOUT_EXPIRED/);

  // Unpaid delivery orders are capped per phone number (farms pack them before payment)
  for (let i = 0; i < 3; i++) await placeDelivery(t, ctxS, s.account, { quantity: 1, phone: "0809 000 0001" });
  await expect(placeDelivery(t, ctxS, s.guest, { quantity: 1, phone: "0809 000 0001" })).rejects.toThrow(/TOO_MANY_UNPAID/);

  // Every farm declines: the checkout closes and nothing is billed
  const lone = await placeDelivery(t, ctxS, s.guest, { quantity: 1, email: "g@example.com", phone: "0807 000 0002" });
  await as(t, s.farmerA).mutation(api.orders.farmer.decline, { orderId: lone.orders[0]!.orderId, reason: "other", note: "Rain" });
  expect(await t.run(async (ctx) => (await ctx.db.get(lone.checkoutId))!)).toMatchObject({ status: "abandoned", abandonReason: "no_orders_left" });
});

test("pickup order: accepted, billed, paid, collected and closed; admin fees; guest claim", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const staff = as(t, s.staff);

  const fees = await staff.query(api.admin.fees.get, {});
  expect(fees).toMatchObject({ commissionBps: null, effectiveCommissionBps: 500, farmerResponseHours: 24 });
  await expect(guest.query(api.admin.fees.get, {})).rejects.toThrow();
  await staff.mutation(api.admin.fees.setCommission, { commissionBps: 1000, reason: "Test" });

  // Pickup is at the farm: no pickup point to choose, and the quote says where
  const items = [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }];
  const quote = await guest.query(api.checkout.quote, { items, fulfilment: "pickup" });
  expect(quote.farms[0]).toMatchObject({ collectionArea: "Owerri North, Imo" });
  expect(quote.deliveryFeeLater).toBe(false);
  // Without SMS, the bill needs an email to reach a guest
  await expect(guest.mutation(api.checkout.place, {
    items, fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Guest", phone: "08031112222" },
  })).rejects.toThrow(/EMAIL_REQUIRED/);
  const placed = await guest.mutation(api.checkout.place, {
    items, fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Guest", phone: "08031112222", email: "guest@example.com" },
  });
  // Paid only once the farm accepts
  expect(placed.payNow).toBe(false);
  const orderId = placed.orders[0].orderId;
  await expect(guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: placed.checkoutId })).rejects.toThrow(/BILL_NOT_READY/);
  const summary = await guest.query(api.orders.consumer.placedSummary, { checkoutId: placed.checkoutId });
  expect(summary!.orders[0].pickupCode).toMatch(/^\d{4}$/);

  const farmer = as(t, s.farmerA);
  await farmer.mutation(api.orders.farmer.accept, { orderId });
  // Accepting sends the bill at once: nothing to price for pickup
  const billed = await t.run(async (ctx) => (await ctx.db.get(placed.checkoutId))!);
  expect(billed).toMatchObject({ status: "awaiting_payment", totalKobo: 450000, deliveryFeeKobo: 0 });
  // Ready to collect as soon as it's accepted (the farm has no "ready" step since
  // 22 Nov 2026), but the days to collect and the notice wait for the payment
  const unpaidReady = await t.run(async (ctx) => (await ctx.db.get(orderId))!);
  expect(unpaidReady).toMatchObject({ status: "ready_for_collection", escrow: "none" });
  expect(unpaidReady.collectBy).toBeUndefined();
  expect(await farmer.query(api.orders.farmer.get, { orderId })).toMatchObject({ next: "waiting_for_payment", paymentPending: true });
  await expect(farmer.mutation(api.orders.farmer.confirmCollection, { orderId, code: summary!.orders[0].pickupCode! })).rejects.toThrow(/NOT_PAID_YET/);
  await expect(guest.mutation(api.orders.consumer.markCollected, { orderId })).rejects.toThrow(/NOT_PAID_YET/);
  expect(await guest.query(api.orders.consumer.get, { orderId })).toMatchObject({ canMarkCollected: false });
  await guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: placed.checkoutId });
  // Paid: the shopper has 3 days, sees where to go, and is told it's ready (no text since 22 Nov 2026)
  const ready = await guest.query(api.orders.consumer.get, { orderId });
  expect(ready).toMatchObject({ status: "ready_for_collection", canMarkCollected: true, collectFrom: { farmName: "Ada Greens", address: "x", collectWithinDays: 3 } });
  expect(ready!.collectBy! - Date.now()).toBe(3 * 86_400_000);
  const readyNote = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).find((n) => n.kind === "ready_for_pickup")!);
  expect(readyNote.body).toContain(ready!.pickupCode!);
  expect(await farmer.query(api.orders.farmer.get, { orderId })).toMatchObject({ next: "confirm_collection" });
  // The farmer enters the shopper's code to hand it over
  await expect(farmer.mutation(api.orders.farmer.confirmCollection, { orderId, code: "0000" })).rejects.toThrow(/WRONG_PICKUP_CODE/);
  await farmer.mutation(api.orders.farmer.confirmCollection, { orderId, code: ready!.pickupCode! });
  expect((await guest.query(api.orders.consumer.get, { orderId }))!.status).toBe("collected");
  // A day after collection with no problem reported: closed
  vi.advanceTimersByTime(25 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const order = await t.run(async (ctx) => (await ctx.db.get(orderId))!);
  // Held at the new 10% commission; the code at the farm confirmed it, so it's ready to pay
  expect(order).toMatchObject({ status: "completed", escrow: "held", farmShareKobo: 405000, commissionKobo: 45000, confirmedVia: "pickup_code" });
  const entries = await staff.query(api.admin.ledger.entries, { orderId });
  expect(entries.map((e: any) => [e.kind, e.amountKobo])).toEqual([["hold", 405000], ["commission", 45000]]);
  const audit = await t.run(async (ctx) => await ctx.db.query("auditLog").collect());
  expect(audit.map((a) => a.action)).toEqual(["fees.setCommission"]);

  // Guest saves their details: orders move to the account
  const { token } = await guest.mutation(api.orders.consumer.startGuestClaim, {});
  const account = as(t, s.account);
  expect(await account.mutation(api.orders.consumer.claimGuestOrders, { token })).toEqual({ claimed: 1 });
  expect(await account.query(api.orders.consumer.list, {})).toHaveLength(1);
  expect(await guest.query(api.orders.consumer.list, {})).toHaveLength(0);
  await expect(account.mutation(api.orders.consumer.claimGuestOrders, { token })).rejects.toThrow(/INVALID_TOKEN/);
});

test("decline before payment; refunds while held cost the farm nothing; older debts come off the next payout; cart changes; markPaidTest off with a key", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const farmerB = as(t, s.farmerB);
  const admin = as(t, s.admin);
  const contact = { name: "G", phone: "08031112222", email: "g@example.com" };
  const items = [{ listingId: s.yams, unitId: s.unitId, quantity: 2, priceKobo: 300000 }];
  await expect(
    guest.mutation(api.checkout.place, { items: [{ ...items[0], priceKobo: 1 }], fulfilment: "pickup", expectedTotalKobo: 2, contact }),
  ).rejects.toThrow(/CART_CHANGED/);
  const placed = await guest.mutation(api.checkout.place, { items, fulfilment: "pickup", expectedTotalKobo: 600000, contact });
  const orderId = placed.orders[0].orderId;
  await farmerB.mutation(api.orders.farmer.decline, { orderId, reason: "out_of_stock" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  // Declined before anyone paid: nothing to refund
  const view = await guest.query(api.orders.consumer.get, { orderId });
  expect(view).toMatchObject({ status: "declined", escrow: "none", hasRefund: false, declineReason: "out_of_stock" });
  expect(await t.run(async (ctx) => (await ctx.db.get(placed.checkoutId))!.status)).toBe("abandoned");
  // Out of stock: stock not put back
  expect(await t.run(async (ctx) => (await ctx.db.get(s.yams))!.units[0].stock)).toBe(8);

  // Accepted, paid, then cancelled by Farmkeke: the shopper gets everything back
  // from the money Farmkeke held, so the farm owes nothing
  const paidOrder = await guest.mutation(api.checkout.place, { items, fulfilment: "pickup", expectedTotalKobo: 600000, contact });
  const paidId = paidOrder.orders[0].orderId;
  await farmerB.mutation(api.orders.farmer.accept, { orderId: paidId });
  await guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: paidOrder.checkoutId });
  expect(await t.run(async (ctx) => (await ctx.db.get(paidId))!)).toMatchObject({ escrow: "held", farmShareKobo: 570000, commissionKobo: 30000 });
  await admin.mutation(api.admin.orders.cancel, { orderId: paidId, reason: "Farm can't supply" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const after = await t.run(async (ctx) => ({
    order: (await ctx.db.get(paidId))!,
    refund: (await ctx.db.query("refunds").collect())[0]!,
    farm: (await ctx.db.get(s.farmB))!,
    debt: (await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", paidId)).collect()).find((e) => e.kind === "farm_debt"),
    note: (await ctx.db.query("notifications").collect()).find((n) => n.kind === "farm_debt"),
  }));
  expect(after.order).toMatchObject({ status: "cancelled", escrow: "refunded", farmShareKobo: 0 });
  expect(after.refund).toMatchObject({ amountKobo: 600000, status: "processed" });
  expect(after.refund.farmDebtKobo).toBeUndefined();
  expect(after.farm.owedKobo ?? 0).toBe(0);
  expect(after.debt).toBeUndefined();
  expect(after.note).toBeUndefined();

  // A debt from before held payments (paid to the farm by the split, then
  // refunded) comes off the farm's next payout
  await t.run(async (ctx) => ctx.db.patch(s.farmB, { owedKobo: 100000 }));
  const fin = as(t, s.staff);
  const collectPaid = async () => {
    const o = await guest.mutation(api.checkout.place, { items: [{ ...items[0], quantity: 1 }], fulfilment: "pickup", expectedTotalKobo: 300000, contact });
    const id = o.orders[0].orderId;
    await farmerB.mutation(api.orders.farmer.accept, { orderId: id });
    await guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: o.checkoutId });
    const code = await t.run(async (ctx) => (await ctx.db.get(id))!.pickupCode!);
    // The shopper's code at the farm counts as confirming it
    await farmerB.mutation(api.orders.farmer.confirmCollection, { orderId: id, code });
    return id;
  };
  const nextId = await collectPaid();
  expect(await t.run(async (ctx) => (await ctx.db.get(nextId))!)).toMatchObject({ escrow: "held", farmShareKobo: 285000, recoveredKobo: 0, confirmedVia: "pickup_code" });
  const ready = (await fin.query(api.admin.payouts.queue, {})).ready.find((r: any) => r.farmId === s.farmB)!;
  // ₦2,850 less the ₦1,000 debt is ₦1,850: Paystack's ₦10 fee comes off that
  expect(ready).toMatchObject({ grossKobo: 285000, debtKobo: 100000, feeKobo: 1000, amountKobo: 184000, canRelease: true });
  await fin.mutation(api.admin.payouts.release, { farmId: s.farmB, orderIds: [nextId] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const recovered = await t.run(async (ctx) => ({
    farm: (await ctx.db.get(s.farmB))!,
    payout: (await ctx.db.query("payouts").collect())[0]!,
    ledger: (await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", nextId)).collect()).map((e) => [e.kind, e.amountKobo, e.status]),
  }));
  expect(recovered.farm.owedKobo).toBe(0);
  expect(recovered.payout).toMatchObject({ status: "sent", grossKobo: 285000, debtKobo: 100000, feeKobo: 1000, amountKobo: 184000 });
  expect(recovered.ledger).toEqual([
    ["hold", 285000, "done"],
    ["commission", 15000, "done"],
    ["farm_share", 285000, "done"],
    ["debt_recovered", 100000, "done"],
    ["transfer_fee", 1000, "done"],
  ]);
  const summary = await farmerB.query(api.earnings.summary, {});
  expect(summary.payouts[0]).toMatchObject({ amountKobo: 184000, status: "sent" });

  // A debt bigger than what's ready: nothing to send, the money stays held
  await t.run(async (ctx) => ctx.db.patch(s.farmB, { owedKobo: 500000 }));
  const bigId = await collectPaid();
  expect((await fin.query(api.admin.payouts.queue, {})).ready.find((r: any) => r.farmId === s.farmB)).toMatchObject({ amountKobo: 0, canRelease: false });
  await expect(fin.mutation(api.admin.payouts.release, { farmId: s.farmB, orderIds: [bigId] })).rejects.toThrow(/NOTHING_TO_SEND/);
  expect(await t.run(async (ctx) => (await ctx.db.get(bigId))!)).toMatchObject({ escrow: "held" });
  await t.run(async (ctx) => ctx.db.patch(s.farmB, { owedKobo: 0 }));

  // Cancelled at Farmkeke's cost: the shopper is refunded and the farm is still paid its held share
  const third = await guest.mutation(api.checkout.place, {
    items: [{ ...items[0], quantity: 1 }], fulfilment: "pickup", expectedTotalKobo: 300000, contact,
  });
  await farmerB.mutation(api.orders.farmer.accept, { orderId: third.orders[0].orderId });
  await guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: third.checkoutId });
  await admin.mutation(api.admin.orders.cancel, { orderId: third.orders[0].orderId, reason: "Rider crashed", chargeFarm: false });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(s.farmB))!.owedKobo)).toBe(0);
  expect(await t.run(async (ctx) => (await ctx.db.get(third.orders[0].orderId))!)).toMatchObject({
    status: "cancelled", escrow: "held", farmShareKobo: 285000, confirmedVia: "staff",
  });

  // A bill nobody pays gives the stock back after 12 hours
  const unpaid = await guest.mutation(api.checkout.place, {
    items: [{ ...items[0], quantity: 1 }], fulfilment: "pickup", expectedTotalKobo: 300000, contact,
  });
  const stockBefore = await t.run(async (ctx) => (await ctx.db.get(s.yams))!.units[0].stock);
  await farmerB.mutation(api.orders.farmer.accept, { orderId: unpaid.orders[0].orderId });
  vi.advanceTimersByTime(13 * HOUR);
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(unpaid.checkoutId))!.status)).toBe("abandoned");
  expect(await t.run(async (ctx) => (await ctx.db.get(s.yams))!.units[0].stock)).toBe(stockBefore + 1);

  process.env.PAYSTACK_SECRET_KEY = "sk_test_x";
  delete process.env.PAYMENTS_TEST_STEP; // production: a key, and no test step
  const last = await guest.mutation(api.checkout.place, {
    items: [{ ...items[0], quantity: 1 }], fulfilment: "pickup", expectedTotalKobo: 300000, contact,
  });
  await farmerB.mutation(api.orders.farmer.accept, { orderId: last.orders[0].orderId });
  await expect(guest.mutation(api.payments.checkout.markPaidTest, { checkoutId: last.checkoutId })).rejects.toThrow(/TEST_STEP_OFF/);
});

test("live Paystack path: start without a split, signed webhook, staff release by transfer, refund", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  delete process.env.PAYMENTS_TEST_STEP; // production: a key, and no test step
  const calls: { url: string; body: any }[] = [];
  let txAmount = 0;
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, body });
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transaction/initialize")) {
      txAmount = body.amount;
      return ok({ authorization_url: "https://checkout.paystack.com/abc", access_code: "abc", reference: body.reference });
    }
    if (url.includes("/transaction/verify/")) {
      const reference = decodeURIComponent(url.split("/transaction/verify/")[1]);
      return ok({ reference, status: "success", amount: txAmount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(),
        authorization: { authorization_code: "AUTH_1", card_type: "visa ", last4: "4081", exp_month: "12", exp_year: "2030", reusable: true, signature: "SIG_1" },
        customer: { email: "x@y.z" } });
    }
    if (url.endsWith("/refund")) return ok({ id: 77, status: "pending" });
    if (url.endsWith("/transferrecipient")) return ok({ recipient_code: "RCP_1" });
    if (url.endsWith("/transfer")) return ok({ transfer_code: "TRF_1", status: "pending" });
    return new Response(JSON.stringify({ status: false, message: "unexpected" }), { status: 400 });
  });
  const sign = async (raw: string) => {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode("sk_test_secret"), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
    return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(raw))), (b) => b.toString(16).padStart(2, "0")).join("");
  };
  const hook = async (payload: unknown, sig?: string) => {
    const raw = JSON.stringify(payload);
    return await t.fetch("/paystack/webhook", { method: "POST", body: raw, headers: { "x-paystack-signature": sig ?? (await sign(raw)) } });
  };

  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  expect(await t.query(api.payments.config.get, {})).toEqual({ live: true, testStep: false });
  const placed = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  const orderId = placed.orders[0].orderId;
  const farmer = as(t, s.farmerA);
  await farmer.mutation(api.orders.farmer.accept, { orderId });
  // Held payments: a farm without a Paystack subaccount can still be paid for
  await t.run(async (ctx) => await ctx.db.patch(s.farmA, { paystackSubaccountCode: undefined }));
  const started = await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card", saveCard: true });
  expect(started).toEqual({ accessCode: "abc", authorizationUrl: "https://checkout.paystack.com/abc", reference: "CK-10001-1" });
  // No split: the whole payment lands in Farmkeke's balance
  expect(calls.some((c) => c.url.endsWith("/split"))).toBe(false);
  const initCall = calls.find((c) => c.url.endsWith("/transaction/initialize"))!;
  expect(initCall.body).toMatchObject({ callback_url: `https://farmkeke.com/checkout/pay/${placed.checkoutId}`, amount: 450000 });
  expect(initCall.body.split_code).toBeUndefined();
  expect(initCall.body.subaccount).toBeUndefined();

  expect((await hook({ event: "charge.success", data: { reference: "CK-10001-1" } }, "bad")).status).toBe(401);
  expect((await hook({ event: "charge.success", data: { reference: "CK-10001-1" } })).status).toBe(200);
  // A replayed webhook changes nothing
  expect((await hook({ event: "charge.success", data: { reference: "CK-10001-1" } })).status).toBe(200);
  const paid = await shopper.query(api.payments.checkout.get, { checkoutId: placed.checkoutId });
  expect(paid).toMatchObject({ status: "paid", lastAttempt: { status: "success" } });
  expect(await shopper.query(api.payments.cards.list, {})).toMatchObject([{ brand: "visa", last4: "4081" }]);
  const entries = await t.run(async (ctx) => await ctx.db.query("ledgerEntries").collect());
  expect(entries.map((e) => [e.kind, e.amountKobo, e.simulated ?? false])).toEqual([["hold", 427500, false], ["commission", 22500, false]]);

  const code = await t.run(async (ctx) => (await ctx.db.get(orderId))!.pickupCode!);
  await farmer.mutation(api.orders.farmer.confirmCollection, { orderId, code });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  // Nothing moves until staff release it
  expect(calls.some((c) => c.url.endsWith("/transfer") || c.url.endsWith("/transferrecipient"))).toBe(false);
  expect(await t.run(async (ctx) => await ctx.db.query("payouts").collect())).toHaveLength(0);

  // Finance releases it: a Paystack transfer to the farm's bank account
  const released = await as(t, s.staff).mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [orderId] });
  expect(released).toMatchObject({ grossKobo: 427500, feeKobo: 1000, amountKobo: 426500 });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(calls.find((c) => c.url.endsWith("/transferrecipient"))!.body).toMatchObject({ type: "nuban", currency: "NGN" });
  expect(calls.find((c) => c.url.endsWith("/transfer"))!.body).toMatchObject({
    source: "balance", amount: 426500, recipient: "RCP_1", reference: "FKP-10001",
  });
  let payout = await t.run(async (ctx) => (await ctx.db.query("payouts").first())!);
  expect(payout).toMatchObject({ status: "pending", transferCode: "TRF_1", attempts: 1 });
  // The farm's recipient is kept for its next payout
  expect(await t.run(async (ctx) => (await ctx.db.query("payoutRecipients").collect()).map((r: any) => r.recipientCode))).toEqual(["RCP_1"]);
  // Paystack's webhook says it landed
  await hook({ event: "transfer.success", data: { reference: "FKP-10001", transfer_code: "TRF_1", amount: 426500 } });
  payout = await t.run(async (ctx) => (await ctx.db.query("payouts").first())!);
  expect(payout.status).toBe("sent");
  const farmEntries = await t.run(async (ctx) => (await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", orderId)).collect()).map((e) => [e.kind, e.status]));
  expect(farmEntries).toEqual([["hold", "done"], ["commission", "done"], ["farm_share", "done"], ["transfer_fee", "done"]]);

  // A second order, paid then cancelled by Farmkeke: the refund goes to Paystack, settles by webhook
  const second = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  await farmer.mutation(api.orders.farmer.accept, { orderId: second.orders[0].orderId });
  await shopper.action(api.payments.checkout.start, { checkoutId: second.checkoutId, method: "card" });
  const verified = await shopper.action(api.payments.checkout.verify, { checkoutId: second.checkoutId });
  expect(verified).toEqual({ status: "paid", paid: true });
  await as(t, s.admin).mutation(api.admin.orders.cancel, { orderId: second.orders[0].orderId, reason: "Rain" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(calls.find((c) => c.url.endsWith("/refund"))!.body).toMatchObject({ transaction: "CK-10002-1", amount: 450000 });
  let refund = await t.run(async (ctx) => (await ctx.db.query("refunds").first())!);
  expect(refund).toMatchObject({ status: "processing", providerRefundId: "77" });
  await hook({ event: "refund.processed", data: { id: 77, status: "processed", transaction_reference: "CK-10002-1", amount: 450000 } });
  refund = await t.run(async (ctx) => (await ctx.db.query("refunds").first())!);
  expect(refund.status).toBe("processed");
  // A refund event for nothing we know is kept for staff
  const unmatched = await hook({ event: "refund.processed", data: { id: 999, status: "processed", transaction_reference: "NOPE", amount: 100 } });
  expect(unmatched.status).toBe(200);
  expect(await t.run(async (ctx) => (await ctx.db.query("unmatchedPaymentEvents").collect()).length)).toBe(1);

  // A delivery bill paid through its link from another phone: Paystack sends the payer back to the pay page
  const bill = await placeDelivery(t, s, s.guest, { quantity: 1, email: "g@example.com" });
  await billDelivery(t, s, bill.orders[0]!.orderId, 120000);
  const token = await t.run(async (ctx) => (await ctx.db.get(bill.checkoutId))!.payToken!);
  await shopper.action(api.payments.checkout.start, { checkoutId: bill.checkoutId, method: "card", saveCard: true, payToken: token });
  const init = calls.filter((c) => c.url.endsWith("/transaction/initialize")).at(-1)!;
  expect(init.body).toMatchObject({ amount: 570000, callback_url: `https://farmkeke.com/pay/${token}` });
  // Someone else's bill is never saved to the payer's cards
  const attempt = await t.run(async (ctx) => (await ctx.db.query("paymentAttempts").collect()).at(-1)!);
  expect(attempt.saveCard).toBeUndefined();
  vi.unstubAllGlobals();
});

test("in-app Paystack: bill return link, checking while the page is open", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  delete process.env.PAYMENTS_TEST_STEP; // production: a key, and no test step
  const calls: { url: string; body: any }[] = [];
  let txAmount = 0;
  let txStatus = "abandoned";
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, body });
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transaction/initialize")) {
      txAmount = body.amount;
      return ok({ authorization_url: "https://checkout.paystack.com/abc", access_code: "abc", reference: body.reference });
    }
    if (url.includes("/transaction/verify/")) {
      const reference = decodeURIComponent(url.split("/transaction/verify/")[1]);
      return ok({ reference, status: txStatus, amount: txAmount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(), gateway_response: "Declined", customer: { email: "x@y.z" } });
    }
    if (url.endsWith("/split")) return ok({ split_code: "SPL_1" });
    return new Response(JSON.stringify({ status: false, message: "unexpected" }), { status: 400 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const lastAttempt = async () => await t.run(async (ctx) => (await ctx.db.query("paymentAttempts").collect()).at(-1)!);

  // A bill paid in the app goes back to the bill's own screen, which works for whoever paid it
  const bill = await placeDelivery(t, s, s.guest, { quantity: 1, email: "g@example.com" });
  await billDelivery(t, s, bill.orders[0]!.orderId, 120000);
  const token = await t.run(async (ctx) => (await ctx.db.get(bill.checkoutId))!.payToken!);
  await shopper.action(api.payments.checkout.start, { checkoutId: bill.checkoutId, method: "card", returnTo: "app", payToken: token });
  const init = calls.filter((c) => c.url.endsWith("/transaction/initialize")).at(-1)!;
  expect(init.body.callback_url).toContain(`/paystack/return?checkoutId=${bill.checkoutId}&payToken=${token}`);

  // Paystack calls a page nobody has finished "abandoned": that never settles from a check
  await shopper.action(api.payments.checkout.verify, { checkoutId: bill.checkoutId, payToken: token, open: true });
  await shopper.action(api.payments.checkout.verify, { checkoutId: bill.checkoutId, payToken: token });
  expect((await lastAttempt()).status).toBe("opened");
  // A declined card while the page is still open can be retried there: not settled yet
  txStatus = "failed";
  expect(await shopper.action(api.payments.checkout.verify, { checkoutId: bill.checkoutId, payToken: token, open: true })).toEqual({ status: "awaiting_payment", paid: false });
  expect((await lastAttempt()).status).toBe("opened");
  // Paid on the page: the check while it's open settles it
  txStatus = "success";
  expect(await shopper.action(api.payments.checkout.verify, { checkoutId: bill.checkoutId, payToken: token, open: true })).toEqual({ status: "paid", paid: true });

  const reference = (await lastAttempt()).reference;
  const page = await t.fetch(`/paystack/return?checkoutId=${bill.checkoutId}&payToken=${token}&reference=${reference}`);
  const html = await page.text();
  expect(html).toContain(`farmkeke://pay/${token}?reference=${reference}`);
  expect(html).toContain("Payment received");
  const pickupPage = await (await t.fetch(`/paystack/return?checkoutId=${bill.checkoutId}&reference=${reference}`)).text();
  expect(pickupPage).toContain(`farmkeke://checkout/pay/${bill.checkoutId}?reference=${reference}`);
  vi.unstubAllGlobals();
});

test("the farm only accepts (22 Nov 2026): shopper Collected, staff collected without a code, staff delivered, older orders moved by staff", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const farmer = as(t, s.farmerA);
  const admin = as(t, s.admin);
  const contact = { name: "Guest", phone: "08031112222", email: "guest@example.com" };
  const items = [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }];
  const pickup = async () => {
    const placed = await guest.mutation(api.checkout.place, { items, fulfilment: "pickup", expectedTotalKobo: 450000, contact });
    const orderId = placed.orders[0].orderId;
    await farmer.mutation(api.orders.farmer.accept, { orderId });
    await payTest(t, s.guest, placed.checkoutId);
    return orderId;
  };
  const statusOf = async (orderId: any) => (await t.run(async (ctx) => (await ctx.db.get(orderId))!)).status;

  // Pickup: the farm never scans; the shopper says they collected it, which starts the day to report
  const first = await pickup();
  await expect(as(t, s.account).mutation(api.orders.consumer.markCollected, { orderId: first })).rejects.toThrow(/NOT_FOUND/);
  await guest.mutation(api.orders.consumer.markCollected, { orderId: first });
  await guest.mutation(api.orders.consumer.markCollected, { orderId: first });
  const collected = await guest.query(api.orders.consumer.get, { orderId: first });
  // Held payments: saying they collected it also confirms it (the farm can be paid); problems can still be reported until then
  expect(collected).toMatchObject({ status: "collected", canMarkCollected: false, canReport: true, reportBy: null, canConfirmReceipt: false });
  expect(await t.run(async (ctx) => (await ctx.db.get(first))!)).toMatchObject({ confirmedVia: "shopper" });
  const events = await t.run(async (ctx) => await ctx.db.query("orderEvents").withIndex("by_orderId", (q) => q.eq("orderId", first)).collect());
  expect(events.map((e) => [e.kind, e.actorKind])).toEqual([
    ["placed", "guest"], ["accepted", "farmer"], ["ready_for_collection", "farmer"], ["bill_sent", "system"], ["paid", "system"], ["collected", "guest"],
  ]);
  // Staff marking it collected afterwards changes nothing
  expect(await admin.mutation(api.admin.dispatch.recordStep, { orderId: first, step: "collected_by_consumer" })).toEqual({ status: "collected" });
  // It still closes by itself a day later
  vi.advanceTimersByTime(25 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  expect(await statusOf(first)).toBe("completed");

  // Staff mark a pickup at the farm collected without the code (on the farm's word); a wrong code is still refused
  const second = await pickup();
  const board = await admin.query(api.admin.dispatch.board, { now: Date.now() });
  expect(board.atPickupPoint.map((r: any) => r.orderId)).toContain(second);
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: second, step: "collected_by_consumer", pickupCode: "0000" })).rejects.toThrow(/WRONG_PICKUP_CODE/);
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: second, step: "collected_from_farm" })).rejects.toThrow(/WRONG_STATUS/);
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: second, step: "collected_by_consumer", note: "The farm called" });
  expect(await statusOf(second)).toBe("collected");
  // On the farm's word only: not confirmed, so staff call the shopper before paying the farm
  expect((await t.run(async (ctx) => (await ctx.db.get(second))!)).confirmedAt).toBeUndefined();
  expect((await guest.query(api.orders.consumer.get, { orderId: second }))!.canConfirmReceipt).toBe(true);

  // Delivery: staff can mark a paid order delivered straight from "accepted" (no out-for-delivery step recorded)
  const placed = await placeDelivery(t, s, s.guest, { quantity: 1 });
  const delivery = placed.orders[0].orderId;
  await billDelivery(t, s, delivery);
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: delivery, step: "delivered" })).rejects.toThrow(/NOT_PAID_YET/);
  await payTest(t, s.guest, placed.checkoutId);
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: delivery, step: "ready_at_farm" })).rejects.toThrow(/WRONG_STATUS/);
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: delivery, step: "delivered" });
  expect(await statusOf(delivery)).toBe("delivered");
  // The shopper saying it arrived afterwards is harmless
  await guest.mutation(api.orders.consumer.markArrived, { orderId: delivery });

  // The shopper can say a paid delivery arrived before staff mark it out for delivery
  const placed2 = await placeDelivery(t, s, s.guest, { quantity: 1, phone: "0803 111 3333" });
  const early = placed2.orders[0].orderId;
  await billDelivery(t, s, early);
  await payTest(t, s.guest, placed2.checkoutId);
  await guest.mutation(api.orders.consumer.markArrived, { orderId: early });
  expect(await guest.query(api.orders.consumer.get, { orderId: early })).toMatchObject({ status: "delivered", canMarkArrived: false, canReport: true });
  // Staff marking it out for delivery afterwards is refused (it's already with the shopper)
  await expect(admin.mutation(api.admin.dispatch.recordStep, { orderId: early, step: "collected_from_farm" })).rejects.toThrow(/WRONG_STATUS/);

  // Older orders left in the farm's old steps: staff move them on from Dispatch
  const oldDelivery = await placeDelivery(t, s, s.guest, { quantity: 1, phone: "0803 111 4444" });
  const oldD = oldDelivery.orders[0].orderId;
  await billDelivery(t, s, oldD);
  await payTest(t, s.guest, oldDelivery.checkoutId);
  await t.run(async (ctx) => await ctx.db.patch(oldD, { status: "ready_for_rider", preparingAt: Date.now(), packedAt: Date.now(), readyAt: Date.now() }));
  const oldView = await farmer.query(api.orders.farmer.get, { orderId: oldD });
  expect(oldView).toMatchObject({ next: "rider_collecting" });
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: oldD, step: "collected_from_farm" });
  expect(await statusOf(oldD)).toBe("out_for_delivery");

  const oldPickup = await pickup();
  await t.run(async (ctx) => await ctx.db.patch(oldPickup, { status: "preparing", preparingAt: Date.now(), readyAt: undefined, collectBy: undefined, arrivedAt: undefined }));
  const stuck = await admin.query(api.admin.orders.stuck, { now: Date.now() });
  expect(stuck.find((r: any) => r._id === oldPickup)?.reason).toBe("not_ready");
  await admin.mutation(api.admin.dispatch.recordStep, { orderId: oldPickup, step: "ready_at_farm" });
  const oldReady = await guest.query(api.orders.consumer.get, { orderId: oldPickup });
  expect(oldReady).toMatchObject({ status: "ready_for_collection", canMarkCollected: true });
  expect(oldReady!.collectBy).toBeGreaterThan(Date.now());
});
