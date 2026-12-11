export declare const run: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    categories: number;
    units: number;
    appConfig: number;
}>>;
/** Development only: the made-up delivery areas above, each with a ₦1,000 fee. */
export declare const sampleAreas: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    serviceAreas: number;
}>>;
export declare const demoStorefront: import("convex/server").RegisteredMutation<"internal", {
    today: string;
}, Promise<{
    added: number;
    updated: number;
    banner: boolean;
    note: string;
} | {
    added: number;
    updated: number;
    banner: boolean;
    note?: undefined;
}>>;
