export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    area: {
        name: string;
        state: string;
        lga: string;
    } | null;
    _id: import("convex/values").GenericId<"addresses">;
    _creationTime: number;
    latitude?: number | undefined;
    longitude?: number | undefined;
    directions?: string | undefined;
    street: string;
    landmark: string;
    serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
    userId: import("convex/values").GenericId<"users">;
    label: "home" | "other" | "work";
    isDefault: boolean;
}[]>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    addressId: import("convex/values").GenericId<"addresses">;
}, Promise<{
    area: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
        state: string;
    } | null;
    _id: import("convex/values").GenericId<"addresses">;
    _creationTime: number;
    latitude?: number | undefined;
    longitude?: number | undefined;
    directions?: string | undefined;
    street: string;
    landmark: string;
    serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
    userId: import("convex/values").GenericId<"users">;
    label: "home" | "other" | "work";
    isDefault: boolean;
} | null>>;
export declare const create: import("convex/server").RegisteredMutation<"public", {
    latitude?: number | undefined;
    longitude?: number | undefined;
    directions?: string | undefined;
    street: string;
    landmark: string;
    serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
    label: "home" | "other" | "work";
    isDefault: boolean;
}, Promise<import("convex/values").GenericId<"addresses">>>;
export declare const update: import("convex/server").RegisteredMutation<"public", {
    latitude?: number | undefined;
    longitude?: number | undefined;
    directions?: string | undefined;
    street: string;
    landmark: string;
    serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
    label: "home" | "other" | "work";
    isDefault: boolean;
    addressId: import("convex/values").GenericId<"addresses">;
}, Promise<void>>;
export declare const remove: import("convex/server").RegisteredMutation<"public", {
    addressId: import("convex/values").GenericId<"addresses">;
}, Promise<void>>;
