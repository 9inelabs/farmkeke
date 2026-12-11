/** The caller's latest application with its documents and what's missing. */
export declare const mine: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    photoUrl: string | null;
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
    problems: Partial<Record<import("./lib/application").Section, string[]>>;
    expectedDecisionAt: number | null;
    _id: import("convex/values").GenericId<"farmerApplications">;
    _creationTime: number;
    phone?: string | undefined;
    lga?: string | undefined;
    state?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    nin?: string | undefined;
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
} | null>>;
/** F-01 "Apply now" / F-09d "Start a new application". */
export declare const start: import("convex/server").RegisteredMutation<"public", {}, Promise<import("convex/values").GenericId<"farmerApplications">>>;
/**
 * The short form's first screen ("Let's get to know you"): the farmer's name
 * and photo, their NIN, the farm's name, and where it is. Partial saves are fine.
 */
export declare const saveProfile: import("convex/server").RegisteredMutation<"public", {
    lga?: string | undefined;
    state?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    nin?: string | undefined;
    photoStorageId?: import("convex/values").GenericId<"_storage"> | null | undefined;
    address?: string | undefined;
    fullName?: string | undefined;
    farmName?: string | undefined;
}, Promise<void>>;
/** F-03 Farm details. Partial saves are fine; submit checks everything. */
export declare const saveFarm: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    lga?: string | undefined;
    state?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    address?: string | undefined;
    farmName?: string | undefined;
    farmSize?: "under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined;
    farmType?: "crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined;
}, Promise<void>>;
/** F-04 What you grow. */
export declare const saveProduce: import("convex/server").RegisteredMutation<"public", {
    mainCrops?: string | undefined;
    typicalVolume?: string | undefined;
    categoryIds: import("convex/values").GenericId<"categories">[];
    seasons: ("all_year" | "rainy" | "dry")[];
}, Promise<void>>;
/** F-05 Collection details. */
export declare const saveCollection: import("convex/server").RegisteredMutation<"public", {
    collectionAddress?: string | undefined;
    leadTimeHours?: number | undefined;
    collectionHours: {
        day: number;
        opens: string;
        closes: string;
    }[];
}, Promise<void>>;
/** F-07 Payout details. */
export declare const savePayout: import("convex/server").RegisteredMutation<"public", {
    bankCode?: string | undefined;
    accountNumber?: string | undefined;
    accountName?: string | undefined;
}, Promise<void>>;
/** F-06: an upload URL for one document photo (also used by F-70 and F-73). */
export declare const generateUploadUrl: import("convex/server").RegisteredMutation<"public", {}, Promise<string>>;
/** F-06: attach an uploaded photo. ID, proof of address and letter keep one photo each. */
export declare const addDocument: import("convex/server").RegisteredMutation<"public", {
    storageId: import("convex/values").GenericId<"_storage">;
    kind: "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
}, Promise<import("convex/values").GenericId<"farmerDocuments">>>;
export declare const removeDocument: import("convex/server").RegisteredMutation<"public", {
    documentId: import("convex/values").GenericId<"farmerDocuments">;
}, Promise<void>>;
/** F-08 Submit (and F-09b Resubmit). */
export declare const submit: import("convex/server").RegisteredMutation<"public", {
    acceptTerms: boolean;
}, Promise<{
    reference: string;
}>>;
