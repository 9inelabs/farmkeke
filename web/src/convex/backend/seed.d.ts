export declare const run: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    categories: number;
    units: number;
    appConfig: number;
}>>;
/** Development only: the made-up delivery areas above, each with a ₦1,000 fee. */
export declare const sampleAreas: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    serviceAreas: number;
}>>;
/**
 * Production too: every part of Imo State as a delivery area (lib/imoAreas.ts).
 *   npx convex run seed:imoAreas --prod
 * Adds the areas that are missing, after the ones already there. An area with
 * the same name is left as staff set it, except that one with no centre gets
 * this one's, so GPS can find it.
 */
export declare const imoAreas: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    added: number;
    centred: number;
    alreadyThere: number;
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
