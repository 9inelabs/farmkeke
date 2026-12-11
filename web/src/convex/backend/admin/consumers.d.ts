/** Accounts, newest first. Guests appear here once they place orders (Phase 6). */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        name: string | null;
        email: string | null;
        phone: string | null;
        isGuest: boolean;
        isStaff: boolean;
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
        } | null;
        blocked: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<{
    user: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        phone?: string | undefined;
        name?: string | undefined;
        email?: string | undefined;
        image?: string | undefined;
        emailVerificationTime?: number | undefined;
        phoneVerificationTime?: number | undefined;
        pinFailures?: number | undefined;
        pinLockedAt?: number | undefined;
        isAnonymous?: boolean | undefined;
        contactVerifiedAt?: number | undefined;
        staffRole?: "super_admin" | "operations" | "finance" | "support" | undefined;
        blockedAt?: number | undefined;
        blockReason?: string | undefined;
        guestClaimToken?: string | undefined;
        guestClaimExpiresAt?: number | undefined;
        guestLinkToken?: string | undefined;
        guestLinkExpiresAt?: number | undefined;
        photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
    };
    account: {
        _id: import("convex/values").GenericId<"users">;
        _creationTime: number;
        name: string | null;
        email: string | null;
        phone: string | null;
        isGuest: boolean;
        isStaff: boolean;
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
        } | null;
        blocked: boolean;
    };
    addresses: {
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
    }[];
    activity: {
        _id: import("convex/values").GenericId<"auditLog">;
        _creationTime: number;
        details?: string | undefined;
        reason: string;
        actorId: import("convex/values").GenericId<"users">;
        action: string;
        targetTable: string;
        targetId: string;
    }[];
    orders: {
        _id: import("convex/values").GenericId<"orders">;
        number: string;
        status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
        escrow: "none" | "held" | "released" | "refunded" | "split";
        fulfilment: "delivery" | "pickup";
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        placedAt: number;
        paidAt: number | null;
        respondBy: number | null;
        deliveredAt: number | null;
        itemCount: number;
        summary: string;
        imageUrl: string | null;
        imageUrls: (string | null)[];
        itemsTotalKobo: number;
        deliveryFeeKobo: number;
        totalKobo: number;
        window: {
            day: string;
            from: string;
            to: string;
        } | null;
        isActive: boolean;
        checkoutId: import("convex/values").GenericId<"checkouts">;
        deliveryPricedAt: number | null;
        paid: boolean;
    }[];
    signedInDevices: number;
} | null>>;
export declare const setBlocked: import("convex/server").RegisteredMutation<"public", {
    userId: import("convex/values").GenericId<"users">;
    reason: string;
    blocked: boolean;
}, Promise<void>>;
/** A-38. Deletions run straight away until orders exist (Phase 6). */
export declare const listDeletions: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<import("convex/server").PaginationResult<{
    _id: import("convex/values").GenericId<"accountDeletions">;
    _creationTime: number;
    completedAt?: number | undefined;
    reason?: string | undefined;
    userId: string;
    status: "completed" | "waiting_for_orders";
}>>>;
/** A-35 search: an account by exact email or phone number, or by name. */
export declare const find: import("convex/server").RegisteredQuery<"public", {
    query: string;
}, Promise<{
    _id: import("convex/values").GenericId<"users">;
    _creationTime: number;
    name: string | null;
    email: string | null;
    phone: string | null;
    isGuest: boolean;
    isStaff: boolean;
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        name: string;
    } | null;
    blocked: boolean;
}[]>>;
/** Signs the account out on every phone and browser (e.g. after a lost phone). */
export declare const signOutEverywhere: import("convex/server").RegisteredMutation<"public", {
    userId: import("convex/values").GenericId<"users">;
    reason: string;
}, Promise<number>>;
export declare const resetTarget: import("convex/server").RegisteredQuery<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<string | null>>;
/**
 * Emails the account the usual "reset your password" link (the shopper's
 * own reset flow). Run on the server so the staff member stays signed in.
 */
export declare const sendPasswordReset: import("convex/server").RegisteredAction<"public", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<null>>;
export declare const logReset: import("convex/server").RegisteredMutation<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<null>>;
