export declare const listAllServiceAreas: import("convex/server").RegisteredQuery<"public", {}, Promise<{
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
export declare const createServiceArea: import("convex/server").RegisteredMutation<"public", {
    latitude?: number | undefined;
    longitude?: number | undefined;
    deliveryFeeKobo?: number | undefined;
    radiusKm?: number | undefined;
    name: string;
    lga: string;
    state: string;
    reason: string;
}, Promise<import("convex/values").GenericId<"serviceAreas">>>;
export declare const updateServiceArea: import("convex/server").RegisteredMutation<"public", {
    name?: string | undefined;
    lga?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    deliveryFeeKobo?: number | undefined;
    active?: boolean | undefined;
    radiusKm?: number | undefined;
    reason: string;
    areaId: import("convex/values").GenericId<"serviceAreas">;
}, Promise<void>>;
