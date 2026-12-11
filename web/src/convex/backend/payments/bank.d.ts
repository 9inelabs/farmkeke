/** Signed-in accounts only, and a few lookups per 10 minutes. */
export declare const lookupGate: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    live: boolean;
}>>;
type Resolved = {
    accountNumber: string;
    bankCode: string;
    bankName: string | null;
    accountName: string | null;
    verified: boolean;
    simulated: boolean;
};
/** F-07 / F-62: the account holder's name for a bank and account number. */
export declare const resolveAccount: import("convex/server").RegisteredAction<"public", {
    bankCode: string;
    accountNumber: string;
}, Promise<Resolved>>;
/** Saves the checked account on the caller's farm. */
export declare const applyPayoutAccount: import("convex/server").RegisteredMutation<"internal", {
    bankCode: string;
    accountNumber: string;
    accountName: string;
}, Promise<{
    bankName: string;
    accountName: string;
    accountLast4: string;
}>>;
/** F-62: change where released money goes; the name is checked with the bank. */
export declare const savePayoutAccount: import("convex/server").RegisteredAction<"public", {
    accountName?: string | undefined;
    secret?: string | undefined;
    bankCode: string;
    accountNumber: string;
}, Promise<{
    bankName: string;
    accountName: string;
    accountLast4: string;
    verified: boolean;
}>>;
export {};
