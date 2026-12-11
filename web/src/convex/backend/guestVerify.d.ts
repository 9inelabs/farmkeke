/**
 * What the confirm step shows: whether it's needed, and where codes can go.
 * null when the checkout isn't the caller's (never throws, so the
 * order-placed screen keeps working after a guest becomes an account).
 */
export declare const status: import("convex/server").RegisteredQuery<"public", {
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<{
    needed: boolean;
    phone: string;
    email: string | null;
    textAvailable: boolean;
} | null>>;
/** Stores a fresh code for the checkout, within the limits. Returns where to send it. */
export declare const issue: import("convex/server").RegisteredMutation<"internal", {
    device?: string | undefined;
    codeHash: string;
    checkoutId: import("convex/values").GenericId<"checkouts">;
    by: "email" | "sms";
}, Promise<{
    phone: string;
    email: string | null;
    reference: string;
    userId: import("convex/values").GenericId<"users">;
}>>;
/** Sends the guest a code by text or email. */
export declare const sendCode: import("convex/server").RegisteredAction<"public", {
    device?: string | undefined;
    checkoutId: import("convex/values").GenericId<"checkouts">;
    by: "email" | "sms";
}, Promise<null>>;
/** Checks the code. A right one sends the checkout's orders to their farms. */
export declare const confirm: import("convex/server").RegisteredMutation<"public", {
    code: string;
    checkoutId: import("convex/values").GenericId<"checkouts">;
}, Promise<{
    sent: number;
}>>;
