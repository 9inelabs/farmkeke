/** Read by every app on launch: forced update (M-S4) and maintenance (M-S5). */
export declare const get: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"appConfig">;
    _creationTime: number;
    androidStoreUrl?: string | undefined;
    iosStoreUrl?: string | undefined;
    maintenanceMessage?: string | undefined;
    maintenanceUntil?: number | undefined;
    key: "app";
    minAppVersion: string;
    latestAppVersion: string;
    maintenanceActive: boolean;
} | {
    minAppVersion: string;
    latestAppVersion: string;
    androidStoreUrl: undefined;
    iosStoreUrl: undefined;
    maintenanceActive: boolean;
    maintenanceMessage: undefined;
    maintenanceUntil: undefined;
}>>;
