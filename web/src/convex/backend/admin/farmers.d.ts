export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "active" | "suspended" | undefined;
    search?: string | undefined;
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
        _id: import("convex/values").GenericId<"farms">;
        name: string;
        state: string;
        lga: string;
        status: "active" | "suspended";
        trusted: boolean;
        holidayMode: boolean;
        createdAt: number;
        setUp: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<{
    farm: {
        _id: import("convex/values").GenericId<"farms">;
        _creationTime: number;
        latitude?: number | undefined;
        longitude?: number | undefined;
        photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
        farmSize?: "under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined;
        farmType?: "crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined;
        description?: string | undefined;
        suspendedReason?: string | undefined;
        closedAt?: number | undefined;
        paystackSubaccountCode?: string | undefined;
        subaccountSyncedAt?: number | undefined;
        subaccountError?: string | undefined;
        owedKobo?: number | undefined;
        ledgerTotals?: {
            lastPaidKobo?: number | undefined;
            lastPaidAt?: number | undefined;
            earnedKobo: number;
            commissionKobo: number;
            recoveredKobo: number;
            paidOrders: number;
            complete: boolean;
        } | undefined;
        profileConfirmedAt?: number | undefined;
        collectionConfirmedAt?: number | undefined;
        phone: string;
        name: string;
        lga: string;
        state: string;
        address: string;
        userId: import("convex/values").GenericId<"users">;
        status: "active" | "suspended";
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        categoryIds: import("convex/values").GenericId<"categories">[];
        collectionAddress: string;
        leadTimeHours: number;
        bankCode: string;
        bankName: string;
        accountNumber: string;
        accountName: string;
        applicationId: import("convex/values").GenericId<"farmerApplications">;
        openDays: number[];
        holidayMode: boolean;
        trusted: boolean;
    };
    owner: {
        _id: import("convex/values").GenericId<"users">;
        name: string | undefined;
        email: string | undefined;
        phone: string | undefined;
    } | null;
    documents: {
        url: string | null;
        _id: import("convex/values").GenericId<"farmerDocuments">;
        _creationTime: number;
        note?: string | undefined;
        userId: import("convex/values").GenericId<"users">;
        status: "approved" | "rejected" | "expired" | "pending";
        applicationId: import("convex/values").GenericId<"farmerApplications">;
        storageId: import("convex/values").GenericId<"_storage">;
        kind: "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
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
} | null>>;
/** A-32: suspending blocks selling (F-15); shopping still works. */
export declare const setSuspended: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    suspended: boolean;
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<void>>;
/** A-31: trusted farms' listings go live without review (Phase 4). */
export declare const setTrusted: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    trusted: boolean;
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<void>>;
/** A-33: correct farm details on the farmer's behalf. */
export declare const updateDetails: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    name?: string | undefined;
    lga?: string | undefined;
    state?: string | undefined;
    address?: string | undefined;
    reason: string;
    farmId: import("convex/values").GenericId<"farms">;
}, Promise<void>>;
/** A-31 Documents tab: approve, ask for a new photo, or mark a document expired (F-73). */
export declare const reviewDocument: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    status: "approved" | "rejected" | "expired";
    reason: string;
    documentId: import("convex/values").GenericId<"farmerDocuments">;
}, Promise<void>>;
