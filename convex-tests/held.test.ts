// Held payments (12 Dec 2026): every payment lands in Farmkeke's Paystack
// balance with no split. Each farm's share is held until the shopper (or the
// code at the farm, or staff by phone) confirms the order, then staff pay the
// farm from Admin, Money, Payouts by Paystack transfer (fee and any older
// refund debt off the payout). Refunds before then come out of the held share.
// Problems can be reported until the farm is paid. Orders paid under the old
// split (17 Nov to 12 Dec 2026) keep the day's report window.
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { modules } from "./modules";
import { as, deliver, paidOrder } from "./orderFlow";
import { afterTransferFee, payoutAmounts, paystackTransferFee } from "../convex/lib/payouts";
import { grantStaff } from "./staff";

beforeEach(() => {
  vi.useFakeTimers();
  delete process.env.PAYSTACK_SECRET_KEY;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete process.env.PAYSTACK_SECRET_KEY;
});

const HOUR = 3_600_000;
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
    const admin = await user({ name: "Sam Admin", email: "sam@example.com", staffRole: "super_admin" });
    const finance = await user({ name: "Fin", email: "fin@example.com", staffRole: "finance" });
    const support = await user({ name: "Sue", email: "sue@example.com", staffRole: "support" });
    const unitId = await ctx.db.insert("units", { slug: "basket", singular: "basket", plural: "baskets", sortOrder: 1, retired: false });
    const areaId = await ctx.db.insert("serviceAreas", { state: "Imo", name: "New Owerri", lga: "Owerri North", deliveryFeeKobo: 100000, active: true, sortOrder: 1 });
    const appId = await ctx.db.insert("farmerApplications", { userId: farmerA.id, status: "approved", categoryIds: [], seasons: [], collectionHours: [] });
    const farm = async (userId: any, name: string, code?: string) =>
      await ctx.db.insert("farms", {
        userId, applicationId: appId, name, phone: "+2348030000009", state: "Imo", lga: "Owerri North", address: "x",
        farmSize: "1_to_5", farmType: "crops", categoryIds: [], collectionAddress: "x", collectionHours: hours, leadTimeHours: 4,
        openDays: [0, 1, 2, 3, 4, 5, 6], holidayMode: false, bankCode: "058", bankName: "GTBank", accountNumber: "0123456789",
        accountName: name, status: "active", trusted: true, paystackSubaccountCode: code,
      });
    const farmA = await farm(farmerA.id, "Ada Greens", "ACCT_A");
    const farmB = await farm(farmerB.id, "Okafor Farms", "ACCT_B");
    const listing = async (farmId: any, name: string, priceKobo: number) =>
      await ctx.db.insert("listings", { farmId, status: "live", name, photoIds: [], units: [{ unitId, priceKobo, stock: 50, minOrder: 1 }], delivery: true, pickup: true, liveAt: Date.now() });
    const tomatoes = await listing(farmA, "Tomatoes", 450000);
    const yams = await listing(farmB, "Yams", 300000);
    return { guest, account, farmerA, farmerB, admin, finance, support, unitId, areaId, farmA, farmB, tomatoes, yams };
  });
}

test("one payment for two farms: no split; each farm's share is held, and debts and credits wait for the payout", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const calls: { url: string; body: any }[] = [];
  let txAmount = 0;
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, body });
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transaction/initialize")) {
      txAmount = body.amount;
      return ok({ authorization_url: "https://checkout.paystack.com/x", access_code: "x", reference: body.reference });
    }
    if (url.includes("/transaction/verify/")) {
      const reference = decodeURIComponent(url.split("/transaction/verify/")[1]!);
      return ok({ reference, status: "success", amount: txAmount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(), customer: { email: "x@y.z" } });
    }
    return new Response(JSON.stringify({ status: false, message: "unexpected" }), { status: 400 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  // Farm A owes ₦1,000 from an earlier refund; farm B has a ₦100 credit
  await t.run(async (ctx) => {
    await ctx.db.patch(s.farmA, { owedKobo: 100000 });
    await ctx.db.patch(s.farmB, { owedKobo: -10000 });
  });
  const shopper = as(t, s.account);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [
      { listingId: s.tomatoes, unitId: s.unitId, quantity: 2, priceKobo: 450000 },
      { listingId: s.yams, unitId: s.unitId, quantity: 1, priceKobo: 300000 },
    ],
    fulfilment: "pickup", expectedTotalKobo: 1200000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  const [a, b] = placed.orders;
  await expect(shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card" })).rejects.toThrow(/BILL_NOT_READY/);
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: a.orderId });
  // One bill for the checkout: it waits for every farm to answer
  await expect(shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card" })).rejects.toThrow(/BILL_NOT_READY/);
  await as(t, s.farmerB).mutation(api.orders.farmer.accept, { orderId: b.orderId });
  await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card" });
  expect(calls.some((c) => c.url.endsWith("/split"))).toBe(false);
  const init = calls.find((c) => c.url.endsWith("/transaction/initialize"))!.body;
  expect(init).toMatchObject({ amount: 1200000 });
  expect(init.split_code).toBeUndefined();
  // Each farm's share: its products less 5%; nothing taken for debts at payment
  const attempt = await t.run(async (ctx) => (await ctx.db.query("paymentAttempts").collect())[0]!);
  expect(attempt.split!.map((p) => [p.shareKobo, p.commissionKobo, p.recoveredKobo])).toEqual([[855000, 45000, 0], [285000, 15000, 0]]);
  expect(await shopper.action(api.payments.checkout.verify, { checkoutId: placed.checkoutId })).toEqual({ status: "paid", paid: true });
  const r = await t.run(async (ctx) => ({
    a: (await ctx.db.get(a.orderId))!, b: (await ctx.db.get(b.orderId))!,
    farmA: (await ctx.db.get(s.farmA))!, farmB: (await ctx.db.get(s.farmB))!,
  }));
  expect(r.a).toMatchObject({ escrow: "held", farmShareKobo: 855000, recoveredKobo: 0 });
  expect(r.b).toMatchObject({ escrow: "held", farmShareKobo: 285000, recoveredKobo: 0 });
  expect(r.a.heldAt).toBeDefined();
  expect([r.farmA.owedKobo, r.farmB.owedKobo]).toEqual([100000, -10000]);
  // The farm is told its money is held until the shopper confirms
  const told = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.side === "farm" && n.kind === "order_paid"));
  expect(told[0]!.body).toMatch(/held/i);
});

test("payout sums: Paystack's transfer fee by band, older debts and credits, never more than the shares", () => {
  expect([paystackTransferFee(1), paystackTransferFee(500000), paystackTransferFee(500001), paystackTransferFee(5000000), paystackTransferFee(5000001)]).toEqual([1000, 1000, 2500, 2500, 5000]);
  // The fee comes off the amount: what's sent sits in the fee's own band
  expect(afterTransferFee(501000)).toEqual({ feeKobo: 1000, amountKobo: 500000 });
  expect(afterTransferFee(502000)).toEqual({ feeKobo: 2500, amountKobo: 499500 });
  expect(payoutAmounts(855000, 0)).toEqual({ grossKobo: 855000, debtKobo: 0, feeKobo: 2500, amountKobo: 852500 });
  // A debt comes off; one bigger than the shares takes them all and leaves the rest owed
  expect(payoutAmounts(285000, 100000)).toEqual({ grossKobo: 285000, debtKobo: 100000, feeKobo: 1000, amountKobo: 184000 });
  expect(payoutAmounts(285000, 900000)).toMatchObject({ debtKobo: 285000, amountKobo: 0 });
  // A credit is added
  expect(payoutAmounts(285000, -10000)).toEqual({ grossKobo: 285000, debtKobo: -10000, feeKobo: 1000, amountKobo: 294000 });
  // Less than the fee: nothing to send
  expect(payoutAmounts(500, 0)).toMatchObject({ amountKobo: 0 });
});

test("subaccounts: created, updated on a bank change, failures told to staff once, retried by the cron", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const calls: { url: string; method: string; body: any }[] = [];
  let fail: string | null = null;
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string; method?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method: init?.method ?? "GET", body });
    if (fail) return new Response(JSON.stringify({ status: false, message: fail }), { status: 400 });
    return new Response(JSON.stringify({ status: true, message: "ok", data: { subaccount_code: "ACCT_NEW" } }), { status: 200 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  await t.run(async (ctx) => await ctx.db.patch(s.farmA, { paystackSubaccountCode: undefined }));

  await t.action(internal.payments.subaccounts.sync, { farmId: s.farmA });
  expect(calls[0]).toMatchObject({
    method: "POST",
    body: { business_name: "Ada Greens", settlement_bank: "058", account_number: "0123456789", percentage_charge: 5, primary_contact_phone: "+2348030000009" },
  });
  expect(calls[0]!.url.endsWith("/subaccount")).toBe(true);
  let farm = await t.run(async (ctx) => (await ctx.db.get(s.farmA))!);
  expect(farm.paystackSubaccountCode).toBe("ACCT_NEW");
  expect(farm.subaccountSyncedAt).toBeDefined();

  // A new bank account updates the same subaccount
  await t.run(async (ctx) => await ctx.db.patch(s.farmA, { accountNumber: "9876543210" }));
  await t.action(internal.payments.subaccounts.sync, { farmId: s.farmA });
  expect(calls[1]).toMatchObject({ method: "PUT", body: { account_number: "9876543210" } });
  expect(calls[1]!.url.endsWith("/subaccount/ACCT_NEW")).toBe(true);

  // Paystack refuses: staff hear once, not on every retry
  fail = "Account details are invalid";
  await t.action(internal.payments.subaccounts.sync, { farmId: s.farmA });
  await t.action(internal.payments.subaccounts.sync, { farmId: s.farmA });
  farm = await t.run(async (ctx) => (await ctx.db.get(s.farmA))!);
  expect(farm.subaccountError).toBe("Account details are invalid");
  const alerts = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.kind === "subaccount_failed"));
  expect(alerts).toHaveLength(1);
  expect(alerts[0]).toMatchObject({ side: "staff", title: "Paystack subaccount failed for Ada Greens" });

  // The hourly sweep retries farms with a problem or no subaccount
  expect(await t.mutation(internal.payments.subaccounts.syncMissing, {})).toEqual({ scheduled: 1 });
  fail = null;
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  farm = await t.run(async (ctx) => (await ctx.db.get(s.farmA))!);
  expect(farm.subaccountError).toBeUndefined();
  expect(await t.mutation(internal.payments.subaccounts.syncMissing, {})).toEqual({ scheduled: 0 });

  // Without a Paystack key nothing is sent
  delete process.env.PAYSTACK_SECRET_KEY;
  calls.length = 0;
  await t.action(internal.payments.subaccounts.sync, { farmId: s.farmB });
  expect(calls).toHaveLength(0);
});

test("problems can be reported until the farm is paid, however long after delivery; full refunds while held", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const admin = as(t, s.admin);
  // Delivered, closed a day later, still held: reportable days on
  const orderId = await paidOrder(t, s, s.guest, "delivery", 1, "g@example.com");
  await deliver(t, s, orderId);
  vi.advanceTimersByTime(25 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  expect(await t.run(async (ctx) => (await ctx.db.get(orderId))!.status)).toBe("completed");
  vi.advanceTimersByTime(5 * 24 * HOUR);
  expect((await guest.query(api.orders.consumer.get, { orderId }))!).toMatchObject({ canReport: true, reportBy: null });
  const { disputeId } = await guest.mutation(api.disputes.open, { orderId, itemIndexes: [], note: "Never came", photoIds: [], reason: "not_received" });
  expect(await t.run(async (ctx) => (await ctx.db.get(orderId))!.status)).toBe("disputed");
  // A reported problem isn't ready to pay
  const queue = await as(t, s.finance).query(api.admin.payouts.queue, {});
  expect(queue.problems.map((o: any) => o.orderId)).toEqual([orderId]);
  expect(queue.ready).toEqual([]);

  // Refunded in full; the rider was at fault, so the farm is still paid its held share
  await admin.mutation(api.admin.disputes.resolve, { disputeId, outcome: "refunded", note: "Refunded", reason: "Rider lost it", chargeFarm: false });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const r = await t.run(async (ctx) => ({
    order: (await ctx.db.get(orderId))!,
    refund: (await ctx.db.query("refunds").collect())[0]!,
    farm: (await ctx.db.get(s.farmA))!,
  }));
  expect(r.order).toMatchObject({ status: "cancelled", escrow: "held", farmShareKobo: 427500, confirmedVia: "staff" });
  expect(r.refund).toMatchObject({ kind: "full", amountKobo: 550000, status: "processed" });
  expect(r.refund.farmDebtKobo ?? 0).toBe(0);
  expect(r.farm.owedKobo ?? 0).toBe(0);
  expect((await as(t, s.finance).query(api.admin.payouts.queue, {})).ready[0]).toMatchObject({ grossKobo: 427500 });

  // The farm's fault: refunded in full from the held share, nothing left to pay and nothing owed
  const second = await paidOrder(t, s, s.guest, "delivery", 1, "g@example.com");
  await deliver(t, s, second);
  const opened = await guest.mutation(api.disputes.open, { orderId: second, itemIndexes: [0], note: "All rotten", photoIds: [], reason: "damaged" });
  await admin.mutation(api.admin.disputes.resolve, { disputeId: opened.disputeId, outcome: "refunded", note: "Refunded", reason: "Rotten" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(second))!)).toMatchObject({ status: "cancelled", escrow: "refunded", farmShareKobo: 0 });
  expect((await t.run(async (ctx) => ctx.db.get(s.farmA)))!.owedKobo ?? 0).toBe(0);
});

test("confirming by phone and releasing need Pay farms: Founder and Finance can, Support can't; every step audited", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.guest, "delivery", 1, "g@example.com");
  await deliver(t, s, orderId);
  const support = as(t, s.support);
  const finance = as(t, s.finance);
  // Support can see Money but not move it
  await expect(support.mutation(api.admin.payouts.confirmByPhone, { orderId, note: "Called" })).rejects.toThrow();
  await expect(finance.mutation(api.admin.payouts.confirmByPhone, { orderId, note: "  " })).rejects.toThrow();
  // Not delivered yet can't be confirmed
  const early = await paidOrder(t, s, s.guest, "delivery", 1, "g@example.com");
  await expect(finance.mutation(api.admin.payouts.confirmByPhone, { orderId: early, note: "Called" })).rejects.toThrow();

  await finance.mutation(api.admin.payouts.confirmByPhone, { orderId, note: "Called the shopper: all fine" });
  expect(await t.run(async (ctx) => (await ctx.db.get(orderId))!)).toMatchObject({ confirmedVia: "staff", confirmNote: "Called the shopper: all fine" });
  await expect(support.mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [orderId] })).rejects.toThrow();
  const { payoutId } = await as(t, s.admin).mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [orderId] });
  // A farm's own orders only
  await expect(finance.mutation(api.admin.payouts.release, { farmId: s.farmB, orderIds: [early] })).rejects.toThrow(/NOT_FOUND/);
  const audit = await t.run(async (ctx) => (await ctx.db.query("auditLog").collect()).map((a) => a.action));
  expect(audit).toEqual(expect.arrayContaining(["order.confirm_by_phone", "payout.release"]));
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(payoutId))!.status)).toBe("sent");
});

test("a payout Paystack refuses: marked failed, the farm is told, staff send it again with a fresh reference", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  let refuse = true;
  const transfers: any[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transferrecipient")) return ok({ recipient_code: "RCP_A" });
    if (url.endsWith("/transfer")) {
      transfers.push(body);
      if (refuse) return new Response(JSON.stringify({ status: false, message: "Your balance is not enough to fulfil this request" }), { status: 400 });
      return ok({ transfer_code: "TRF_2", status: "success" });
    }
    return new Response(JSON.stringify({ id: "x" }), { status: 200 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  // Paid in test mode, then a live key for the payout
  delete process.env.PAYSTACK_SECRET_KEY;
  const orderId = await paidOrder(t, s, s.account, "pickup", 1);
  await deliver(t, s, orderId);
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const finance = as(t, s.finance);
  const { payoutId } = await finance.mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [orderId] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  let payout = await t.run(async (ctx) => (await ctx.db.get(payoutId))!);
  expect(payout).toMatchObject({ status: "failed", failureReason: "Your balance is not enough to fulfil this request" });
  const failedNote = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).find((n) => n.kind === "payout_failed"));
  expect(failedNote).toMatchObject({ side: "farm" });
  // The order stays paid out (not held again) while staff deal with it
  expect(await t.run(async (ctx) => (await ctx.db.get(orderId))!)).toMatchObject({ escrow: "released", payoutId });
  expect((await as(t, s.farmerA).query(api.orders.farmer.get, { orderId }))!.payout).toMatchObject({ stage: "payout_failed" });

  refuse = false;
  await expect(finance.mutation(api.admin.payouts.retry, { payoutId, reason: " " })).rejects.toThrow();
  await finance.mutation(api.admin.payouts.retry, { payoutId, reason: "Topped up the balance" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  payout = await t.run(async (ctx) => (await ctx.db.get(payoutId))!);
  expect(payout).toMatchObject({ status: "sent", reference: "FKP-10001-2" });
  expect(transfers.map((x) => x.reference)).toEqual(["FKP-10001", "FKP-10001-2"]);
  await expect(finance.mutation(api.admin.payouts.retry, { payoutId, reason: "again" })).rejects.toThrow(/WRONG_STATUS/);
});

test("farmer earnings: expected payouts as a reference, then paid; the fee; the dashboard", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const farmer = as(t, s.farmerA);
  // Three paid orders: one collected (confirmed by the code), one refunded by Farmkeke, one still to collect
  const first = await paidOrder(t, s, s.account, "pickup", 1);
  await deliver(t, s, first);
  const second = await paidOrder(t, s, s.account, "pickup", 1);
  await as(t, s.admin).mutation(api.admin.orders.cancel, { orderId: second, reason: "Farm can't supply" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  await paidOrder(t, s, s.account, "pickup", 1);

  let summary = (await farmer.query(api.earnings.summary, {}))!;
  expect(summary).toMatchObject({
    earnedKobo: 0, paidOrders: 0, owedKobo: 0, paystack: "test",
    expected: { totalKobo: 855000, readyKobo: 427500, waitingKobo: 427500, problemKobo: 0, orders: 2 },
    payouts: [],
  });
  expect((await farmer.query(api.orders.farmer.dashboard, {}))!).toMatchObject({ expectedKobo: 855000, owedKobo: 0 });
  expect((await farmer.query(api.orders.farmer.get, { orderId: first }))!.payout).toMatchObject({ stage: "ready", shareKobo: 427500 });
  expect((await farmer.query(api.orders.farmer.get, { orderId: second }))!.payout).toMatchObject({ stage: "nothing_due" });

  await as(t, s.finance).mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [first] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  summary = (await farmer.query(api.earnings.summary, {}))!;
  expect(summary).toMatchObject({
    earnedKobo: 427500, paidOrders: 1,
    expected: { totalKobo: 427500, readyKobo: 0, waitingKobo: 427500, orders: 1 },
  });
  expect(summary.payouts).toHaveLength(1);
  expect(summary.payouts[0]).toMatchObject({ amountKobo: 426500, feeKobo: 1000, status: "sent", orders: 1 });
  const tx = await farmer.query(api.earnings.transactions, { paginationOpts: { numItems: 20, cursor: null } });
  const directions = tx.page.map((e: any) => [e.kind, e.direction]);
  expect(directions).toContainEqual(["transfer_fee", "fee"]);
  expect(directions).toContainEqual(["farm_share", "in"]);
  // The farm's own view of an order shows its share and the fee
  const view = (await farmer.query(api.orders.farmer.get, { orderId: first }))!;
  expect(view.money).toMatchObject({ productKobo: 450000, feeKobo: 22500, netKobo: 427500 });
  expect(view.payout).toMatchObject({ stage: "paid" });
  // Another farm sees none of it
  expect(await as(t, s.farmerB).query(api.earnings.summary, {})).toMatchObject({ earnedKobo: 0, paidOrders: 0, expected: { totalKobo: 0 } });

  // Audit PERF-01: the totals kept on the farm match a full recount of the ledger
  const kept = (await t.run(async (ctx) => (await ctx.db.get(s.farmA))!.ledgerTotals))!;
  expect(kept).toMatchObject({ earnedKobo: 427500, paidOrders: 1, complete: true });
  await t.run(async (ctx) => ctx.db.patch(s.farmA, { ledgerTotals: undefined }));
  expect((await farmer.query(api.earnings.summary, {}))!).toMatchObject({ earnedKobo: 427500, paidOrders: 1 });
  await t.mutation(internal.maintenance.backfillLedgerTotals, {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect((await t.run(async (ctx) => (await ctx.db.get(s.farmA))!.ledgerTotals))).toMatchObject({ ...kept });
});

test("a farm's order cancelled after the bill went out: the bill is re-totalled; with nothing left it closes", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const admin = as(t, s.admin);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [
      { listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 },
      { listingId: s.yams, unitId: s.unitId, quantity: 1, priceKobo: 300000 },
    ],
    fulfilment: "pickup", expectedTotalKobo: 750000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  const [a, b] = placed.orders;
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: a.orderId });
  await as(t, s.farmerB).mutation(api.orders.farmer.accept, { orderId: b.orderId });
  const checkout = async () => (await t.run(async (ctx) => await ctx.db.get(placed.checkoutId)))!;
  expect(await checkout()).toMatchObject({ status: "awaiting_payment", totalKobo: 750000 });

  // Farmkeke cancels farm B's order before the shopper pays: the bill drops to farm A's order
  await admin.mutation(api.admin.orders.cancel, { orderId: b.orderId, reason: "Farm B ran out" });
  expect(await checkout()).toMatchObject({ status: "awaiting_payment", totalKobo: 450000, itemsTotalKobo: 450000 });
  const changed = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n) => n.title.includes("changed")));
  expect(changed).toHaveLength(1);
  expect(changed[0]!.body).toContain("₦4,500");
  const bill = await shopper.query(api.payments.checkout.get, { checkoutId: placed.checkoutId });
  expect(bill).toMatchObject({ totalKobo: 450000 });
  await shopper.mutation(api.payments.checkout.markPaidTest, { checkoutId: placed.checkoutId });
  const after = await t.run(async (ctx) => ({ a: (await ctx.db.get(a.orderId))!, b: (await ctx.db.get(b.orderId))!, refunds: await ctx.db.query("refunds").collect() }));
  expect(after.a).toMatchObject({ escrow: "held", farmShareKobo: 427500 });
  expect(after.b).toMatchObject({ status: "cancelled", escrow: "none" });
  expect(after.refunds).toHaveLength(0);

  // Every order cancelled after the bill: the checkout closes and can't be paid
  const second = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: second.orders[0].orderId });
  await admin.mutation(api.admin.orders.cancel, { orderId: second.orders[0].orderId, reason: "Gone bad" });
  expect((await t.run(async (ctx) => await ctx.db.get(second.checkoutId)))!).toMatchObject({ status: "abandoned", abandonReason: "no_orders_left" });
  await expect(shopper.mutation(api.payments.checkout.markPaidTest, { checkoutId: second.checkoutId })).rejects.toThrow(/CHECKOUT_EXPIRED/);
});

test("paid on Paystack after one farm's order was cancelled: the shopper is refunded for it from the money held, the farm owes nothing", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const calls: { url: string; body: any }[] = [];
  let txAmount = 0;
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, body });
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/split")) return ok({ split_code: "SPL_1" });
    if (url.endsWith("/transaction/initialize")) {
      txAmount = body.amount;
      return ok({ authorization_url: "https://checkout.paystack.com/x", access_code: "x", reference: body.reference });
    }
    if (url.includes("/transaction/verify/")) {
      const reference = decodeURIComponent(url.split("/transaction/verify/")[1]!);
      return ok({ reference, status: "success", amount: txAmount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(), customer: { email: "x@y.z" } });
    }
    if (url.endsWith("/refund")) return ok({ id: 91, status: "pending" });
    return new Response(JSON.stringify({ status: false, message: "unexpected" }), { status: 400 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [
      { listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 },
      { listingId: s.yams, unitId: s.unitId, quantity: 1, priceKobo: 300000 },
    ],
    fulfilment: "pickup", expectedTotalKobo: 750000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  const [a, b] = placed.orders;
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: a.orderId });
  await as(t, s.farmerB).mutation(api.orders.farmer.accept, { orderId: b.orderId });
  // The shopper opens Paystack for both farms' orders
  await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card" });
  expect(calls.find((c) => c.url.endsWith("/transaction/initialize"))!.body).toMatchObject({ amount: 750000 });
  // Farmkeke cancels farm B's order while the payment page is open, then the shopper pays the old total
  await as(t, s.admin).mutation(api.admin.orders.cancel, { orderId: b.orderId, reason: "Farm B ran out" });
  expect(await shopper.action(api.payments.checkout.verify, { checkoutId: placed.checkoutId })).toEqual({ status: "paid", paid: true });
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  const r = await t.run(async (ctx) => ({
    a: (await ctx.db.get(a.orderId))!,
    b: (await ctx.db.get(b.orderId))!,
    farmB: (await ctx.db.get(s.farmB))!,
    refunds: await ctx.db.query("refunds").collect(),
    ledgerB: (await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", b.orderId)).collect()).map((e) => [e.kind, e.amountKobo]),
  }));
  // Pickup at the farm: ready to collect since it was accepted (22 Nov 2026)
  expect(r.a).toMatchObject({ status: "ready_for_collection", escrow: "held", farmShareKobo: 427500 });
  // Farm B's order was cancelled: nothing is held for it, and the shopper gets its whole order back
  expect(r.b).toMatchObject({ status: "cancelled", escrow: "refunded", farmShareKobo: 0 });
  expect(r.farmB.owedKobo ?? 0).toBe(0);
  expect(r.refunds).toHaveLength(1);
  expect(r.refunds[0]).toMatchObject({ orderId: b.orderId, kind: "full", amountKobo: 300000 });
  expect(r.refunds[0]!.farmDebtKobo).toBeUndefined();
  expect(calls.find((c) => c.url.endsWith("/refund"))!.body).toMatchObject({ amount: 300000 });
  expect(r.ledgerB.map((e) => e[0])).not.toContain("farm_debt");
  expect(r.ledgerB).toContainEqual(["refund", 300000]);
});

test("approving a farm makes no Paystack subaccount (payouts go by transfer); a saved-card payment has no split and is held", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const calls: { url: string; method: string; body: any }[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string; method?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method: init?.method ?? "GET", body });
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/subaccount")) return ok({ subaccount_code: "ACCT_GREEN" });
    if (url.endsWith("/transaction/charge_authorization")) {
      return ok({ reference: body.reference, status: "success", amount: body.amount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(),
        authorization: { authorization_code: body.authorization_code, card_type: "visa", last4: "4081", exp_month: "12", exp_year: "2030", reusable: true, signature: "SIG_1" },
        customer: { email: "ada@example.com" } });
    }
    // Emails and texts: accepted, not checked here
    return new Response(JSON.stringify({ id: "x" }), { status: 200 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const app = await t.run(async (ctx) => {
    const id = await ctx.db.insert("users", { name: "Bola Ade", email: "bola@example.com" });
    const appId = await ctx.db.insert("farmerApplications", {
      userId: id, status: "submitted", reference: "FA-10001", farmName: "Green Acres", nin: "12345678901", phone: "+2348030000044", state: "Imo", lga: "Owerri North",
      address: "12 Ring Road", farmSize: "1_to_5", farmType: "crops", categoryIds: [await ctx.db.insert("categories", { name: "Vegetables", slug: "veg", illustration: "veg", sortOrder: 1, hidden: false })],
      mainCrops: "Peppers", seasons: ["all_year"], collectionAddress: "12 Ring Road", collectionHours: hours, leadTimeHours: 4,
      bankCode: "058", bankName: "GTBank", accountNumber: "0123456780", accountName: "Bola Ade", submittedAt: Date.now(),
    } as any);
    for (const kind of ["government_id", "farm_photo", "farm_photo", "farm_photo", "proof_of_address", "association_letter"] as const) {
      const storageId = await ctx.storage.store(new Blob(["x"]));
      await ctx.db.insert("farmerDocuments", { userId: id, applicationId: appId, kind, storageId, status: "pending" });
    }
    return { id, appId };
  });
  await as(t, s.admin).mutation(api.admin.farmerRequests.approve, { applicationId: app.appId, reason: "All checks passed" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const farm = await t.run(async (ctx) => await ctx.db.query("farms").withIndex("by_userId", (q) => q.eq("userId", app.id)).unique());
  expect(farm).toMatchObject({ name: "Green Acres", bankCode: "058", accountNumber: "0123456780" });
  expect(farm!.paystackSubaccountCode).toBeUndefined();
  expect(calls.some((c) => c.url.includes("/subaccount"))).toBe(false);

  // A saved card: charge_authorization with no split, paid at once and held
  const cardId = await t.run(async (ctx) =>
    await ctx.db.insert("savedCards", { userId: s.account.id, authorizationCode: "AUTH_SAVED", email: "ada@example.com", brand: "visa", last4: "4081", expMonth: "12", expYear: "2030" }),
  );
  const shopper = as(t, s.account);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: placed.orders[0].orderId });
  await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "saved_card", savedCardId: cardId });
  const charge = calls.find((c) => c.url.endsWith("/transaction/charge_authorization"))!.body;
  expect(charge).toMatchObject({ amount: 450000, authorization_code: "AUTH_SAVED" });
  expect(charge.split_code).toBeUndefined();
  expect(await t.run(async (ctx) => (await ctx.db.get(placed.orders[0].orderId))!)).toMatchObject({ escrow: "held", farmShareKobo: 427500 });
});

test("orders paid under the old split keep the day's report window: open just before, closed just after; pickup can't be marked arrived", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const guest = as(t, s.guest);
  const report = (orderId: any) => guest.mutation(api.disputes.open, { orderId, itemIndexes: [0], note: "Soft", photoIds: [], reason: "damaged" });
  // Paid before held payments: Paystack already sent the farm its share
  const legacy = (orderId: any) =>
    t.run(async (ctx) => ctx.db.patch(orderId, { escrow: "released", heldAt: undefined, confirmedAt: undefined, confirmedVia: undefined } as any));
  const late = await paidOrder(t, s, s.guest, "pickup", 1, "g@example.com");
  await legacy(late);
  await deliver(t, s, late);
  await expect(guest.mutation(api.orders.consumer.markArrived, { orderId: late })).rejects.toThrow(/NOT_OUT_FOR_DELIVERY/);
  vi.advanceTimersByTime(24 * HOUR + 60_000);
  await expect(report(late)).rejects.toThrow(/REPORT_WINDOW_CLOSED/);

  const inTime = await paidOrder(t, s, s.guest, "pickup", 1, "g@example.com");
  await legacy(inTime);
  await deliver(t, s, inTime);
  vi.advanceTimersByTime(24 * HOUR - 60_000);
  const view = (await guest.query(api.orders.consumer.get, { orderId: inTime }))!;
  expect(view.canReport).toBe(true);
  expect(view.reportBy! - Date.now()).toBe(60_000);
  await report(inTime);
  expect((await t.run(async (ctx) => (await ctx.db.get(inTime))!)).status).toBe("disputed");
});

test("a payment method Paystack hasn't switched on: the payment opens with every method instead; refused both ways, staff see why", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const inits: any[] = [];
  let refuseAll = false;
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    const no = (message: string) => new Response(JSON.stringify({ status: false, message }), { status: 400 });
    if (url.endsWith("/transaction/initialize")) {
      inits.push(body);
      if (refuseAll) return no("Invalid amount");
      if (body.channels) return no("No active channel(s) provided");
      return ok({ authorization_url: "https://checkout.paystack.com/x", access_code: "x", reference: body.reference });
    }
    return no("unexpected");
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup", expectedTotalKobo: 450000, contact: { name: "Ada Obi", phone: "08031112222" },
  });
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: placed.orders[0].orderId });

  const opened = await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "bank_transfer" });
  expect(opened.accessCode).toBe("x");
  expect(inits.map((b) => b.channels)).toEqual([["bank_transfer"], undefined]);
  // The same reference and amount both times
  expect(inits[1]).toMatchObject({ reference: inits[0].reference, amount: 450000 });
  const first = await t.run(async (ctx) => (await ctx.db.query("paymentAttempts").collect())[0]!);
  expect(first.status).toBe("opened");

  refuseAll = true;
  await expect(shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "ussd" })).rejects.toThrow(/PAYMENT_START_FAILED/);
  const failed = await as(t, s.admin).query(api.admin.money.failedPayments, {});
  expect(failed).toHaveLength(1);
  expect(failed[0]).toMatchObject({ method: "ussd", amountKobo: 450000, reason: "Invalid amount" });
  // Shoppers can't see it
  await expect(shopper.query(api.admin.money.failedPayments, {})).rejects.toThrow();
});

test("a small farm share is held like any other (no ₦100 split minimum); one smaller than the transfer fee can't be sent alone", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const listing = (priceKobo: number) =>
    t.run(async (ctx) =>
      ctx.db.insert("listings", { farmId: s.farmA, status: "live", name: "Peppers", photoIds: [], units: [{ unitId: s.unitId, priceKobo, stock: 50, minOrder: 1 }], delivery: true, pickup: true, liveAt: Date.now() }),
    );
  const shopper = as(t, s.account);
  const buy = async (listingId: any, priceKobo: number) => {
    const placed = await shopper.mutation(api.checkout.place, {
      items: [{ listingId, unitId: s.unitId, quantity: 1, priceKobo }],
      fulfilment: "pickup", expectedTotalKobo: priceKobo, contact: { name: "Ada Obi", phone: "08031112222" },
    });
    const orderId = placed.orders[0].orderId;
    await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId });
    await shopper.mutation(api.payments.checkout.markPaidTest, { checkoutId: placed.checkoutId });
    await deliver(t, s, orderId);
    return orderId;
  };
  const finance = as(t, s.finance);

  // ₦5 of peppers: the farm's ₦4.75 is held, but it's less than the ₦10 fee
  const tiny = await buy(await listing(500), 500);
  expect(await t.run(async (ctx) => (await ctx.db.get(tiny))!)).toMatchObject({ escrow: "held", farmShareKobo: 475, recoveredKobo: 0 });
  expect((await finance.query(api.admin.payouts.queue, {})).ready[0]).toMatchObject({ grossKobo: 475, amountKobo: 0, canRelease: false });
  await expect(finance.mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [tiny] })).rejects.toThrow(/NOTHING_TO_SEND/);

  // With the farm's next order, one transfer covers both
  const next = await buy(await listing(10000), 10000);
  const ready = (await finance.query(api.admin.payouts.queue, {})).ready[0]!;
  expect(ready).toMatchObject({ grossKobo: 475 + 9500, feeKobo: 1000, amountKobo: 475 + 9500 - 1000, canRelease: true });
  expect(ready.orders.map((o: any) => o.orderId).sort()).toEqual([tiny, next].sort());
  await finance.mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [tiny, next] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const payouts = await t.run(async (ctx) => ctx.db.query("payouts").collect());
  expect(payouts).toHaveLength(1);
  expect(payouts[0]).toMatchObject({ status: "sent", amountKobo: 8975 });
});

test("Paystack's transfer webhooks: failed or reversed marks the payout failed and the farm is told; the cron re-sends a stalled one, then gives up", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  let hang = false;
  vi.stubGlobal("fetch", async (url: string) => {
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transferrecipient")) return ok({ recipient_code: "RCP_A" });
    if (url.endsWith("/transfer")) {
      if (hang) throw new Error("network down");
      return ok({ transfer_code: "TRF_9", status: "pending" });
    }
    return new Response(JSON.stringify({ id: "x" }), { status: 200 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  delete process.env.PAYSTACK_SECRET_KEY;
  const orderId = await paidOrder(t, s, s.account, "pickup", 1);
  await deliver(t, s, orderId);
  // The shopper is asked to confirm only while an order waits for it: this one is confirmed already
  await expect(as(t, s.finance).mutation(api.admin.payouts.remindShopper, { orderId })).rejects.toThrow(/CANNOT_CONFIRM/);
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  const { payoutId, reference } = await as(t, s.finance).mutation(api.admin.payouts.release, { farmId: s.farmA, orderIds: [orderId] });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(payoutId))!)).toMatchObject({ status: "pending", transferCode: "TRF_9" });
  await t.mutation(internal.payments.payouts.settleTransfer, { event: "transfer.reversed", reference, reason: "Account closed" });
  const failed = await t.run(async (ctx) => ({
    payout: (await ctx.db.get(payoutId))!,
    entries: (await ctx.db.query("ledgerEntries").withIndex("by_orderId", (q) => q.eq("orderId", orderId)).collect()).filter((e) => e.payoutId === payoutId),
    note: (await ctx.db.query("notifications").collect()).find((n) => n.kind === "payout_failed"),
  }));
  expect(failed.payout.status).toBe("failed");
  expect(failed.entries.every((e) => e.status === "failed")).toBe(true);
  expect(failed.note).toMatchObject({ side: "farm" });
  // An unknown reference changes nothing
  await t.mutation(internal.payments.payouts.settleTransfer, { event: "transfer.success", reference: "FKP-99999" });

  // Sent again, but the send stalls: the cron re-sends it, and after 5 tries marks it failed for staff
  hang = true;
  await as(t, s.finance).mutation(api.admin.payouts.retry, { payoutId, reason: "New account" });
  for (let i = 0; i < 6; i++) {
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    vi.advanceTimersByTime(HOUR);
    await t.mutation(internal.payments.processor.run, {});
  }
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await t.run(async (ctx) => (await ctx.db.get(payoutId))!)).toMatchObject({ status: "failed" });
});

test("a shopper who hasn't confirmed can be reminded; a farmer with money still held can't delete their account", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.guest, "delivery", 1, "g@example.com");
  await deliver(t, s, orderId);
  await as(t, s.finance).mutation(api.admin.payouts.remindShopper, { orderId });
  const asked = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).find((n) => n.kind === "confirm_receipt"));
  expect(asked).toMatchObject({ side: "shop" });
  await expect(as(t, s.support).mutation(api.admin.payouts.remindShopper, { orderId })).rejects.toThrow();

  // Closed, but its money is still held for the farm: the account stays until it's paid out
  vi.advanceTimersByTime(25 * HOUR);
  await t.mutation(internal.orders.system.flagUnconfirmed, {});
  expect(await t.run(async (ctx) => (await ctx.db.get(orderId))!.status)).toBe("completed");
  expect(await t.mutation(internal.accountsInternal.deleteUserData, { userId: s.farmerA.id })).toBe("waiting_for_orders");
});
