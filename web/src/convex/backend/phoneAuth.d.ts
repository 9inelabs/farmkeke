import type { Id } from "./_generated/dataModel";
export declare const PHONE_PROVIDER = "phone-code";
export declare const MAX_CODES_PER_HOUR = 300;
export declare const PIN_MAX_FAILURES = 5;
export declare const CODES_PER_SESSION = 8;
export declare const CODES_PER_DEVICE = 8;
export declare const CODES_WITHOUT_SESSION = 20;
export declare const CODE_ALERT_AT = 50;
/**
 * Stores a fresh code for the phone (replacing any earlier one), within the
 * limits (audit SEC-05): per number, per session, per app install, then an
 * hourly total. Numbers that already belong to a farmer (Forgot PIN) have
 * their own total, so a script spending the sign-up allowance on made-up
 * numbers can't stop real farmers resetting their PIN.
 */
export declare const issueCode: import("convex/server").RegisteredMutation<"internal", {
    device?: string | undefined;
    phone: string;
    codeHash: string;
}, Promise<null>>;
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
export declare const sendCode: import("convex/server").RegisteredAction<"public", {
    by?: "sms" | "voice" | undefined;
    device?: string | undefined;
    phone: string;
}, Promise<null>>;
/**
 * Sign-up and Forgot PIN, step 2: is this the code? Wrong tries count as
 * they do when signing in. A right code isn't used up: the PIN step signs
 * in with it (flow "verify" with a pin), so it stays good for 30 minutes.
 */
export declare const checkCode: import("convex/server").RegisteredAction<"public", {
    phone: string;
    code: string;
}, Promise<null>>;
export declare const peekCode: import("convex/server").RegisteredMutation<"internal", {
    phone: string;
    codeHash: string;
}, Promise<{
    error: "INVALID_CODE";
    attemptsLeft: number;
} | null>>;
/**
 * Checks a code and decides who is signing in:
 * - the account that already has this phone (sign in as them);
 * - otherwise the person signed in on this phone (the phone is added to
 *   their account; a guest becomes a full account, keeping their orders);
 * - otherwise a new account for the phone.
 * A different account already signed in can't take someone else's phone.
 * The chosen account gets a "phone-code" auth account, which holds the PIN.
 */
export declare const useCode: import("convex/server").RegisteredMutation<"internal", {
    phone: string;
    codeHash: string;
    currentUserId: import("convex/values").GenericId<"users"> | null;
}, Promise<{
    userId: Id<"users">;
    hasPin: boolean;
} | {
    error: "INVALID_CODE";
    attemptsLeft: number;
}>>;
/** For setting a PIN: the person's phone and when it was last proved with a code. */
export declare const pinGate: import("convex/server").RegisteredQuery<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<{
    phone: string | null;
    verifiedAt: number | null;
} | null>>;
/** The phone account behind a number, and whether it's blocked or its PIN is locked. */
export declare const accountFor: import("convex/server").RegisteredQuery<"internal", {
    phone: string;
}, Promise<{
    accountId: import("convex/values").GenericId<"authAccounts">;
    blocked: boolean;
    locked: boolean;
} | null>>;
/** A wrong PIN: counts it, and locks PIN log-in at the fifth in a row. */
export declare const pinFailed: import("convex/server").RegisteredMutation<"internal", {
    accountId: import("convex/values").GenericId<"authAccounts">;
}, Promise<{
    locked: boolean;
    attemptsLeft: number;
}>>;
/** The right PIN, or a new one set with a texted code: the count starts again. */
export declare const pinCleared: import("convex/server").RegisteredMutation<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<null>>;
/** For confirmItsYou (lib/reauth.ts): the signed-in person's PIN log-in and password log-in, if any. */
export declare const credentialsOf: import("convex/server").RegisteredQuery<"internal", {}, Promise<{
    phone: string | null;
    accountId: import("convex/values").GenericId<"authAccounts"> | null;
    email: string | null;
    locked: boolean;
} | null>>;
/** The signed-in person's phone sign-in: their number, and whether a PIN is set. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    phone: string | null;
    hasPhoneLogin: boolean;
    hasPin: boolean;
} | null>>;
