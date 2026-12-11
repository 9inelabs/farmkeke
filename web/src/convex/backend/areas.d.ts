/** Areas Farmkeke delivers to in one state (M-06 Choose your area). */
export declare const listServiceAreas: import("convex/server").RegisteredQuery<"public", {
    state: string;
}, Promise<{
    _id: import("convex/values").GenericId<"serviceAreas">;
    _creationTime: number;
    latitude?: number | undefined;
    longitude?: number | undefined;
    deliveryFeeKobo?: number | undefined;
    radiusKm?: number | undefined;
    name: string;
    lga: string;
    state: string;
    sortOrder: number;
    active: boolean;
}[]>>;
/** States with at least one active service area (M-06 state picker). */
export declare const listServedStates: import("convex/server").RegisteredQuery<"public", {}, Promise<string[]>>;
/**
 * M-05: matches the phone's position to a served area. When none covers it,
 * returns the nearest pickup point instead (M-07).
 */
export declare const matchLocation: import("convex/server").RegisteredQuery<"public", {
    latitude: number;
    longitude: number;
}, Promise<{
    kind: "served";
    area: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
        state: string;
        lga: string;
    };
    nearestPickupPoint?: undefined;
} | {
    kind: "outside";
    nearestPickupPoint: null;
    area?: undefined;
}>>;
/**
 * M-07 / W-09b "Notify me when available". Takes an email, a Nigerian phone
 * number, or both (Phase 3c: `phone` added and `email` made optional).
 */
export declare const requestArea: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    email?: string | undefined;
    state?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    place: string;
}, Promise<void>>;
