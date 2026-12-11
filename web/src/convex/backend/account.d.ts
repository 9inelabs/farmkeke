/**
 * M-82 / W-45. `phone` (Phase 5) is optional: a Nigerian mobile number, or ""
 * to remove it. Farmers sign in with their phone, so a farmer's number can't
 * be used by anyone else, and a farmer can't take a number someone else has.
 */
export declare const updateProfile: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    name: string;
}, Promise<void>>;
export declare const changePassword: import("convex/server").RegisteredAction<"public", {
    currentPassword: string;
    newPassword: string;
}, Promise<void>>;
export declare const changeEmail: import("convex/server").RegisteredAction<"public", {
    currentPassword: string;
    newEmail: string;
}, Promise<void>>;
/**
 * M-95 / W-49. Returns { status: "deleted" } when the account is gone, or
 * { status: "waiting_for_orders" } when orders are still in progress: the
 * account keeps working and is deleted once they end (accountsInternal).
 * `password` is the account's password, or a farmer's 4-digit PIN (audit
 * STORE-01: farmers sign in with phone and PIN and may have no email).
 */
export declare const deleteAccount: import("convex/server").RegisteredAction<"public", {
    reason?: string | undefined;
    password: string;
}, Promise<{
    status: "deleted" | "waiting_for_orders";
}>>;
