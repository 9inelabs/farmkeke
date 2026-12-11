/** The signed-in farmer's farm with its setup checklist, or null. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    accountNumber: undefined;
    accountLast4: string;
    photoUrl: string | null;
    categories: {
        _id: import("convex/values").GenericId<"categories">;
        name: string;
    }[];
    checklist: {
        profile: boolean;
        collection: boolean;
        firstListing: boolean;
    };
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
    accountName: string;
    applicationId: import("convex/values").GenericId<"farmerApplications">;
    openDays: number[];
    holidayMode: boolean;
    trusted: boolean;
} | null>>;
/** F-70 Business profile. */
export declare const updateProfile: import("convex/server").RegisteredMutation<"public", {
    photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
    name: string;
    address: string;
    description: string;
}, Promise<void>>;
/** F-71 Fulfilment settings: when and where Farmkeke riders collect. */
export declare const updateFulfilment: import("convex/server").RegisteredMutation<"public", {
    collectionHours: {
        day: number;
        opens: string;
        closes: string;
    }[];
    collectionAddress: string;
    leadTimeHours: number;
}, Promise<void>>;
/** F-72 Availability: open days and holiday mode (holiday mode hides listings). */
export declare const updateAvailability: import("convex/server").RegisteredMutation<"public", {
    openDays: number[];
    holidayMode: boolean;
}, Promise<void>>;
/** F-73 Verification and documents. */
export declare const myDocuments: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    url: string | null;
    _id: import("convex/values").GenericId<"farmerDocuments">;
    _creationTime: number;
    note?: string | undefined;
    userId: import("convex/values").GenericId<"users">;
    status: "approved" | "rejected" | "expired" | "pending";
    applicationId: import("convex/values").GenericId<"farmerApplications">;
    storageId: import("convex/values").GenericId<"_storage">;
    kind: "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
}[]>>;
/** F-73: replace a rejected or expired document; staff review it again. */
export declare const replaceDocument: import("convex/server").RegisteredMutation<"public", {
    storageId: import("convex/values").GenericId<"_storage">;
    documentId: import("convex/values").GenericId<"farmerDocuments">;
}, Promise<void>>;
