/** A-20: queue by status, oldest submission first (default: new requests). */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "submitted" | "draft" | "more_info" | "approved" | "rejected" | undefined;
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
        _id: import("convex/values").GenericId<"farmerApplications">;
        reference: string | null;
        farmName: string | null;
        state: string | null;
        lga: string | null;
        submittedAt: number | null;
        status: "submitted" | "draft" | "more_info" | "approved" | "rejected";
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** A-20 tabs: applications per status (up to 99 each). */
export declare const counts: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    submitted: number;
    more_info: number;
}>>;
/** A-21 / A-22: everything about one application, with document photo URLs. */
export declare const get: import("convex/server").RegisteredQuery<"public", {
    applicationId: import("convex/values").GenericId<"farmerApplications">;
}, Promise<{
    application: {
        nin: string | undefined;
        _id: import("convex/values").GenericId<"farmerApplications">;
        _creationTime: number;
        phone?: string | undefined;
        lga?: string | undefined;
        state?: string | undefined;
        latitude?: number | undefined;
        longitude?: number | undefined;
        photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
        address?: string | undefined;
        reference?: string | undefined;
        fullName?: string | undefined;
        farmName?: string | undefined;
        farmSize?: "under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined;
        farmType?: "crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined;
        mainCrops?: string | undefined;
        typicalVolume?: string | undefined;
        collectionAddress?: string | undefined;
        leadTimeHours?: number | undefined;
        bankCode?: string | undefined;
        bankName?: string | undefined;
        accountNumber?: string | undefined;
        accountName?: string | undefined;
        termsAcceptedAt?: number | undefined;
        submittedAt?: number | undefined;
        decidedAt?: number | undefined;
        moreInfo?: {
            note: string;
            sections: ("farm" | "produce" | "collection" | "documents" | "payout")[];
        } | undefined;
        rejection?: {
            note: string;
            reason: string;
            reapplyAfter: number;
        } | undefined;
        userId: import("convex/values").GenericId<"users">;
        status: "submitted" | "draft" | "more_info" | "approved" | "rejected";
        collectionHours: {
            day: number;
            opens: string;
            closes: string;
        }[];
        categoryIds: import("convex/values").GenericId<"categories">[];
        seasons: ("all_year" | "rainy" | "dry")[];
    };
    photoUrl: string | null;
    applicant: {
        _id: import("convex/values").GenericId<"users">;
        name: string | undefined;
        email: string | undefined;
        phone: string | undefined;
    } | null;
    categories: string[];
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
    history: {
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
/** A-23: approve. Creates the farm, so farmer mode unlocks in the applicant's app. */
export declare const approve: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    applicationId: import("convex/values").GenericId<"farmerApplications">;
}, Promise<import("convex/values").GenericId<"farms">>>;
/** A-24: ask the applicant to fix specific sections (they see F-09b). */
export declare const requestMoreInfo: import("convex/server").RegisteredMutation<"public", {
    rejectDocumentIds?: import("convex/values").GenericId<"farmerDocuments">[] | undefined;
    note: string;
    sections: ("farm" | "produce" | "collection" | "documents" | "payout")[];
    applicationId: import("convex/values").GenericId<"farmerApplications">;
}, Promise<void>>;
/** A-25: reject with a reason and the date they can reapply. Bank details are kept. */
export declare const reject: import("convex/server").RegisteredMutation<"public", {
    note: string;
    reason: string;
    applicationId: import("convex/values").GenericId<"farmerApplications">;
    reapplyAfterDays: number;
}, Promise<void>>;
