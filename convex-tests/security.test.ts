// Security review (25 Oct 2026): attacks on the backend, run against a
// local test deployment. Each test plays an attacker who is signed out, a
// guest, another shopper, another farm, or staff with too small a role, and
// checks the backend refuses. The functions here are the ones the app, the
// website and the Admin Portal call directly.
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { modules } from "./modules";
import { billDelivery, deliver, paidOrder, placeDelivery } from "./orderFlow";
import { grantStaff } from "./staff";
import { codeHash } from "../convex/lib/codeHash";

beforeEach(() => {
  vi.useFakeTimers();
  delete process.env.PAYSTACK_SECRET_KEY;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete process.env.PAYSTACK_SECRET_KEY;
});

const hours = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, opens: "07:00", closes: "19:00" }));
type T = ReturnType<typeof convexTest>;
type U = { id: any; sessionId: any };
const page = { cursor: null, numItems: 50 };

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
    const attacker = await user({ name: "Mallory", email: "mallory@example.com" });
    const farmerA = await user({ name: "Farmer A", email: "a@example.com", phone: "+2348030000001" });
    const farmerB = await user({ name: "Farmer B", email: "b@example.com", phone: "+2348030000002" });
    const admin = await user({ name: "Sam Admin", email: "sam@example.com", staffRole: "super_admin" });
    const support = await user({ name: "Sue Support", email: "sue@example.com", staffRole: "support" });
    // Staff who signed in with the password but never entered the emailed code
    const halfStaff = await user({ name: "Hal", email: "hal@example.com" });
    const unitId = await ctx.db.insert("units", { slug: "basket", singular: "basket", plural: "baskets", sortOrder: 1, retired: false });
    const areaId = await ctx.db.insert("serviceAreas", { state: "Imo", name: "New Owerri", lga: "Owerri North", deliveryFeeKobo: 100000, active: true, sortOrder: 1 });
    const categoryId = await ctx.db.insert("categories", { slug: "vegetables", name: "Vegetables", illustration: "vegetables", sortOrder: 1, hidden: false });
    const appId = await ctx.db.insert("farmerApplications", { userId: farmerA.id, status: "approved", categoryIds: [], seasons: [], collectionHours: [] } as any);
    const farm = async (userId: any, name: string) =>
      await ctx.db.insert("farms", {
        userId, applicationId: appId, name, phone: "+2348030000009", state: "Imo", lga: "Owerri North", address: "x",
        farmSize: "1_to_5", farmType: "crops", categoryIds: [], collectionAddress: "x", collectionHours: hours, leadTimeHours: 4,
        openDays: [0, 1, 2, 3, 4, 5, 6], holidayMode: false, bankCode: "058", bankName: "GTBank", accountNumber: "0123456789",
        accountName: name, status: "active", trusted: true, paystackSubaccountCode: `ACCT_${name.split(" ")[0]}`,
      });
    const farmA = await farm(farmerA.id, "Ada Greens");
    const farmB = await farm(farmerB.id, "Okafor Farms");
    const tomatoes = await ctx.db.insert("listings", { farmId: farmA, status: "live", name: "Tomatoes", photoIds: [], units: [{ unitId, priceKobo: 450000, stock: 50, minOrder: 1 }], delivery: true, pickup: true, liveAt: Date.now() });
    // A staff member whose session never passed the emailed code
    const role = await ctx.db.query("staffRoles").withIndex("by_key", (q) => q.eq("key", "founder")).unique();
    await ctx.db.insert("staffMembers", { userId: halfStaff.id, name: "Hal", email: "hal@example.com", jobTitle: "x", status: "approved", roleId: role!._id, appliedAt: Date.now() } as any);
    return { guest, account, attacker, farmerA, farmerB, admin, support, halfStaff, unitId, areaId, categoryId, farmA, farmB, tomatoes };
  });
}

const as = (t: T, u: U) => t.withIdentity({ subject: `${u.id}|${u.sessionId}`, tokenIdentifier: `test|${u.id}` });

test("admin functions refuse the signed-out, shoppers, farmers, staff without the code, and too-small roles", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.account, "pickup");
  const callers = { anon: t, shopper: as(t, s.account), farmer: as(t, s.farmerA), noCode: as(t, s.halfStaff) };
  for (const [who, c] of Object.entries(callers)) {
    const tries: [string, () => Promise<unknown>][] = [
      ["dashboard", () => c.query(api.admin.dashboard.stats, {} as any)],
      ["customers", () => c.query(api.admin.consumers.list, { paginationOpts: page })],
      ["order", () => c.query(api.admin.orders.get, { orderId })],
      ["cancel order", () => c.mutation(api.admin.orders.cancel, { orderId, reason: "x" })],
      ["block user", () => c.mutation(api.admin.consumers.setBlocked, { userId: s.account.id, blocked: true, reason: "x" })],
      ["commission", () => c.mutation(api.admin.fees.setCommission, { commissionBps: 0, reason: "x" })],
      ["new role", () => c.mutation(api.admin.staff.createRole, { name: "Pwn", description: "x", permissions: ["staff.manage"] })],
      ["audit log", () => c.query(api.admin.staff.listAuditLog, { paginationOpts: page })],
      ["payouts", () => c.query(api.admin.payments.payouts, { paginationOpts: page, status: "pending" } as any)],
    ];
    for (const [what, call] of tries) {
      await expect(call(), `${who}: ${what}`).rejects.toThrow();
    }
  }
  // Support staff can't touch money or roles
  const support = as(t, s.support);
  await expect(support.mutation(api.admin.fees.setCommission, { commissionBps: 0, reason: "x" })).rejects.toThrow();
  await expect(support.mutation(api.admin.staff.createRole, { name: "Pwn", description: "x", permissions: ["staff.manage"] })).rejects.toThrow();
  // (Support may read payouts, by design, to answer "where's my money?": no bank numbers are shown.)
  // Nothing changed
  const user = await t.run(async (ctx) => await ctx.db.get(s.account.id));
  expect(user!.blockedAt).toBeUndefined();
});

test("another shopper can't see or act on someone else's order, checkout, chat, problem or address", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.account, "delivery");
  await deliver(t, s, orderId);
  const victim = as(t, s.account);
  const mallory = as(t, s.attacker);
  const checkoutId = await t.run(async (ctx) => (await ctx.db.get(orderId))!.checkoutId);

  // Reads come back empty, not with the victim's data
  expect(await mallory.query(api.orders.consumer.get, { orderId })).toBeNull();
  expect(await mallory.query(api.payments.checkout.get, { checkoutId })).toBeNull();
  expect(await mallory.query(api.orders.consumer.placedSummary, { checkoutId })).toBeNull();
  // (refused outright, or nothing comes back)
  expect(await mallory.query(api.chat.thread, { orderId }).catch(() => null)).toBeNull();
  expect(await mallory.query(api.disputes.forOrder, { orderId }).catch(() => null)).toBeNull();
  // Writes are refused
  await expect(mallory.mutation(api.orders.consumer.markArrived, { orderId })).rejects.toThrow();
  await expect(mallory.mutation(api.chat.send, { orderId, body: "hi", photoIds: [] })).rejects.toThrow();
  await expect(mallory.mutation(api.disputes.open, { orderId, itemIndexes: [0], note: "fake", photoIds: [], reason: "missing" })).rejects.toThrow();
  await expect(mallory.mutation(api.reviews.submit, { orderId, rating: 1, tags: [], comment: "bad" })).rejects.toThrow();
  await expect(mallory.mutation(api.payments.checkout.markPaidTest, { checkoutId })).rejects.toThrow();
  // The signed-out can't either
  await expect(t.mutation(api.orders.consumer.markArrived, { orderId })).rejects.toThrow();

  // Addresses
  const addressId = await t.run(async (ctx) =>
    await ctx.db.insert("addresses", { userId: s.account.id, label: "home", street: "1 Secret St", landmark: "x", serviceAreaId: s.areaId, isDefault: true }),
  );
  expect(await mallory.query(api.addresses.get, { addressId }).catch(() => null)).toBeNull();
  await expect(mallory.mutation(api.addresses.remove, { addressId })).rejects.toThrow();
  expect(await t.run(async (ctx) => await ctx.db.get(addressId))).not.toBeNull();

  // The victim still can
  await victim.mutation(api.disputes.open, { orderId, itemIndexes: [0], note: "One was soft", photoIds: [], reason: "damaged" });
});

test("another farm can't see or act on a farm's orders, listings or payouts", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const placed = await as(t, s.account).mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup",
    expectedTotalKobo: 450000,
    contact: { name: "Ada Obi", phone: "0803 111 2222" },
  });
  const orderId = placed.orders[0]!.orderId;
  const farmB = as(t, s.farmerB);

  expect(await farmB.query(api.orders.farmer.get, { orderId })).toBeNull();
  expect(await farmB.query(api.orders.farmer.packingSlip, { orderId })).toBeNull();
  // The farm only accepts or declines (22 Nov 2026), plus the optional code scan
  await expect(farmB.mutation(api.orders.farmer.accept, { orderId })).rejects.toThrow();
  await expect(farmB.mutation(api.orders.farmer.confirmCollection, { orderId, code: "0000" })).rejects.toThrow();
  // Nor can another shopper say it was collected
  await expect(as(t, s.farmerB).mutation(api.orders.consumer.markCollected, { orderId })).rejects.toThrow(/NOT_FOUND/);
  await expect(farmB.mutation(api.orders.farmer.decline, { orderId, reason: "other", note: "x" } as any)).rejects.toThrow();
  await expect(farmB.mutation(api.listings.saveDetails, { listingId: s.tomatoes, name: "Pwned", categoryId: s.categoryId, description: "x" })).rejects.toThrow();
  await expect(farmB.mutation(api.listings.quickUpdate, { listingId: s.tomatoes, units: [{ unitId: s.unitId, priceKobo: 1, stock: 0 }] } as any)).rejects.toThrow();
  // A shopper isn't a farm at all
  await expect(as(t, s.account).mutation(api.orders.farmer.accept, { orderId })).rejects.toThrow();
  // The listing is unchanged
  const listing = await t.run(async (ctx) => await ctx.db.get(s.tomatoes));
  expect(listing!.name).toBe("Tomatoes");
  expect(listing!.units[0]!.priceKobo).toBe(450000);
});

test("tampered carts: the price, quantity and total come from the server", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const place = (item: { quantity: number; priceKobo: number }, expectedTotalKobo: number) =>
    shopper.mutation(api.checkout.place, {
      items: [{ listingId: s.tomatoes, unitId: s.unitId, ...item }],
      fulfilment: "pickup",
      expectedTotalKobo,
      contact: { name: "Ada Obi", phone: "0803 111 2222" },
    });
  // A price of ₦0.01 is refused, not charged
  await expect(place({ quantity: 1, priceKobo: 1 }, 1)).rejects.toThrow();
  // Negative, fractional and absurd quantities
  await expect(place({ quantity: -5, priceKobo: 450000 }, -2250000)).rejects.toThrow();
  await expect(place({ quantity: 0.5, priceKobo: 450000 }, 225000)).rejects.toThrow();
  await expect(place({ quantity: 1_000_000, priceKobo: 450000 }, 450000 * 1_000_000)).rejects.toThrow();
  // No checkout was created by any of those
  expect(await t.run(async (ctx) => (await ctx.db.query("checkouts").collect()).length)).toBe(0);
});

test("payments: test pay is off once Paystack is live, forged webhooks are refused, a short payment isn't accepted", async () => {
  process.env.PAYSTACK_SECRET_KEY = "sk_test_secret";
  delete process.env.PAYMENTS_TEST_STEP; // production: a key, and no test step
  let paidAmount = 1; // what Paystack says was paid
  vi.stubGlobal("fetch", async (url: string, init?: { body?: string }) => {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    const ok = (data: unknown) => new Response(JSON.stringify({ status: true, message: "ok", data }), { status: 200 });
    if (url.endsWith("/transaction/initialize")) return ok({ authorization_url: "https://checkout.paystack.com/x", access_code: "x", reference: body.reference });
    if (url.includes("/transaction/verify/")) {
      const reference = decodeURIComponent(url.split("/transaction/verify/")[1]!);
      return ok({ reference, status: "success", amount: paidAmount, currency: "NGN", channel: "card", paid_at: new Date().toISOString(), customer: { email: "x@y.z" } });
    }
    if (url.endsWith("/split")) return ok({ split_code: "SPL_1" });
    return new Response("{}", { status: 400 });
  });
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const shopper = as(t, s.account);
  const placed = await shopper.mutation(api.checkout.place, {
    items: [{ listingId: s.tomatoes, unitId: s.unitId, quantity: 1, priceKobo: 450000 }],
    fulfilment: "pickup",
    expectedTotalKobo: 450000,
    contact: { name: "Ada Obi", phone: "0803 111 2222" },
  });
  await as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId: placed.orders[0]!.orderId });
  // "Pay now (test)" can't be used to skip paying
  await expect(shopper.mutation(api.payments.checkout.markPaidTest, { checkoutId: placed.checkoutId })).rejects.toThrow(/TEST_STEP_OFF/);
  const started = await shopper.action(api.payments.checkout.start, { checkoutId: placed.checkoutId, method: "card" });

  // A webhook signed with the wrong key, or no signature
  const raw = JSON.stringify({ event: "charge.success", data: { reference: started.reference } });
  expect((await t.fetch("/paystack/webhook", { method: "POST", body: raw, headers: { "x-paystack-signature": "00".repeat(64) } })).status).toBe(401);
  expect((await t.fetch("/paystack/webhook", { method: "POST", body: raw })).status).toBe(401);
  // Paystack says ₦0.01 was paid: not accepted as payment
  await t.fetch(`/paystack/return?checkoutId=${placed.checkoutId}&reference=${started.reference}`);
  await shopper.action(api.payments.checkout.verify, { checkoutId: placed.checkoutId });
  const after = await shopper.query(api.payments.checkout.get, { checkoutId: placed.checkoutId });
  expect(after!.status).toBe("awaiting_payment");
  const attempt = await t.run(async (ctx) => (await ctx.db.query("paymentAttempts").collect())[0]!);
  expect(attempt.status).toBe("mismatch");
  paidAmount = 450000;
});

test("bill links: a wrong or guessed pay token is refused", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.account, "pickup");
  const checkoutId = await t.run(async (ctx) => (await ctx.db.get(orderId))!.checkoutId);
  const mallory = as(t, s.attacker);
  expect(await mallory.query(api.payments.checkout.bill, { token: "0".repeat(48) })).toBeNull();
  expect(await mallory.query(api.payments.checkout.bill, { token: "" })).toBeNull();
  await expect(mallory.action(api.payments.checkout.verify, { checkoutId, payToken: "0".repeat(48) })).rejects.toThrow();
});

test("guest order lookup by number and phone hides the pickup code, phone and street", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const orderId = await paidOrder(t, s, s.guest, "delivery");
  const order = await t.run(async (ctx) => await ctx.db.get(orderId));
  const seen = await as(t, s.attacker).query(api.orders.consumer.find, { number: order!.number, phone: "0803 111 2222" });
  expect(seen).not.toBeNull();
  expect(seen!.pickupCode).toBeNull();
  expect(seen!.contact.phone).toBeNull();
  expect(seen!.address?.street ?? null).toBeNull();
  // The wrong phone gets nothing
  expect(await as(t, s.attacker).query(api.orders.consumer.find, { number: order!.number, phone: "0803 999 9999" })).toBeNull();
});

test("phone sign-up codes: 5 wrong tries end the code, 5 codes an hour per number", async () => {
  const t = convexTest(schema, modules);
  const phone = "+2348030007777";
  await t.mutation(internal.phoneAuth.issueCode, { phone, codeHash: "right" });
  for (let i = 0; i < 5; i++) expect(await t.mutation(internal.phoneAuth.peekCode, { phone, codeHash: `wrong${i}` })).toMatchObject({ error: "INVALID_CODE" });
  await expect(t.mutation(internal.phoneAuth.peekCode, { phone, codeHash: "right" })).rejects.toThrow(/TOO_MANY_ATTEMPTS/);
  for (let i = 0; i < 4; i++) await t.mutation(internal.phoneAuth.issueCode, { phone, codeHash: "x" });
  await expect(t.mutation(internal.phoneAuth.issueCode, { phone, codeHash: "x" })).rejects.toThrow(/RATE_LIMITED/);
});

test("notifications, support tickets and saved cards are only the owner's", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const victim = as(t, s.account);
  const mallory = as(t, s.attacker);
  const ticket = await victim.mutation(api.support.open, { body: "My card details are …", photoIds: [], side: "shop" } as any);
  const ticketId = (ticket as any).ticketId ?? ticket;
  expect(await mallory.query(api.support.get, { ticketId })).toBeNull();
  await expect(mallory.mutation(api.support.send, { ticketId, body: "hi", photoIds: [] })).rejects.toThrow();
  const cardId = await t.run(async (ctx) =>
    await ctx.db.insert("savedCards", { userId: s.account.id, authorizationCode: "AUTH_x", email: "ada@example.com", brand: "visa", last4: "4081", expMonth: "12", expYear: "2030", bank: "x", signature: "S" } as any),
  );
  await expect(mallory.action(api.payments.cards.remove, { cardId })).rejects.toThrow();
  expect(await t.run(async (ctx) => await ctx.db.get(cardId))).not.toBeNull();
  const noteId = await t.run(async (ctx) =>
    await ctx.db.insert("notifications", { userId: s.account.id, side: "shop", kind: "x", title: "Secret", body: "x", href: "/orders" }),
  );
  await expect(mallory.mutation(api.notifications.markRead, { notificationId: noteId })).rejects.toThrow();
});

test("a staff member can't grant themselves more power", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const support = as(t, s.support);
  const member = await t.run(async (ctx) => await ctx.db.query("staffMembers").withIndex("by_userId", (q) => q.eq("userId", s.support.id)).unique());
  const founderRole = await t.run(async (ctx) => await ctx.db.query("staffRoles").withIndex("by_key", (q) => q.eq("key", "founder")).unique());
  await expect(support.mutation(api.admin.staff.changeRole, { memberId: member!._id, roleId: founderRole!._id, reason: "promote me" })).rejects.toThrow();
  // Not even the Founder can change their own role
  const adminMember = await t.run(async (ctx) => await ctx.db.query("staffMembers").withIndex("by_userId", (q) => q.eq("userId", s.admin.id)).unique());
  await expect(as(t, s.admin).mutation(api.admin.staff.setActive, { memberId: adminMember!._id, active: false, reason: "x" })).rejects.toThrow();
});

// ---------------------------------------------------------------------------
// Fixes from this review

test("PIN guessing: five wrong PINs in a row lock PIN log-in until a new PIN is set", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const accountId = await t.run(async (ctx) =>
    await ctx.db.insert("authAccounts", { userId: s.farmerA.id, provider: "phone-code", providerAccountId: "+2348030000001", secret: "hash" }),
  );
  for (let left = 4; left >= 1; left--) {
    expect(await t.mutation(internal.phoneAuth.pinFailed, { accountId })).toEqual({ locked: false, attemptsLeft: left });
  }
  expect(await t.mutation(internal.phoneAuth.pinFailed, { accountId })).toEqual({ locked: true, attemptsLeft: 0 });
  expect(await t.query(internal.phoneAuth.accountFor, { phone: "+2348030000001" })).toMatchObject({ locked: true });
  // Setting a new PIN with a texted code opens it again, with a fresh count
  await t.mutation(internal.phoneAuth.pinCleared, { userId: s.farmerA.id });
  expect(await t.query(internal.phoneAuth.accountFor, { phone: "+2348030000001" })).toMatchObject({ locked: false });
  expect(await t.mutation(internal.phoneAuth.pinFailed, { accountId })).toEqual({ locked: false, attemptsLeft: 4 });
});

test("payout account: changing it needs the farmer's PIN, and wrong PINs count towards the lock", async () => {
  const { Scrypt } = await import("lucia");
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const hash = await new Scrypt().hash("2580");
  await t.run(async (ctx) =>
    await ctx.db.insert("authAccounts", { userId: s.farmerA.id, provider: "phone-code", providerAccountId: "+2348030000001", secret: hash }),
  );
  const farmer = as(t, s.farmerA);
  const change = (secret?: string) =>
    farmer.action(api.payments.bank.savePayoutAccount, { accountNumber: "9999999999", bankCode: "058", accountName: "Mallory", ...(secret ? { secret } : {}) });
  // Someone holding the farmer's unlocked phone
  await expect(change()).rejects.toThrow(/CONFIRM_REQUIRED/);
  await expect(change("1111")).rejects.toThrow(/WRONG_PIN/);
  let farm = await t.run(async (ctx) => await ctx.db.get(s.farmA));
  expect(farm!.accountNumber).toBe("0123456789");
  // The farmer
  const saved = await change("2580");
  expect(saved).toMatchObject({ accountLast4: "9999" });
  farm = await t.run(async (ctx) => await ctx.db.get(s.farmA));
  expect(farm!.accountNumber).toBe("9999999999");
});

test("uploads: SVG and other non-photo files are refused", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  // convex-test doesn't record a stored file's type (real uploads do), so set it here
  const store = (body: BlobPart, type: string) =>
    t.run(async (ctx) => {
      const id = await ctx.storage.store(new Blob([body], { type }));
      await (ctx.db as any).patch(id, { contentType: type });
      return id;
    });
  const svg = await store('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', "image/svg+xml");
  await expect(as(t, s.farmerA).mutation(api.listings.savePhotos, { listingId: s.tomatoes, photoIds: [svg] })).rejects.toThrow(/UPLOAD_NOT_IMAGE/);
  const jpeg = await store(new Uint8Array([0xff, 0xd8, 0xff]), "image/jpeg");
  await as(t, s.farmerA).mutation(api.listings.savePhotos, { listingId: s.tomatoes, photoIds: [jpeg] });
});

test("unused uploads: refused and abandoned files go after a day; attached and older ones stay (SEC-07, SEC-08)", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const store = (body: BlobPart, type: string) =>
    t.run(async (ctx) => {
      const id = await ctx.storage.store(new Blob([body], { type }));
      await (ctx.db as any).patch(id, { contentType: type });
      return id;
    });
  const exists = (id: any) => t.run(async (ctx) => (await ctx.db.system.get("_storage", id)) !== null);
  // A file from before tracking began is never touched
  const before = await store(new Uint8Array([1]), "image/jpeg");
  vi.setSystemTime(Date.now() + 1000);
  expect(await t.mutation(internal.maintenance.pruneUnusedUploads, {})).toEqual({ checked: 0, deleted: 0 });
  vi.setSystemTime(Date.now() + 1000);
  // Refused (the error undoes the delete), abandoned, and attached
  const svg = await store("<svg/>", "image/svg+xml");
  await expect(as(t, s.farmerA).mutation(api.listings.savePhotos, { listingId: s.tomatoes, photoIds: [svg] })).rejects.toThrow(/UPLOAD_NOT_IMAGE/);
  const abandoned = await store(new Uint8Array([2]), "image/jpeg");
  const jpeg = await store(new Uint8Array([0xff, 0xd8, 0xff]), "image/jpeg");
  await as(t, s.farmerA).mutation(api.listings.savePhotos, { listingId: s.tomatoes, photoIds: [jpeg] });
  // Not yet a day old
  expect(await t.mutation(internal.maintenance.pruneUnusedUploads, {})).toMatchObject({ deleted: 0 });
  vi.setSystemTime(Date.now() + 25 * 3_600_000);
  expect(await t.mutation(internal.maintenance.pruneUnusedUploads, {})).toEqual({ checked: 3, deleted: 2 });
  expect(await exists(svg)).toBe(false);
  expect(await exists(abandoned)).toBe(false);
  expect(await exists(jpeg)).toBe(true);
  expect(await exists(before)).toBe(true);
});

test("abuse caps: texts across all numbers, reset emails per address, upload links per person", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  // Sign-up codes to new numbers stop at the hourly total (here already used up)...
  await t.run(async (ctx) => ctx.db.insert("paymentRateLimits", { key: "phone-code:new", windowStart: Date.now(), count: 300 }));
  await expect(as(t, s.guest).mutation(internal.phoneAuth.issueCode, { phone: "+2348039999999", codeHash: "x" })).rejects.toThrow(/RATE_LIMITED/);
  // ...but a farmer's Forgot PIN has its own allowance (audit SEC-05)
  await t.run(async (ctx) =>
    ctx.db.insert("authAccounts", { userId: s.farmerA.id, provider: "phone-code", providerAccountId: "+2348030000001", secret: "hash" }),
  );
  await as(t, s.guest).mutation(internal.phoneAuth.issueCode, { phone: "+2348030000001", codeHash: "x" });

  for (let i = 0; i < 5; i++) expect(await t.mutation(internal.accountsInternal.allowResetEmail, { email: "ada@example.com" })).toBe(true);
  expect(await t.mutation(internal.accountsInternal.allowResetEmail, { email: "ada@example.com" })).toBe(false);

  const shopper = as(t, s.account);
  for (let i = 0; i < 60; i++) await shopper.mutation(api.chat.generateUploadUrl, {});
  await expect(shopper.mutation(api.chat.generateUploadUrl, {})).rejects.toThrow(/RATE_LIMITED/);
});

test("a missing Paystack key never turns on the free test payment (SEC-04)", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const placed = await placeDelivery(t, s, s.account);
  await billDelivery(t, s, placed.orders[0].orderId);
  // Production without its key: no PAYMENTS_TEST_STEP, no PAYSTACK_SECRET_KEY
  delete process.env.PAYMENTS_TEST_STEP;
  delete process.env.PAYSTACK_SECRET_KEY;
  expect(await t.query(api.payments.config.get, {})).toEqual({ live: false, testStep: false });
  await expect(
    t.withIdentity({ subject: `${s.account.id}|${s.account.sessionId}` }).mutation(api.payments.checkout.markPaidTest, {
      checkoutId: placed.checkoutId,
    }),
  ).rejects.toThrow(/TEST_STEP_OFF/);
  const checkout = await t.run(async (ctx) => await ctx.db.get(placed.checkoutId));
  expect(checkout?.status).not.toBe("paid");
  // Staff see why on Admin → Platform: no key, then a test key
  const staff = t.withIdentity({ subject: `${s.admin.id}|${s.admin.sessionId}` });
  expect(await staff.query(api.admin.platform.payments, {})).toEqual({ keyMode: "missing", testStep: false });
  process.env.PAYSTACK_SECRET_KEY = "sk_test_x";
  expect(await staff.query(api.admin.platform.payments, {})).toEqual({ keyMode: "test", testStep: false });
  process.env.PAYSTACK_SECRET_KEY = "sk_live_x";
  expect(await staff.query(api.admin.platform.payments, {})).toEqual({ keyMode: "live", testStep: false });
  // Shoppers can't read it
  await expect(t.withIdentity({ subject: `${s.account.id}|${s.account.sessionId}` }).query(api.admin.platform.payments, {})).rejects.toThrow(/NOT_STAFF/);
});

test("a farmer can delete their account with their PIN; the farm pauses, then closes once its orders end (STORE-01)", async () => {
  const { Scrypt } = await import("lucia");
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const hash = await new Scrypt().hash("2580");
  await t.run(async (ctx) =>
    await ctx.db.insert("authAccounts", { userId: s.farmerA.id, provider: "phone-code", providerAccountId: "+2348030000001", secret: hash }),
  );
  const farmer = as(t, s.farmerA);
  // A shopper's order is waiting at the farm
  const placed = await placeDelivery(t, s, s.account);
  const orderId = placed.orders[0].orderId;
  // Someone else holding the phone can't do it
  await expect(farmer.action(api.account.deleteAccount, { password: "1111" })).rejects.toThrow(/WRONG_PIN/);
  // The farmer: the order must be finished first, so the account waits and the farm stops taking orders
  expect(await farmer.action(api.account.deleteAccount, { password: "2580", reason: "Retiring" })).toEqual({ status: "waiting_for_orders" });
  let farm = await t.run(async (ctx) => await ctx.db.get(s.farmA));
  expect(farm).toMatchObject({ status: "active", holidayMode: true });
  expect(farm!.closedAt).toBeUndefined();
  await expect(
    farmer.mutation(api.farms.updateAvailability, { openDays: [1, 2, 3], holidayMode: false }),
  ).rejects.toThrow(/ACCOUNT_DELETING/);
  // The farm can still finish the order it had (here, by declining it)
  await farmer.mutation(api.orders.farmer.decline, { orderId, reason: "out_of_stock" });
  await t.mutation(internal.accountsInternal.finishWaitingDeletions, {});
  farm = await t.run(async (ctx) => await ctx.db.get(s.farmA));
  expect(farm).toMatchObject({ status: "suspended", holidayMode: true, suspendedReason: "Closed: the farmer deleted their account" });
  expect(farm!.closedAt).toBeTypeOf("number");
  // The farmer's account and sign-in are gone; the farm and its order stay for the records
  expect(await t.run(async (ctx) => await ctx.db.get(s.farmerA.id))).toBeNull();
  expect(await t.run(async (ctx) => await ctx.db.get(orderId))).not.toBeNull();
  // Staff can't reopen a closed farm
  await expect(
    as(t, s.admin).mutation(api.admin.farmers.setSuspended, { farmId: s.farmA, suspended: false, reason: "Mistake" }),
  ).rejects.toThrow(/FARM_CLOSED/);
});

test("a new guest's delivery order reaches the farm only after a confirmed code; unconfirmed ones expire (SEC-06)", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const newGuest = async () =>
    await t.run(async (ctx) => {
      const id = await ctx.db.insert("users", { isAnonymous: true });
      const sessionId = await ctx.db.insert("authSessions", { userId: id, expirationTime: Date.now() + 1e10 });
      return { id, sessionId };
    });
  const guest = await newGuest();
  const farmAlerts = () =>
    t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n: any) => n.kind === "order_new").length);

  const placed: any = await placeDelivery(t, s, guest);
  expect(placed.needsVerification).toBe(true);
  const orderId = placed.orders[0].orderId;
  expect((await t.run(async (ctx) => (await ctx.db.get(orderId))!)).status).toBe("awaiting_verification");
  // The farm sees nothing and can't act on it
  expect(await farmAlerts()).toBe(0);
  await expect(as(t, s.farmerA).mutation(api.orders.farmer.accept, { orderId })).rejects.toThrow();
  expect(await as(t, guest).query(api.guestVerify.status, { checkoutId: placed.checkoutId })).toMatchObject({ needed: true });
  // Someone else can't see or confirm it
  expect(await as(t, s.attacker).query(api.guestVerify.status, { checkoutId: placed.checkoutId })).toBeNull();
  await expect(as(t, s.attacker).mutation(api.guestVerify.confirm, { checkoutId: placed.checkoutId, code: "123456" })).rejects.toThrow(/NOT_FOUND/);

  // A code (the action would text or email it), a wrong try, then the right one
  const key = `checkout:${placed.checkoutId}`;
  await as(t, guest).mutation(internal.guestVerify.issue, { checkoutId: placed.checkoutId, codeHash: await codeHash("123456", key), by: "sms" });
  await expect(as(t, guest).mutation(api.guestVerify.confirm, { checkoutId: placed.checkoutId, code: "000000" })).rejects.toThrow(/INVALID_CODE/);
  expect(await as(t, guest).mutation(api.guestVerify.confirm, { checkoutId: placed.checkoutId, code: "123456" })).toEqual({ sent: 1 });
  const sent = await t.run(async (ctx) => (await ctx.db.get(orderId))!);
  expect(sent.status).toBe("placed");
  expect(sent.respondBy).toBeTypeOf("number");
  expect(await farmAlerts()).toBe(1);
  // The same guest's next delivery order goes straight to the farm
  const again: any = await placeDelivery(t, s, guest);
  expect(again.needsVerification).toBe(false);
  expect(await farmAlerts()).toBe(2);

  // Another guest never confirms: after a day the order expires and the stock
  // goes back (the farm's two unanswered orders expire then too, so all 50 are back)
  const idle: any = await placeDelivery(t, s, await newGuest());
  vi.setSystemTime(Date.now() + 25 * 3_600_000);
  await t.mutation(internal.orders.system.expireUnanswered, {});
  expect((await t.run(async (ctx) => (await ctx.db.get(idle.orders[0].orderId))!)).status).toBe("expired");
  expect(await t.run(async (ctx) => (await ctx.db.get(s.tomatoes))!.units[0]!.stock)).toBe(50);
  expect(await farmAlerts()).toBe(2);
});

test("dashboard order counts: counters after the backfill, kept exact as orders move (ADM-01)", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const staff = as(t, s.admin);
  const dayStart = Date.now() - 3_600_000;
  const first = await placeDelivery(t, s, s.account);
  // Before the backfill: read from the orders
  expect((await staff.query(api.admin.dashboard.stats, { dayStart })).pipeline.waitingForFarms).toBe(1);
  // Each run counts one status and schedules the next (run directly here, so
  // the orders' 24-hour expiry timers don't fire too)
  for (let index = 0; index <= 9; index++) await t.mutation(internal.maintenance.backfillOrderCounts, { index });
  expect((await staff.query(api.admin.dashboard.stats, { dayStart })).pipeline.waitingForFarms).toBe(1);
  // A new order and a decline move the counters
  await placeDelivery(t, s, s.attacker);
  expect((await staff.query(api.admin.dashboard.stats, { dayStart })).pipeline.waitingForFarms).toBe(2);
  await as(t, s.farmerA).mutation(api.orders.farmer.decline, { orderId: first.orders[0].orderId, reason: "out_of_stock" });
  const after = await staff.query(api.admin.dashboard.stats, { dayStart });
  expect(after.pipeline).toEqual({ waitingForFarms: 1, inProgress: 0, onTheRoad: 0 });
  expect(after.atLeast).toEqual({ newAccounts: false, pipeline: false, activeFarms: false, liveProducts: false });
});

test("old rate-limit rows are pruned; current ones stay (SEC-10)", async () => {
  const t = convexTest(schema, modules);
  await t.run(async (ctx) => {
    await ctx.db.insert("paymentRateLimits", { key: "old", windowStart: Date.now() - 3 * 24 * 3_600_000, count: 3 });
    await ctx.db.insert("paymentRateLimits", { key: "now", windowStart: Date.now(), count: 1 });
  });
  expect(await t.mutation(internal.maintenance.pruneRateLimits, {})).toEqual({ deleted: 1 });
  const left = await t.run(async (ctx) => (await ctx.db.query("paymentRateLimits").collect()).map((r) => r.key));
  expect(left).toEqual(["now"]);
});

test("sign-up codes: limits per session and per install, and staff hear about a spike (SEC-05)", async () => {
  const t = convexTest(schema, modules);
  const s = await seed(t);
  const number = (i: number) => `+23481100${String(i).padStart(5, "0")}`;
  // One guest session: 8 codes an hour, whatever the numbers
  for (let i = 0; i < 8; i++) await as(t, s.guest).mutation(internal.phoneAuth.issueCode, { phone: number(i), codeHash: "x" });
  await expect(as(t, s.guest).mutation(internal.phoneAuth.issueCode, { phone: number(8), codeHash: "x" })).rejects.toThrow(/RATE_LIMITED/);
  // One install: 8 an hour, even across new sessions
  for (let i = 0; i < 8; i++) {
    const who = i % 2 === 0 ? s.account : s.attacker;
    await as(t, who).mutation(internal.phoneAuth.issueCode, { phone: number(100 + i), codeHash: "x", device: "install-1" });
  }
  await expect(as(t, s.support).mutation(internal.phoneAuth.issueCode, { phone: number(200), codeHash: "x", device: "install-1" })).rejects.toThrow(/RATE_LIMITED/);
  // The 50th sign-up code in an hour alerts staff, once
  await t.run(async (ctx) => {
    const row = (await ctx.db.query("paymentRateLimits").withIndex("by_key", (q) => q.eq("key", "phone-code:new")).unique())!;
    await ctx.db.patch(row._id, { count: 49 });
  });
  await as(t, s.support).mutation(internal.phoneAuth.issueCode, { phone: number(300), codeHash: "x" });
  await as(t, s.support).mutation(internal.phoneAuth.issueCode, { phone: number(301), codeHash: "x" });
  const alerts = await t.run(async (ctx) => (await ctx.db.query("notifications").collect()).filter((n: any) => n.kind === "sms_codes_spike"));
  expect(alerts.length).toBeGreaterThan(0);
  expect(new Set(alerts.map((n: any) => n.userId)).size).toBe(alerts.length);
});
