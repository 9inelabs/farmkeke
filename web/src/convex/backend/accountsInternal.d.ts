export declare const PASSWORD_PROVIDER = "password";
export declare const MAX_FAILED_SIGN_INS_PER_HOUR = 5;
/** The password account for an email, if any. */
export declare const passwordAccountByEmail: import("convex/server").RegisteredQuery<"internal", {
    email: string;
}, Promise<{
    accountId: import("convex/values").GenericId<"authAccounts">;
    userId: import("convex/values").GenericId<"users">;
} | null>>;
/** The password account of the user with this phone (farmers), if any. */
export declare const passwordAccountByPhone: import("convex/server").RegisteredQuery<"internal", {
    phone: string;
}, Promise<{
    accountId: import("convex/values").GenericId<"authAccounts">;
    userId: import("convex/values").GenericId<"users">;
    email: string;
} | null>>;
/** Sign-in attempts left before the short pause (same formula as Convex Auth). */
export declare const signInAttemptsLeft: import("convex/server").RegisteredQuery<"internal", {
    accountId: import("convex/values").GenericId<"authAccounts">;
    now: number;
}, Promise<number>>;
/**
 * Reset emails per address per hour, so the reset forms can't be used to
 * flood someone's inbox. False once the limit is reached.
 */
export declare const allowResetEmail: import("convex/server").RegisteredMutation<"internal", {
    email: string;
}, Promise<boolean>>;
export declare const userById: import("convex/server").RegisteredQuery<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<{
    _id: import("convex/values").GenericId<"users">;
    _creationTime: number;
    phone?: string | undefined;
    name?: string | undefined;
    email?: string | undefined;
    image?: string | undefined;
    emailVerificationTime?: number | undefined;
    phoneVerificationTime?: number | undefined;
    pinFailures?: number | undefined;
    pinLockedAt?: number | undefined;
    isAnonymous?: boolean | undefined;
    contactVerifiedAt?: number | undefined;
    staffRole?: "super_admin" | "operations" | "finance" | "support" | undefined;
    blockedAt?: number | undefined;
    blockReason?: string | undefined;
    guestClaimToken?: string | undefined;
    guestClaimExpiresAt?: number | undefined;
    guestLinkToken?: string | undefined;
    guestLinkExpiresAt?: number | undefined;
    photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
} | null>>;
/** M-83: move a password account and its user to a new email. */
export declare const replaceEmail: import("convex/server").RegisteredMutation<"internal", {
    userId: import("convex/values").GenericId<"users">;
    newEmail: string;
}, Promise<"EMAIL_TAKEN" | "NO_ACCOUNT" | "OK">>;
/**
 * M-95: removes a user's personal data and every way to sign in as them.
 * Accounts with orders still in progress are recorded as "waiting_for_orders"
 * and kept working (to pay a bill or report a problem); the hourly
 * finishWaitingDeletions job deletes them once those orders have ended.
 */
export declare const deleteUserData: import("convex/server").RegisteredMutation<"internal", {
    reason?: string | undefined;
    userId: import("convex/values").GenericId<"users">;
}, Promise<"completed" | "waiting_for_orders">>;
/** Cron: finishes deletions that were waiting for orders to end. */
export declare const finishWaitingDeletions: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    finished: number;
}>>;
/** The caller's user (session checked), for actions that can't read the db. */
export declare const currentViewer: import("convex/server").RegisteredQuery<"internal", {}, Promise<{
    _id: import("convex/values").GenericId<"users">;
    _creationTime: number;
    phone?: string | undefined;
    name?: string | undefined;
    email?: string | undefined;
    image?: string | undefined;
    emailVerificationTime?: number | undefined;
    phoneVerificationTime?: number | undefined;
    pinFailures?: number | undefined;
    pinLockedAt?: number | undefined;
    isAnonymous?: boolean | undefined;
    contactVerifiedAt?: number | undefined;
    staffRole?: "super_admin" | "operations" | "finance" | "support" | undefined;
    blockedAt?: number | undefined;
    blockReason?: string | undefined;
    guestClaimToken?: string | undefined;
    guestClaimExpiresAt?: number | undefined;
    guestLinkToken?: string | undefined;
    guestLinkExpiresAt?: number | undefined;
    photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
} | null>>;
