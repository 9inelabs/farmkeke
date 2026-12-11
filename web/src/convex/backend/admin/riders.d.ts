/** Every rider with their areas, open jobs and deliveries since `dayStart` (the client's local midnight). */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    dayStart: number;
}, Promise<{
    _id: import("convex/values").GenericId<"riders">;
    name: string;
    phone: string;
    active: boolean;
    reviewStatus: "approved" | "rejected" | "pending";
    vehicleType: "motorbike" | "tricycle" | "car" | "van" | "bicycle" | null;
    plateNumber: string | null;
    bikeModel: string | null;
    photoUrl: string | null;
    serviceAreas: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
    }[];
    activeJobs: number;
    deliveriesToday: number;
}[]>>;
export declare const create: import("convex/server").RegisteredMutation<"public", {
    vehicleType?: "motorbike" | "tricycle" | "car" | "van" | "bicycle" | undefined;
    plateNumber?: string | undefined;
    bikeModel?: string | undefined;
    pendingReview?: boolean | undefined;
    phone: string;
    name: string;
    reason: string;
    serviceAreaIds: import("convex/values").GenericId<"serviceAreas">[];
}, Promise<import("convex/values").GenericId<"riders">>>;
export declare const update: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    name?: string | undefined;
    serviceAreaIds?: import("convex/values").GenericId<"serviceAreas">[] | undefined;
    reason: string;
    riderId: import("convex/values").GenericId<"riders">;
}, Promise<void>>;
export declare const setActive: import("convex/server").RegisteredMutation<"public", {
    active: boolean;
    reason: string;
    riderId: import("convex/values").GenericId<"riders">;
}, Promise<void>>;
/** A-55 rider profile, with photo and ID links, recent jobs and history. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    riderId: import("convex/values").GenericId<"riders">;
}, Promise<{
    _id: import("convex/values").GenericId<"riders">;
    _creationTime: number;
    name: string;
    phone: string;
    active: boolean;
    serviceAreas: {
        _id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
    }[];
    homeAddress: string | null;
    photoUrl: string | null;
    idType: "nin" | "drivers_licence" | "voters_card" | "passport" | null;
    idNumber: string | null;
    idPhotoUrl: string | null;
    vehicleType: "motorbike" | "tricycle" | "car" | "van" | "bicycle" | null;
    plateNumber: string | null;
    bikeModel: string | null;
    guarantor: {
        phone: string;
        name: string;
        address: string;
        relationship: string;
    } | null;
    bankCode: string | null;
    bankName: string | null;
    accountNumber: string | null;
    accountName: string | null;
    reviewStatus: "approved" | "rejected" | "pending";
    reviewNote: string | null;
    reviewedAt: number | null;
    reviewedBy: string | null;
    missing: string[];
    recentOrders: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        at: number;
    }[];
    history: {
        _id: import("convex/values").GenericId<"auditLog">;
        _creationTime: number;
        action: string;
        reason: string;
        actorId: import("convex/values").GenericId<"users">;
    }[];
} | null>>;
/** Banks riders can be paid into (the same list as farmers'). */
export declare const banks: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    code: string;
    name: string;
}[]>>;
/** Save any part of a rider's profile. Changing it doesn't change the review. */
export declare const saveProfile: import("convex/server").RegisteredMutation<"public", {
    photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
    bankCode?: string | undefined;
    accountNumber?: string | undefined;
    accountName?: string | undefined;
    homeAddress?: string | undefined;
    idType?: "nin" | "drivers_licence" | "voters_card" | "passport" | undefined;
    idNumber?: string | undefined;
    idPhotoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
    vehicleType?: "motorbike" | "tricycle" | "car" | "van" | "bicycle" | undefined;
    plateNumber?: string | undefined;
    bikeModel?: string | undefined;
    guarantor?: {
        phone: string;
        name: string;
        address: string;
        relationship: string;
    } | undefined;
    reason: string;
    riderId: import("convex/values").GenericId<"riders">;
}, Promise<null>>;
/** A-55 review: approve (the rider can be dispatched) or reject, with a note. */
export declare const review: import("convex/server").RegisteredMutation<"public", {
    note: string;
    riderId: import("convex/values").GenericId<"riders">;
    approve: boolean;
}, Promise<null>>;
/** Sidebar badge: riders waiting for review (up to 99). */
export declare const pendingCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
