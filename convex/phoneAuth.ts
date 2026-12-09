// Farmer sign-in by phone (24 Oct 2026): the database side of lib/phoneAuth.ts.
// - Sign-up and "Forgot PIN" prove the phone with a texted 6-digit code: only
//   a hash is kept, good for 10 minutes and 5 tries, 5 codes an hour.
// - Logging in is the phone and a 4-digit PIN, kept as the secret of the
//   farmer's "phone-code" auth account (same hashing and lockout as passwords).
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { action, env, internalMutation, internalQuery, query, type MutationCtx } from "./_generated/server";
import { getViewer } from "./lib/auth";
import { codeHash } from "./lib/codeHash";
import { notifyStaff } from "./lib/notify";
import { normalizeNigerianPhone } from "./lib/phone";
import { hitLimit } from "./lib/rateLimit";
import { callWithCode, sendSms, smsConfigured, type SmsResult } from "./lib/sms";

export const PHONE_PROVIDER = "phone-code";
const CODE_TTL_MS = 10 * 60_000;
const MAX_TRIES = 5;
const HOUR = 3_600_000;
// Texts per hour across all new numbers, and separately across numbers that
// already belong to a farmer (Forgot PIN): a script cycling through numbers
// can't run up the SMS bill (SMS pumping), and can't use up the Forgot PIN
// allowance either. Real sign-ups are far below this.
export const MAX_CODES_PER_HOUR = 300;
// After the code checks out, time to choose a PIN before it's used to sign in
const PIN_STEP_MS = 30 * 60_000;
// Wrong PINs in a row before PIN log-in locks. Four digits are only 10,000
// guesses, so the hourly sign-in limit alone isn't enough.
export const PIN_MAX_FAILURES = 5;

// Audit SEC-05 (9 Dec 2026): codes per guest session and per app install an
// hour (a real farmer needs one or two), and a small shared allowance for
// callers with no session at all (the app always has a guest session).
export const CODES_PER_SESSION = 8;
export const CODES_PER_DEVICE = 8;
export const CODES_WITHOUT_SESSION = 20;
// Staff are alerted when this many codes for new numbers go out in an hour
export const CODE_ALERT_AT = 50;

/**
 * Stores a fresh code for the phone (replacing any earlier one), within the
 * limits (audit SEC-05): per number, per session, per app install, then an
 * hourly total. Numbers that already belong to a farmer (Forgot PIN) have
 * their own total, so a script spending the sign-up allowance on made-up
 * numbers can't stop real farmers resetting their PIN.
 */
export const issueCode = internalMutation({
  args: { phone: v.string(), codeHash: v.string(), device: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await hitLimit(ctx, `phone-code:${args.phone}`, 5, HOUR);
    const viewer = await getViewer(ctx);
    if (viewer !== null) await hitLimit(ctx, `phone-code-session:${viewer._id}`, CODES_PER_SESSION, HOUR);
    else await hitLimit(ctx, "phone-code-session:none", CODES_WITHOUT_SESSION, HOUR);
    const device = args.device?.trim().slice(0, 64);
    if (device) await hitLimit(ctx, `phone-code-device:${device}`, CODES_PER_DEVICE, HOUR);
    const existing = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) => q.eq("provider", PHONE_PROVIDER).eq("providerAccountId", args.phone))
      .unique();
    const total = existing !== null ? "phone-code:existing" : "phone-code:new";
    await hitLimit(ctx, total, MAX_CODES_PER_HOUR, HOUR);
    if (existing === null) await alertOnSpike(ctx, total);
    const old = await ctx.db
      .query("phoneCodes")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .take(10);
    for (const row of old) await ctx.db.delete("phoneCodes", row._id);
    await ctx.db.insert("phoneCodes", { phone: args.phone, codeHash: args.codeHash, expiresAt: Date.now() + CODE_TTL_MS, attempts: 0 });
    return null;
  },
});

/** Once an hour at most: staff hear when sign-up codes pass CODE_ALERT_AT (possible SMS abuse). */
async function alertOnSpike(ctx: MutationCtx, key: string) {
  const row = await ctx.db
    .query("paymentRateLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  if (row?.count !== CODE_ALERT_AT) return;
  await notifyStaff(
    ctx,
    {
      kind: "sms_codes_spike",
      title: "Unusually many sign-up codes",
      body: `${CODE_ALERT_AT} sign-up codes went to new numbers within the hour. Check Text messages for numbers you don't recognise; texts stop at ${MAX_CODES_PER_HOUR} an hour.`,
      href: "/admin/texts",
    },
    "platform.manage",
  );
}

function sixDigits() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(n[0]! % 1_000_000).padStart(6, "0");
}

/** Six digits that don't start with 0: Termii's voice call takes the code as a number. */
function voiceCode() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(100_000 + (n[0]! % 900_000));
}

// What the log keeps instead of the code itself
const HIDDEN_CODE = "Sign-up code (hidden)";

/**
 * Sign-up and Forgot PIN, step 1: texts a 6-digit code, or with by "voice"
 * calls the phone and reads a new code out (the backup when a network drops
 * texts). Either way it replaces any earlier code and counts toward the same
 * hourly limits. Not a sign-in call, so whoever is signed in on the phone (a
 * guest with orders) stays signed in until the PIN step. Every code sent is
 * logged in smsLog (without the code) so staff can see whether it arrived.
 * Without Termii, codes are only written to the Convex logs when
 * AUTH_DEV_LOG_EMAILS is "true"; otherwise this fails with SMS_UNAVAILABLE.
 */
export const sendCode = action({
  args: {
    phone: v.string(),
    by: v.optional(v.union(v.literal("sms"), v.literal("voice"))),
    // A random id the app keeps for its install, for the per-device limit (audit SEC-05)
    device: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<null> => {
    const phone = normalizeNigerianPhone(args.phone);
    if (phone === null) throw new ConvexError({ code: "INVALID_PHONE" });
    const voice = args.by === "voice";
    const devLog = env.AUTH_DEV_LOG_EMAILS === "true";
    if (!smsConfigured() && !devLog) throw new ConvexError({ code: "SMS_UNAVAILABLE" });
    const code = voice ? voiceCode() : sixDigits();
    await ctx.runMutation(internal.phoneAuth.issueCode, { phone, codeHash: await codeHash(code, phone), device: args.device });
    if (!smsConfigured()) {
      console.log(`[dev] Farmkeke code for ${phone}${voice ? " (call)" : ""}: ${code}`);
      return null;
    }
    const sent: SmsResult = voice
      ? await callWithCode(phone, code)
      : await sendSms(phone, `Your Farmkeke code is ${code}. It expires in 10 minutes. Don't share it with anyone.`);
    await ctx.runMutation(internal.notifications.store.logSms, {
      to: phone,
      body: HIDDEN_CODE,
      kind: "code",
      channel: voice ? "voice" : "sms",
      provider: "termii",
      ...(sent.status === "sent" ? { status: "sent" as const, providerReference: sent.reference } : { status: "failed" as const, error: sent.error }),
    });
    if (sent.status === "failed") {
      console.error(voice ? "Sign-up code call failed" : "Sign-up code not sent", sent.error);
      throw new ConvexError({ code: voice ? "CALL_FAILED" : "SMS_FAILED" });
    }
    return null;
  },
});

/**
 * Sign-up and Forgot PIN, step 2: is this the code? Wrong tries count as
 * they do when signing in. A right code isn't used up: the PIN step signs
 * in with it (flow "verify" with a pin), so it stays good for 30 minutes.
 */
export const checkCode = action({
  args: { phone: v.string(), code: v.string() },
  handler: async (ctx, args): Promise<null> => {
    const phone = normalizeNigerianPhone(args.phone);
    if (phone === null) throw new ConvexError({ code: "INVALID_PHONE" });
    const code = args.code.replace(/\D/g, "");
    if (code.length !== 6) throw new ConvexError({ code: "INVALID_CODE" });
    const r: { error: "INVALID_CODE"; attemptsLeft: number } | null = await ctx.runMutation(internal.phoneAuth.peekCode, {
      phone,
      codeHash: await codeHash(code, phone),
    });
    if (r !== null) throw new ConvexError({ code: r.error, attemptsLeft: r.attemptsLeft });
    return null;
  },
});

export const peekCode = internalMutation({
  args: { phone: v.string(), codeHash: v.string() },
  // A wrong code is returned, not thrown: a throw would roll back the count of tries
  handler: async (ctx, args): Promise<{ error: "INVALID_CODE"; attemptsLeft: number } | null> => {
    const row = await ctx.db
      .query("phoneCodes")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (row === null || row.expiresAt < Date.now()) throw new ConvexError({ code: "CODE_EXPIRED" });
    if (row.attempts >= MAX_TRIES) throw new ConvexError({ code: "TOO_MANY_ATTEMPTS" });
    if (row.codeHash !== args.codeHash) {
      await ctx.db.patch("phoneCodes", row._id, { attempts: row.attempts + 1 });
      return { error: "INVALID_CODE", attemptsLeft: MAX_TRIES - row.attempts - 1 };
    }
    await ctx.db.patch("phoneCodes", row._id, { expiresAt: Math.max(row.expiresAt, Date.now() + PIN_STEP_MS) });
    return null;
  },
});

/**
 * Checks a code and decides who is signing in:
 * - the account that already has this phone (sign in as them);
 * - otherwise the person signed in on this phone (the phone is added to
 *   their account; a guest becomes a full account, keeping their orders);
 * - otherwise a new account for the phone.
 * A different account already signed in can't take someone else's phone.
 * The chosen account gets a "phone-code" auth account, which holds the PIN.
 */
export const useCode = internalMutation({
  args: { phone: v.string(), codeHash: v.string(), currentUserId: v.union(v.id("users"), v.null()) },
  // A wrong code is returned, not thrown: a throw would roll back the count of tries
  handler: async (ctx, args): Promise<{ userId: Id<"users">; hasPin: boolean } | { error: "INVALID_CODE"; attemptsLeft: number }> => {
    const row = await ctx.db
      .query("phoneCodes")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (row === null || row.expiresAt < Date.now()) throw new ConvexError({ code: "CODE_EXPIRED" });
    if (row.attempts >= MAX_TRIES) throw new ConvexError({ code: "TOO_MANY_ATTEMPTS" });
    if (row.codeHash !== args.codeHash) {
      await ctx.db.patch("phoneCodes", row._id, { attempts: row.attempts + 1 });
      return { error: "INVALID_CODE", attemptsLeft: MAX_TRIES - row.attempts - 1 };
    }
    await ctx.db.delete("phoneCodes", row._id);

    const now = Date.now();
    const owners = await ctx.db
      .query("users")
      .withIndex("phone", (q) => q.eq("phone", args.phone))
      .take(10);
    // Only a proved phone, or an approved farm's phone, makes someone its owner.
    // A number typed into a profile and never proved can't be taken over.
    let owner = null;
    for (const u of owners) {
      if (u.isAnonymous) continue;
      const farm = await ctx.db.query("farms").withIndex("by_userId", (q) => q.eq("userId", u._id)).unique();
      if (u.phoneVerificationTime !== undefined || farm !== null) {
        owner = u;
        break;
      }
    }
    const current = args.currentUserId === null ? null : await ctx.db.get("users", args.currentUserId);

    let userId: Id<"users">;
    if (owner !== null) {
      if (current !== null && !current.isAnonymous && current._id !== owner._id) throw new ConvexError({ code: "PHONE_TAKEN" });
      if (owner.blockedAt !== undefined) throw new ConvexError({ code: "BLOCKED" });
      await ctx.db.patch("users", owner._id, { phoneVerificationTime: now });
      userId = owner._id;
    } else if (current !== null) {
      if (current.blockedAt !== undefined) throw new ConvexError({ code: "BLOCKED" });
      await ctx.db.patch("users", current._id, { phone: args.phone, phoneVerificationTime: now, isAnonymous: false });
      userId = current._id;
    } else {
      userId = await ctx.db.insert("users", { phone: args.phone, phoneVerificationTime: now });
    }

    // One "phone-code" account per person, for this phone
    const byPhone = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) => q.eq("provider", PHONE_PROVIDER).eq("providerAccountId", args.phone))
      .unique();
    const mine = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", userId).eq("provider", PHONE_PROVIDER))
      .unique();
    if (byPhone !== null && byPhone.userId !== userId) await ctx.db.delete("authAccounts", byPhone._id);
    if (mine !== null) {
      if (mine.providerAccountId !== args.phone) {
        // A new number: the old PIN went with the old number
        await ctx.db.patch("authAccounts", mine._id, { providerAccountId: args.phone, phoneVerified: args.phone, secret: undefined });
        return { userId, hasPin: false };
      }
      return { userId, hasPin: mine.secret !== undefined };
    }
    await ctx.db.insert("authAccounts", { userId, provider: PHONE_PROVIDER, providerAccountId: args.phone, phoneVerified: args.phone });
    return { userId, hasPin: false };
  },
});

/** For setting a PIN: the person's phone and when it was last proved with a code. */
export const pinGate = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get("users", args.userId);
    if (user === null) return null;
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id).eq("provider", PHONE_PROVIDER))
      .unique();
    return { phone: account?.providerAccountId ?? null, verifiedAt: user.phoneVerificationTime ?? null };
  },
});

/** The phone account behind a number, and whether it's blocked or its PIN is locked. */
export const accountFor = internalQuery({
  args: { phone: v.string() },
  handler: async (ctx, args) => {
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("providerAndAccountId", (q) => q.eq("provider", PHONE_PROVIDER).eq("providerAccountId", args.phone))
      .unique();
    if (account === null) return null;
    const user = await ctx.db.get("users", account.userId);
    return { accountId: account._id, blocked: user?.blockedAt !== undefined, locked: user?.pinLockedAt !== undefined };
  },
});

/** A wrong PIN: counts it, and locks PIN log-in at the fifth in a row. */
export const pinFailed = internalMutation({
  args: { accountId: v.id("authAccounts") },
  handler: async (ctx, args): Promise<{ locked: boolean; attemptsLeft: number }> => {
    const account = await ctx.db.get("authAccounts", args.accountId);
    const user = account === null ? null : await ctx.db.get("users", account.userId);
    if (user === null) return { locked: false, attemptsLeft: PIN_MAX_FAILURES };
    const failures = (user.pinFailures ?? 0) + 1;
    const locked = failures >= PIN_MAX_FAILURES;
    await ctx.db.patch("users", user._id, { pinFailures: failures, ...(locked ? { pinLockedAt: Date.now() } : {}) });
    return { locked, attemptsLeft: Math.max(0, PIN_MAX_FAILURES - failures) };
  },
});

/** The right PIN, or a new one set with a texted code: the count starts again. */
export const pinCleared = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get("users", args.userId);
    if (user !== null && (user.pinFailures !== undefined || user.pinLockedAt !== undefined)) {
      await ctx.db.patch("users", user._id, { pinFailures: undefined, pinLockedAt: undefined });
    }
    return null;
  },
});

/** For confirmItsYou (lib/reauth.ts): the signed-in person's PIN log-in and password log-in, if any. */
export const credentialsOf = internalQuery({
  args: {},
  handler: async (ctx) => {
    const user = await getViewer(ctx);
    if (user === null || user.isAnonymous) return null;
    const phoneAccount = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id).eq("provider", PHONE_PROVIDER))
      .unique();
    const passwordAccount = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id).eq("provider", "password"))
      .unique();
    const hasPin = phoneAccount !== null && phoneAccount.secret !== undefined;
    return {
      phone: hasPin ? phoneAccount.providerAccountId : null,
      accountId: hasPin ? phoneAccount._id : null,
      email: passwordAccount?.providerAccountId ?? null,
      locked: user.pinLockedAt !== undefined,
    };
  },
});

/** The signed-in person's phone sign-in: their number, and whether a PIN is set. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getViewer(ctx);
    if (user === null) return null;
    const account = await ctx.db
      .query("authAccounts")
      .withIndex("userIdAndProvider", (q) => q.eq("userId", user._id).eq("provider", PHONE_PROVIDER))
      .unique();
    return { phone: account?.providerAccountId ?? user.phone ?? null, hasPhoneLogin: account !== null, hasPin: account?.secret !== undefined };
  },
});
