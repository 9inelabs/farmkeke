export declare const farmForSync: import("convex/server").RegisteredQuery<"internal", {
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<{
    name: string;
    bankCode: string;
    accountNumber: string;
    phone: string;
    code: string | null;
    percentage: number;
} | null>>;
export declare const saveResult: import("convex/server").RegisteredMutation<"internal", {
    code?: string | undefined;
    error?: string | undefined;
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<null>>;
/** Creates the farm's subaccount, or updates it to the farm's current bank account. */
export declare const sync: import("convex/server").RegisteredAction<"internal", {
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<null>>;
/**
 * A closed farm (its farmer deleted their account, audit STORE-01): Paystack
 * stops paying shares to its subaccount. Nothing is sent without a key.
 */
export declare const deactivate: import("convex/server").RegisteredAction<"internal", {
    code: string;
}, Promise<null>>;
/** Cron: farms still without a working subaccount get another try. */
export declare const syncMissing: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    scheduled: number;
}>>;
