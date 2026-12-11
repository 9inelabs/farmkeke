/**
 * Whether real payments can be taken (audit SEC-04). keyMode "missing" means
 * shoppers can't pay at all; "test" means test cards pass, so no real money
 * moves; testStep means the free "Pay (test)" button is showing.
 */
export declare const payments: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    keyMode: "live" | "missing" | "test";
    testStep: boolean;
}>>;
export declare const setAppStatus: import("convex/server").RegisteredMutation<"public", {
    minAppVersion?: string | undefined;
    latestAppVersion?: string | undefined;
    androidStoreUrl?: string | undefined;
    iosStoreUrl?: string | undefined;
    maintenanceActive?: boolean | undefined;
    maintenanceMessage?: string | undefined;
    maintenanceUntil?: number | undefined;
    reason: string;
}, Promise<void>>;
