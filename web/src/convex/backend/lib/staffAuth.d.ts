import { type GenericActionCtxWithAuthConfig } from "@convex-dev/auth/server";
import type { DataModel, Id } from "../_generated/dataModel";
type Ctx = GenericActionCtxWithAuthConfig<DataModel>;
type Params = Record<string, unknown>;
type Authorized = {
    userId: Id<"users">;
    sessionId?: Id<"authSessions">;
} | null;
export declare const STAFF_CODE_MINUTES = 10;
export declare const STAFF_LINK_MINUTES = 60;
/** Staff passwords: 10+ characters with a letter and a number. */
export declare function assertStaffPassword(password: string): void;
export declare const staffProviders: import("@convex-dev/auth/server").EmailConfig<{
    units: {
        document: {
            _id: import("convex/values").GenericId<"units">;
            _creationTime: number;
            slug: string;
            sortOrder: number;
            singular: string;
            plural: string;
            retired: boolean;
        };
        fieldPaths: ("slug" | "_creationTime" | "sortOrder" | "singular" | "plural" | "retired") | "_id";
        indexes: {
            by_slug: ["slug", "_creationTime"];
            by_retired_and_sortOrder: ["retired", "sortOrder", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    serviceAreas: {
        document: {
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
        };
        fieldPaths: ("name" | "lga" | "state" | "latitude" | "longitude" | "_creationTime" | "sortOrder" | "deliveryFeeKobo" | "active" | "radiusKm") | "_id";
        indexes: {
            by_state_and_name: ["state", "name", "_creationTime"];
            by_active_and_state_and_sortOrder: ["active", "state", "sortOrder", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    listings: {
        document: {
            _id: import("convex/values").GenericId<"listings">;
            _creationTime: number;
            submittedAt?: number | undefined;
            description?: string | undefined;
            categoryId?: import("convex/values").GenericId<"categories"> | undefined;
            subtype?: string | undefined;
            harvestedOn?: string | undefined;
            reviewNote?: string | undefined;
            liveAt?: number | undefined;
            deletedAt?: number | undefined;
            soldOutAt?: number | undefined;
            restockedAt?: number | undefined;
            units: {
                unitId: import("convex/values").GenericId<"units">;
                priceKobo: number;
                stock: number;
                minOrder: number;
            }[];
            delivery: boolean;
            pickup: boolean;
            name: string;
            status: "draft" | "under_review" | "needs_changes" | "live" | "paused";
            farmId: import("convex/values").GenericId<"farms">;
            photoIds: import("convex/values").GenericId<"_storage">[];
        };
        fieldPaths: ("units" | "delivery" | "pickup" | "name" | "_creationTime" | "status" | "submittedAt" | "description" | "farmId" | "categoryId" | "subtype" | "harvestedOn" | "photoIds" | "reviewNote" | "liveAt" | "deletedAt" | "soldOutAt" | "restockedAt") | "_id";
        indexes: {
            by_farmId_and_status: ["farmId", "status", "_creationTime"];
            by_status_and_submittedAt: ["status", "submittedAt", "_creationTime"];
            by_status_and_harvestedOn: ["status", "harvestedOn", "_creationTime"];
            by_categoryId_and_status: ["categoryId", "status", "_creationTime"];
            by_categoryId_and_status_and_subtype: ["categoryId", "status", "subtype", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {
            search_name: {
                searchField: "name";
                filterFields: "status" | "categoryId";
            };
        };
        vectorIndexes: {};
    };
    orders: {
        document: {
            _id: import("convex/values").GenericId<"orders">;
            _creationTime: number;
            address?: {
                latitude?: number | undefined;
                longitude?: number | undefined;
                note?: string | undefined;
                street: string;
                landmark: string;
                serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
                areaName: string;
                lga: string;
                state: string;
            } | undefined;
            commissionKobo?: number | undefined;
            recoveredKobo?: number | undefined;
            pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
            window?: {
                day: string;
                from: string;
                to: string;
            } | undefined;
            paidAt?: number | undefined;
            escrowHold?: boolean | undefined;
            holdReason?: string | undefined;
            pickupCode?: string | undefined;
            respondBy?: number | undefined;
            respondReminderAt?: number | undefined;
            expiryJobId?: import("convex/values").GenericId<"_scheduled_functions"> | undefined;
            acceptedAt?: number | undefined;
            preparingAt?: number | undefined;
            packedAt?: number | undefined;
            readyAt?: number | undefined;
            handedOverAt?: number | undefined;
            arrivedAt?: number | undefined;
            collectBy?: number | undefined;
            pickupOverdueAt?: number | undefined;
            deliveredAt?: number | undefined;
            unconfirmedFlaggedAt?: number | undefined;
            confirmedAt?: number | undefined;
            confirmedVia?: "staff" | "shopper" | "pickup_code" | undefined;
            confirmedById?: import("convex/values").GenericId<"users"> | undefined;
            confirmNote?: string | undefined;
            releasedAt?: number | undefined;
            heldAt?: number | undefined;
            payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
            farmShareKobo?: number | undefined;
            endedAt?: number | undefined;
            declineReason?: "other" | "out_of_stock" | "cannot_deliver_in_time" | undefined;
            declineNote?: string | undefined;
            cancelReason?: string | undefined;
            riderId?: import("convex/values").GenericId<"riders"> | undefined;
            riderCollectAt?: number | undefined;
            disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
            reviewedAt?: number | undefined;
            deliveryPricedAt?: number | undefined;
            deliveryPricedBy?: import("convex/values").GenericId<"users"> | undefined;
            claimedFrom?: import("convex/values").GenericId<"users"> | undefined;
            number: string;
            deliveryFeeKobo: number;
            userId: import("convex/values").GenericId<"users">;
            status: "awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed";
            farmId: import("convex/values").GenericId<"farms">;
            fulfilment: "delivery" | "pickup";
            contact: {
                email?: string | undefined;
                phone: string;
                name: string;
            };
            itemsTotalKobo: number;
            totalKobo: number;
            escrow: "none" | "held" | "released" | "refunded" | "split";
            checkoutId: import("convex/values").GenericId<"checkouts">;
            items: {
                photoId?: import("convex/values").GenericId<"_storage"> | undefined;
                unitId: import("convex/values").GenericId<"units">;
                priceKobo: number;
                name: string;
                listingId: import("convex/values").GenericId<"listings">;
                unitSingular: string;
                unitPlural: string;
                quantity: number;
            }[];
        };
        fieldPaths: ("number" | "_creationTime" | "deliveryFeeKobo" | "address" | "userId" | "status" | "commissionKobo" | "recoveredKobo" | "farmId" | "fulfilment" | "contact" | "pickupPointId" | "window" | "itemsTotalKobo" | "totalKobo" | "paidAt" | "address.street" | "address.landmark" | "address.serviceAreaId" | "address.areaName" | "address.lga" | "address.state" | "address.latitude" | "address.longitude" | "address.note" | "contact.phone" | "contact.name" | "contact.email" | "window.day" | "window.from" | "window.to" | "escrow" | "checkoutId" | "escrowHold" | "holdReason" | "items" | "pickupCode" | "respondBy" | "respondReminderAt" | "expiryJobId" | "acceptedAt" | "preparingAt" | "packedAt" | "readyAt" | "handedOverAt" | "arrivedAt" | "collectBy" | "pickupOverdueAt" | "deliveredAt" | "unconfirmedFlaggedAt" | "confirmedAt" | "confirmedVia" | "confirmedById" | "confirmNote" | "releasedAt" | "heldAt" | "payoutId" | "farmShareKobo" | "endedAt" | "declineReason" | "declineNote" | "cancelReason" | "riderId" | "riderCollectAt" | "disputeId" | "reviewedAt" | "deliveryPricedAt" | "deliveryPricedBy" | "claimedFrom") | "_id";
        indexes: {
            by_checkoutId: ["checkoutId", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_farmId_and_status: ["farmId", "status", "_creationTime"];
            by_number: ["number", "_creationTime"];
            by_status_and_respondBy: ["status", "respondBy", "_creationTime"];
            by_status_and_deliveredAt: ["status", "deliveredAt", "_creationTime"];
            by_status_and_collectBy: ["status", "collectBy", "_creationTime"];
            by_escrow: ["escrow", "_creationTime"];
            by_farmId_and_escrow: ["farmId", "escrow", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_riderId: ["riderId", "_creationTime"];
            by_window_day_and_address_serviceAreaId: ["window.day", "address.serviceAreaId", "_creationTime"];
            by_contact_email: ["contact.email", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    users: {
        document: {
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
        fieldPaths: ("phone" | "name" | "email" | "image" | "emailVerificationTime" | "phoneVerificationTime" | "pinFailures" | "pinLockedAt" | "isAnonymous" | "contactVerifiedAt" | "staffRole" | "blockedAt" | "blockReason" | "guestClaimToken" | "guestClaimExpiresAt" | "guestLinkToken" | "guestLinkExpiresAt" | "photoStorageId" | "_creationTime") | "_id";
        indexes: {
            email: ["email", "_creationTime"];
            phone: ["phone", "_creationTime"];
            by_staffRole: ["staffRole", "_creationTime"];
            by_guestClaimToken: ["guestClaimToken", "_creationTime"];
            by_guestLinkToken: ["guestLinkToken", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {
            search_name: {
                searchField: "name";
                filterFields: never;
            };
        };
        vectorIndexes: {};
    };
    categories: {
        document: {
            _id: import("convex/values").GenericId<"categories">;
            _creationTime: number;
            subtypes?: {
                name: string;
                slug: string;
            }[] | undefined;
            name: string;
            slug: string;
            illustration: string;
            sortOrder: number;
            hidden: boolean;
        };
        fieldPaths: ("name" | "slug" | "_creationTime" | "illustration" | "sortOrder" | "hidden" | "subtypes") | "_id";
        indexes: {
            by_slug: ["slug", "_creationTime"];
            by_hidden_and_sortOrder: ["hidden", "sortOrder", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    pickupPoints: {
        document: {
            _id: import("convex/values").GenericId<"pickupPoints">;
            _creationTime: number;
            photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
            phone: string;
            name: string;
            lga: string;
            state: string;
            latitude: number;
            longitude: number;
            active: boolean;
            hours: {
                day: number;
                opens: string;
                closes: string;
            }[];
            address: string;
            collectWithinDays: number;
        };
        fieldPaths: ("phone" | "name" | "lga" | "state" | "latitude" | "longitude" | "photoStorageId" | "_creationTime" | "active" | "hours" | "address" | "collectWithinDays") | "_id";
        indexes: {
            by_name: ["name", "_creationTime"];
            by_active_and_state: ["active", "state", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    addresses: {
        document: {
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
        };
        fieldPaths: ("street" | "landmark" | "serviceAreaId" | "latitude" | "longitude" | "_creationTime" | "userId" | "label" | "isDefault" | "directions") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    appConfig: {
        document: {
            _id: import("convex/values").GenericId<"appConfig">;
            _creationTime: number;
            androidStoreUrl?: string | undefined;
            iosStoreUrl?: string | undefined;
            maintenanceMessage?: string | undefined;
            maintenanceUntil?: number | undefined;
            key: "app";
            minAppVersion: string;
            latestAppVersion: string;
            maintenanceActive: boolean;
        };
        fieldPaths: ("_creationTime" | "key" | "minAppVersion" | "latestAppVersion" | "androidStoreUrl" | "iosStoreUrl" | "maintenanceActive" | "maintenanceMessage" | "maintenanceUntil") | "_id";
        indexes: {
            by_key: ["key", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    areaRequests: {
        document: {
            _id: import("convex/values").GenericId<"areaRequests">;
            _creationTime: number;
            phone?: string | undefined;
            email?: string | undefined;
            state?: string | undefined;
            latitude?: number | undefined;
            longitude?: number | undefined;
            userId?: import("convex/values").GenericId<"users"> | undefined;
            place: string;
        };
        fieldPaths: ("phone" | "email" | "state" | "latitude" | "longitude" | "_creationTime" | "userId" | "place") | "_id";
        indexes: {
            by_email: ["email", "_creationTime"];
            by_phone: ["phone", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    accountDeletions: {
        document: {
            _id: import("convex/values").GenericId<"accountDeletions">;
            _creationTime: number;
            completedAt?: number | undefined;
            reason?: string | undefined;
            userId: string;
            status: "completed" | "waiting_for_orders";
        };
        fieldPaths: ("_creationTime" | "userId" | "status" | "completedAt" | "reason") | "_id";
        indexes: {
            by_status: ["status", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    counters: {
        document: {
            _id: import("convex/values").GenericId<"counters">;
            _creationTime: number;
            name: string;
            value: number;
        };
        fieldPaths: ("name" | "_creationTime" | "value") | "_id";
        indexes: {
            by_name: ["name", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    farmerApplications: {
        document: {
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
        };
        fieldPaths: ("phone" | "lga" | "state" | "latitude" | "longitude" | "nin" | "photoStorageId" | "_creationTime" | "address" | "userId" | "status" | "collectionHours" | "reference" | "fullName" | "farmName" | "farmSize" | "farmType" | "categoryIds" | "mainCrops" | "typicalVolume" | "seasons" | "collectionAddress" | "leadTimeHours" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "termsAcceptedAt" | "submittedAt" | "decidedAt" | "moreInfo" | "rejection" | "moreInfo.note" | "moreInfo.sections" | "rejection.note" | "rejection.reason" | "rejection.reapplyAfter") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_status_and_submittedAt: ["status", "submittedAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    farmerDocuments: {
        document: {
            _id: import("convex/values").GenericId<"farmerDocuments">;
            _creationTime: number;
            note?: string | undefined;
            userId: import("convex/values").GenericId<"users">;
            status: "approved" | "rejected" | "expired" | "pending";
            applicationId: import("convex/values").GenericId<"farmerApplications">;
            storageId: import("convex/values").GenericId<"_storage">;
            kind: "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
        };
        fieldPaths: ("note" | "_creationTime" | "userId" | "status" | "applicationId" | "storageId" | "kind") | "_id";
        indexes: {
            by_applicationId: ["applicationId", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    phoneCodes: {
        document: {
            _id: import("convex/values").GenericId<"phoneCodes">;
            _creationTime: number;
            phone: string;
            codeHash: string;
            expiresAt: number;
            attempts: number;
        };
        fieldPaths: ("phone" | "_creationTime" | "codeHash" | "expiresAt" | "attempts") | "_id";
        indexes: {
            by_phone: ["phone", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    farms: {
        document: {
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
        fieldPaths: ("phone" | "name" | "lga" | "state" | "latitude" | "longitude" | "photoStorageId" | "_creationTime" | "address" | "userId" | "status" | "collectionHours" | "farmSize" | "farmType" | "categoryIds" | "collectionAddress" | "leadTimeHours" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "applicationId" | "description" | "openDays" | "holidayMode" | "suspendedReason" | "closedAt" | "trusted" | "paystackSubaccountCode" | "subaccountSyncedAt" | "subaccountError" | "owedKobo" | "ledgerTotals" | "profileConfirmedAt" | "collectionConfirmedAt" | "ledgerTotals.earnedKobo" | "ledgerTotals.commissionKobo" | "ledgerTotals.recoveredKobo" | "ledgerTotals.paidOrders" | "ledgerTotals.lastPaidKobo" | "ledgerTotals.lastPaidAt" | "ledgerTotals.complete") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {
            search_name: {
                searchField: "name";
                filterFields: "status";
            };
        };
        vectorIndexes: {};
    };
    listingCounts: {
        document: {
            _id: import("convex/values").GenericId<"listingCounts">;
            _creationTime: number;
            key: string;
            scope: "farm" | "category" | "subtype";
            count: number;
        };
        fieldPaths: ("_creationTime" | "key" | "scope" | "count") | "_id";
        indexes: {
            by_scope_and_key: ["scope", "key", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    farmStats: {
        document: {
            _id: import("convex/values").GenericId<"farmStats">;
            _creationTime: number;
            replyMinutes?: number[] | undefined;
            farmId: import("convex/values").GenericId<"farms">;
            responseHours: number[];
        };
        fieldPaths: ("_creationTime" | "farmId" | "responseHours" | "replyMinutes") | "_id";
        indexes: {
            by_farmId: ["farmId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    homeBanners: {
        document: {
            _id: import("convex/values").GenericId<"homeBanners">;
            _creationTime: number;
            listingId: import("convex/values").GenericId<"listings">;
            sortOrder: number;
            active: boolean;
            tag: string;
            title: string;
            buttonLabel: string;
        };
        fieldPaths: ("listingId" | "_creationTime" | "sortOrder" | "active" | "tag" | "title" | "buttonLabel") | "_id";
        indexes: {
            by_active_and_sortOrder: ["active", "sortOrder", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    sitePhotos: {
        document: {
            _id: import("convex/values").GenericId<"sitePhotos">;
            _creationTime: number;
            focusX?: number | undefined;
            focusY?: number | undefined;
            storageId: import("convex/values").GenericId<"_storage">;
            slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
            focus: "left" | "center" | "right";
            updatedAt: number;
            updatedBy: import("convex/values").GenericId<"users">;
        };
        fieldPaths: ("_creationTime" | "storageId" | "slot" | "focus" | "focusX" | "focusY" | "updatedAt" | "updatedBy") | "_id";
        indexes: {
            by_slot: ["slot", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    listingEvents: {
        document: {
            _id: import("convex/values").GenericId<"listingEvents">;
            _creationTime: number;
            details?: string | undefined;
            listingId: import("convex/values").GenericId<"listings">;
            kind: string;
            actorId: import("convex/values").GenericId<"users">;
        };
        fieldPaths: ("listingId" | "_creationTime" | "kind" | "actorId" | "details") | "_id";
        indexes: {
            by_listingId: ["listingId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    auditLog: {
        document: {
            _id: import("convex/values").GenericId<"auditLog">;
            _creationTime: number;
            details?: string | undefined;
            reason: string;
            actorId: import("convex/values").GenericId<"users">;
            action: string;
            targetTable: string;
            targetId: string;
        };
        fieldPaths: ("_creationTime" | "reason" | "actorId" | "details" | "action" | "targetTable" | "targetId") | "_id";
        indexes: {
            by_actorId: ["actorId", "_creationTime"];
            by_targetTable_and_targetId: ["targetTable", "targetId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    staffRoles: {
        document: {
            _id: import("convex/values").GenericId<"staffRoles">;
            _creationTime: number;
            name: string;
            sortOrder: number;
            key: string;
            description: string;
            permissions: string[];
            builtIn: boolean;
        };
        fieldPaths: ("name" | "_creationTime" | "sortOrder" | "key" | "description" | "permissions" | "builtIn") | "_id";
        indexes: {
            by_key: ["key", "_creationTime"];
            by_sortOrder: ["sortOrder", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    staffMembers: {
        document: {
            _id: import("convex/values").GenericId<"staffMembers">;
            _creationTime: number;
            phone?: string | undefined;
            note?: string | undefined;
            decidedAt?: number | undefined;
            roleId?: import("convex/values").GenericId<"staffRoles"> | undefined;
            emailConfirmedAt?: number | undefined;
            decidedBy?: import("convex/values").GenericId<"users"> | undefined;
            decisionNote?: string | undefined;
            invitePending?: boolean | undefined;
            lastSignInAt?: number | undefined;
            name: string;
            email: string;
            userId: import("convex/values").GenericId<"users">;
            status: "more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated";
            jobTitle: string;
            appliedAt: number;
        };
        fieldPaths: ("phone" | "name" | "email" | "note" | "_creationTime" | "userId" | "status" | "decidedAt" | "jobTitle" | "roleId" | "appliedAt" | "emailConfirmedAt" | "decidedBy" | "decisionNote" | "invitePending" | "lastSignInAt") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_email: ["email", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_roleId_and_status: ["roleId", "status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authSessions: {
        document: {
            _id: import("convex/values").GenericId<"authSessions">;
            _creationTime: number;
            userId: import("convex/values").GenericId<"users">;
            expirationTime: number;
        };
        fieldPaths: "_id" | ("_creationTime" | "userId" | "expirationTime");
        indexes: {
            userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    staffSessions: {
        document: {
            _id: import("convex/values").GenericId<"staffSessions">;
            _creationTime: number;
            userId: import("convex/values").GenericId<"users">;
            sessionId: import("convex/values").GenericId<"authSessions">;
            verifiedAt: number;
        };
        fieldPaths: ("_creationTime" | "userId" | "sessionId" | "verifiedAt") | "_id";
        indexes: {
            by_sessionId: ["sessionId", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    checkouts: {
        document: {
            _id: import("convex/values").GenericId<"checkouts">;
            _creationTime: number;
            address?: {
                latitude?: number | undefined;
                longitude?: number | undefined;
                note?: string | undefined;
                street: string;
                landmark: string;
                serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
                areaName: string;
                lga: string;
                state: string;
            } | undefined;
            pickupPointId?: import("convex/values").GenericId<"pickupPoints"> | undefined;
            window?: {
                day: string;
                from: string;
                to: string;
            } | undefined;
            paidAt?: number | undefined;
            paymentProvider?: "paystack" | "simulated" | undefined;
            paymentReference?: string | undefined;
            abandonedAt?: number | undefined;
            abandonReason?: string | undefined;
            replaces?: import("convex/values").GenericId<"checkouts"> | undefined;
            billedAt?: number | undefined;
            payBy?: number | undefined;
            payToken?: string | undefined;
            deliveryFeeKobo: number;
            userId: import("convex/values").GenericId<"users">;
            status: "awaiting_payment" | "paid" | "awaiting_bill" | "abandoned";
            reference: string;
            fulfilment: "delivery" | "pickup";
            contact: {
                email?: string | undefined;
                phone: string;
                name: string;
            };
            itemsTotalKobo: number;
            totalKobo: number;
        };
        fieldPaths: ("_creationTime" | "deliveryFeeKobo" | "address" | "userId" | "status" | "reference" | "fulfilment" | "contact" | "pickupPointId" | "window" | "itemsTotalKobo" | "totalKobo" | "paidAt" | "paymentProvider" | "paymentReference" | "abandonedAt" | "abandonReason" | "replaces" | "billedAt" | "payBy" | "payToken" | "address.street" | "address.landmark" | "address.serviceAreaId" | "address.areaName" | "address.lga" | "address.state" | "address.latitude" | "address.longitude" | "address.note" | "contact.phone" | "contact.name" | "contact.email" | "window.day" | "window.from" | "window.to") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_reference: ["reference", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_payToken: ["payToken", "_creationTime"];
            by_contact_phone_and_status: ["contact.phone", "status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    payouts: {
        document: {
            _id: import("convex/values").GenericId<"payouts">;
            _creationTime: number;
            sending?: boolean | undefined;
            failureReason?: string | undefined;
            sendStartedAt?: number | undefined;
            sentAt?: number | undefined;
            transferCode?: string | undefined;
            recipientCode?: string | undefined;
            grossKobo?: number | undefined;
            debtKobo?: number | undefined;
            feeKobo?: number | undefined;
            releasedBy?: import("convex/values").GenericId<"users"> | undefined;
            status: "failed" | "pending" | "sent";
            reference: string;
            bankName: string;
            attempts: number;
            farmId: import("convex/values").GenericId<"farms">;
            amountKobo: number;
            provider: "paystack" | "simulated";
            accountLast4: string;
        };
        fieldPaths: ("sending" | "_creationTime" | "status" | "reference" | "bankName" | "attempts" | "farmId" | "amountKobo" | "provider" | "failureReason" | "sendStartedAt" | "sentAt" | "transferCode" | "recipientCode" | "accountLast4" | "grossKobo" | "debtKobo" | "feeKobo" | "releasedBy") | "_id";
        indexes: {
            by_farmId: ["farmId", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_reference: ["reference", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    riders: {
        document: {
            _id: import("convex/values").GenericId<"riders">;
            _creationTime: number;
            photoStorageId?: import("convex/values").GenericId<"_storage"> | undefined;
            bankCode?: string | undefined;
            bankName?: string | undefined;
            accountNumber?: string | undefined;
            accountName?: string | undefined;
            reviewNote?: string | undefined;
            reviewedAt?: number | undefined;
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
            reviewStatus?: "approved" | "rejected" | "pending" | undefined;
            reviewedBy?: import("convex/values").GenericId<"users"> | undefined;
            phone: string;
            name: string;
            active: boolean;
            serviceAreaIds: import("convex/values").GenericId<"serviceAreas">[];
        };
        fieldPaths: ("phone" | "name" | "photoStorageId" | "_creationTime" | "active" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "reviewNote" | "reviewedAt" | "serviceAreaIds" | "homeAddress" | "idType" | "idNumber" | "idPhotoStorageId" | "vehicleType" | "plateNumber" | "bikeModel" | "guarantor" | "reviewStatus" | "reviewedBy" | "guarantor.phone" | "guarantor.name" | "guarantor.address" | "guarantor.relationship") | "_id";
        indexes: {
            by_active: ["active", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    disputes: {
        document: {
            _id: import("convex/values").GenericId<"disputes">;
            _creationTime: number;
            decidedAt?: number | undefined;
            decidedBy?: import("convex/values").GenericId<"users"> | undefined;
            decisionNote?: string | undefined;
            itemQuantities?: number[] | undefined;
            farmRemindedAt?: number | undefined;
            farmReplyOverdueAt?: number | undefined;
            farmRespondedAt?: number | undefined;
            farmResponseNote?: string | undefined;
            farmResponsePhotoIds?: import("convex/values").GenericId<"_storage">[] | undefined;
            farmStance?: "agrees" | "disagrees" | "partly" | undefined;
            outcome?: "released" | "refunded" | "split" | undefined;
            refundKobo?: number | undefined;
            releaseKobo?: number | undefined;
            assigneeId?: import("convex/values").GenericId<"users"> | undefined;
            lastMessageAt?: number | undefined;
            consumerReadAt?: number | undefined;
            farmerReadAt?: number | undefined;
            staffReadAt?: number | undefined;
            number: string;
            note: string;
            userId: import("convex/values").GenericId<"users">;
            status: "open" | "farmer_responded" | "resolved";
            reason: "missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other";
            farmId: import("convex/values").GenericId<"farms">;
            photoIds: import("convex/values").GenericId<"_storage">[];
            orderId: import("convex/values").GenericId<"orders">;
            amountKobo: number;
            itemIndexes: number[];
            farmReplyBy: number;
            decideBy: number;
        };
        fieldPaths: ("number" | "note" | "_creationTime" | "userId" | "status" | "reason" | "decidedAt" | "farmId" | "photoIds" | "decidedBy" | "decisionNote" | "orderId" | "amountKobo" | "itemIndexes" | "itemQuantities" | "farmReplyBy" | "decideBy" | "farmRemindedAt" | "farmReplyOverdueAt" | "farmRespondedAt" | "farmResponseNote" | "farmResponsePhotoIds" | "farmStance" | "outcome" | "refundKobo" | "releaseKobo" | "assigneeId" | "lastMessageAt" | "consumerReadAt" | "farmerReadAt" | "staffReadAt") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_farmId: ["farmId", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    orderEvents: {
        document: {
            _id: import("convex/values").GenericId<"orderEvents">;
            _creationTime: number;
            note?: string | undefined;
            actorId?: import("convex/values").GenericId<"users"> | undefined;
            kind: string;
            actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
            orderId: import("convex/values").GenericId<"orders">;
        };
        fieldPaths: ("note" | "_creationTime" | "kind" | "actorId" | "actorKind" | "orderId") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    refunds: {
        document: {
            _id: import("convex/values").GenericId<"refunds">;
            _creationTime: number;
            actorId?: import("convex/values").GenericId<"users"> | undefined;
            disputeId?: import("convex/values").GenericId<"disputes"> | undefined;
            failureReason?: string | undefined;
            providerRefundId?: string | undefined;
            providerStatus?: string | undefined;
            expectedAt?: number | undefined;
            sendStartedAt?: number | undefined;
            sentAt?: number | undefined;
            settledAt?: number | undefined;
            farmDebtKobo?: number | undefined;
            userId: import("convex/values").GenericId<"users">;
            status: "queued" | "sending" | "processing" | "processed" | "failed";
            reason: string;
            kind: "full" | "part";
            attempts: number;
            farmId: import("convex/values").GenericId<"farms">;
            checkoutId: import("convex/values").GenericId<"checkouts">;
            orderId: import("convex/values").GenericId<"orders">;
            amountKobo: number;
            provider: "paystack" | "simulated";
            transactionReference: string;
        };
        fieldPaths: ("_creationTime" | "userId" | "status" | "reason" | "kind" | "attempts" | "farmId" | "actorId" | "checkoutId" | "disputeId" | "orderId" | "amountKobo" | "provider" | "failureReason" | "transactionReference" | "providerRefundId" | "providerStatus" | "expectedAt" | "sendStartedAt" | "sentAt" | "settledAt" | "farmDebtKobo") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_transactionReference: ["transactionReference", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    ledgerEntries: {
        document: {
            _id: import("convex/values").GenericId<"ledgerEntries">;
            _creationTime: number;
            note?: string | undefined;
            actorId?: import("convex/values").GenericId<"users"> | undefined;
            simulated?: boolean | undefined;
            payoutId?: import("convex/values").GenericId<"payouts"> | undefined;
            refundId?: import("convex/values").GenericId<"refunds"> | undefined;
            status: "failed" | "pending" | "done";
            kind: "payout" | "hold" | "release" | "commission" | "delivery_fee" | "refund" | "farm_share" | "farm_debt" | "debt_recovered" | "transfer_fee";
            farmId: import("convex/values").GenericId<"farms">;
            checkoutId: import("convex/values").GenericId<"checkouts">;
            orderId: import("convex/values").GenericId<"orders">;
            amountKobo: number;
        };
        fieldPaths: ("note" | "_creationTime" | "status" | "kind" | "farmId" | "actorId" | "simulated" | "checkoutId" | "payoutId" | "orderId" | "amountKobo" | "refundId") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_farmId: ["farmId", "_creationTime"];
            by_refundId: ["refundId", "_creationTime"];
            by_payoutId: ["payoutId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    platformSettings: {
        document: {
            _id: import("convex/values").GenericId<"platformSettings">;
            _creationTime: number;
            updatedBy?: import("convex/values").GenericId<"users"> | undefined;
            commissionBps?: number | null | undefined;
            commissionEffectiveAt?: number | undefined;
            farmerResponseHours?: number | undefined;
            unconfirmedAfterHours?: number | undefined;
            pickupHoldDays?: number | undefined;
            disputeReplyHours?: number | undefined;
            disputeDecideHours?: number | undefined;
            key: "platform";
        };
        fieldPaths: ("_creationTime" | "key" | "updatedBy" | "commissionBps" | "commissionEffectiveAt" | "farmerResponseHours" | "unconfirmedAfterHours" | "pickupHoldDays" | "disputeReplyHours" | "disputeDecideHours") | "_id";
        indexes: {
            by_key: ["key", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    savedCards: {
        document: {
            _id: import("convex/values").GenericId<"savedCards">;
            _creationTime: number;
            bank?: string | undefined;
            signature?: string | undefined;
            email: string;
            userId: import("convex/values").GenericId<"users">;
            authorizationCode: string;
            brand: string;
            last4: string;
            expMonth: string;
            expYear: string;
        };
        fieldPaths: ("bank" | "email" | "_creationTime" | "userId" | "authorizationCode" | "brand" | "last4" | "expMonth" | "expYear" | "signature") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_userId_and_signature: ["userId", "signature", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    paymentAttempts: {
        document: {
            _id: import("convex/values").GenericId<"paymentAttempts">;
            _creationTime: number;
            split?: {
                subaccount?: string | undefined;
                heldKobo?: number | undefined;
                commissionKobo: number;
                recoveredKobo: number;
                farmId: import("convex/values").GenericId<"farms">;
                orderId: import("convex/values").GenericId<"orders">;
                shareKobo: number;
            }[] | undefined;
            email?: string | undefined;
            paidAt?: number | undefined;
            method?: "card" | "bank_transfer" | "ussd" | "saved_card" | undefined;
            channel?: string | undefined;
            saveCard?: boolean | undefined;
            savedCardId?: import("convex/values").GenericId<"savedCards"> | undefined;
            accessCode?: string | undefined;
            authorizationUrl?: string | undefined;
            startedAt?: number | undefined;
            paidAmountKobo?: number | undefined;
            cardBrand?: string | undefined;
            cardLast4?: string | undefined;
            failureReason?: string | undefined;
            resolution?: "refund" | "dismiss" | undefined;
            resolvedAt?: number | undefined;
            splitCode?: string | undefined;
            userId: import("convex/values").GenericId<"users">;
            status: "failed" | "abandoned" | "started" | "opened" | "success" | "mismatch";
            reference: string;
            checkoutId: import("convex/values").GenericId<"checkouts">;
            amountKobo: number;
            provider: "paystack" | "simulated";
            currency: string;
        };
        fieldPaths: ("split" | "email" | "_creationTime" | "userId" | "status" | "reference" | "paidAt" | "checkoutId" | "amountKobo" | "provider" | "method" | "channel" | "currency" | "saveCard" | "savedCardId" | "accessCode" | "authorizationUrl" | "startedAt" | "paidAmountKobo" | "cardBrand" | "cardLast4" | "failureReason" | "resolution" | "resolvedAt" | "splitCode") | "_id";
        indexes: {
            by_reference: ["reference", "_creationTime"];
            by_checkoutId: ["checkoutId", "_creationTime"];
            by_status: ["status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    fileClaims: {
        document: {
            _id: import("convex/values").GenericId<"fileClaims">;
            _creationTime: number;
            storageId: import("convex/values").GenericId<"_storage">;
            claimedAt: number;
        };
        fieldPaths: ("_creationTime" | "storageId" | "claimedAt") | "_id";
        indexes: {
            by_storageId: ["storageId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    paymentRateLimits: {
        document: {
            _id: import("convex/values").GenericId<"paymentRateLimits">;
            _creationTime: number;
            key: string;
            count: number;
            windowStart: number;
        };
        fieldPaths: ("_creationTime" | "key" | "count" | "windowStart") | "_id";
        indexes: {
            by_key: ["key", "_creationTime"];
            by_windowStart: ["windowStart", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    unmatchedPaymentEvents: {
        document: {
            _id: import("convex/values").GenericId<"unmatchedPaymentEvents">;
            _creationTime: number;
            status?: string | undefined;
            amountKobo?: number | undefined;
            resolvedAt?: number | undefined;
            payload?: string | undefined;
            resolvedBy?: import("convex/values").GenericId<"users"> | undefined;
            resolveReason?: string | undefined;
            reference: string;
            event: string;
        };
        fieldPaths: ("_creationTime" | "status" | "reference" | "amountKobo" | "resolvedAt" | "event" | "payload" | "resolvedBy" | "resolveReason") | "_id";
        indexes: {
            by_reference: ["reference", "_creationTime"];
            by_resolvedAt: ["resolvedAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    payoutItems: {
        document: {
            _id: import("convex/values").GenericId<"payoutItems">;
            _creationTime: number;
            commissionKobo: number;
            farmId: import("convex/values").GenericId<"farms">;
            itemsTotalKobo: number;
            payoutId: import("convex/values").GenericId<"payouts">;
            orderId: import("convex/values").GenericId<"orders">;
            amountKobo: number;
        };
        fieldPaths: ("_creationTime" | "commissionKobo" | "farmId" | "itemsTotalKobo" | "payoutId" | "orderId" | "amountKobo") | "_id";
        indexes: {
            by_payoutId: ["payoutId", "_creationTime"];
            by_orderId: ["orderId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    payoutRecipients: {
        document: {
            _id: import("convex/values").GenericId<"payoutRecipients">;
            _creationTime: number;
            bankCode: string;
            accountNumber: string;
            farmId: import("convex/values").GenericId<"farms">;
            recipientCode: string;
        };
        fieldPaths: ("_creationTime" | "bankCode" | "accountNumber" | "farmId" | "recipientCode") | "_id";
        indexes: {
            by_farmId: ["farmId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    broadcasts: {
        document: {
            _id: import("convex/values").GenericId<"broadcasts">;
            _creationTime: number;
            sentAt?: number | undefined;
            recipientId?: import("convex/values").GenericId<"users"> | undefined;
            withdrawnAt?: number | undefined;
            status: "cancelled" | "sending" | "sent" | "scheduled" | "withdrawn";
            kind: "update" | "offer";
            title: string;
            side: "farm" | "shop" | "both";
            body: string;
            link: {
                id?: string | undefined;
                to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
            };
            audience: "everyone" | "one";
            sendAt: number;
            createdBy: import("convex/values").GenericId<"users">;
            recipients: number;
        };
        fieldPaths: ("_creationTime" | "status" | "kind" | "title" | "sentAt" | "side" | "body" | "link" | "audience" | "recipientId" | "sendAt" | "withdrawnAt" | "createdBy" | "recipients" | "link.id" | "link.to") | "_id";
        indexes: {
            by_status: ["status", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    notifications: {
        document: {
            _id: import("convex/values").GenericId<"notifications">;
            _creationTime: number;
            orderId?: import("convex/values").GenericId<"orders"> | undefined;
            readAt?: number | undefined;
            smsTo?: string | undefined;
            broadcastId?: import("convex/values").GenericId<"broadcasts"> | undefined;
            userId: import("convex/values").GenericId<"users">;
            kind: string;
            title: string;
            side: "farm" | "staff" | "shop";
            body: string;
            href: string;
        };
        fieldPaths: ("_creationTime" | "userId" | "kind" | "title" | "orderId" | "side" | "body" | "href" | "readAt" | "smsTo" | "broadcastId") | "_id";
        indexes: {
            by_userId_and_side: ["userId", "side", "_creationTime"];
            by_userId_and_side_and_readAt: ["userId", "side", "readAt", "_creationTime"];
            by_broadcastId_and_readAt: ["broadcastId", "readAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    notificationPrefs: {
        document: {
            _id: import("convex/values").GenericId<"notificationPrefs">;
            _creationTime: number;
            channel?: "email" | "push" | "sms" | undefined;
            userId: import("convex/values").GenericId<"users">;
            side: "farm" | "shop";
            alert: string;
            on: boolean;
        };
        fieldPaths: ("_creationTime" | "userId" | "channel" | "side" | "alert" | "on") | "_id";
        indexes: {
            by_userId_and_side: ["userId", "side", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    pushTokens: {
        document: {
            _id: import("convex/values").GenericId<"pushTokens">;
            _creationTime: number;
            sessionId?: import("convex/values").GenericId<"authSessions"> | undefined;
            userId: import("convex/values").GenericId<"users">;
            platform: "ios" | "android";
            token: string;
        };
        fieldPaths: ("_creationTime" | "userId" | "sessionId" | "platform" | "token") | "_id";
        indexes: {
            by_token: ["token", "_creationTime"];
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    smsLog: {
        document: {
            _id: import("convex/values").GenericId<"smsLog">;
            _creationTime: number;
            delivery?: "delivered" | "failed" | "pending" | undefined;
            userId?: import("convex/values").GenericId<"users"> | undefined;
            kind?: "code" | "notification" | "test" | undefined;
            provider?: string | undefined;
            channel?: "sms" | "voice" | undefined;
            notificationId?: import("convex/values").GenericId<"notifications"> | undefined;
            providerReference?: string | undefined;
            error?: string | undefined;
            deliveryStatus?: string | undefined;
            deliveryAt?: number | undefined;
            to: string;
            status: "failed" | "sent" | "recorded";
            body: string;
        };
        fieldPaths: ("delivery" | "to" | "_creationTime" | "userId" | "status" | "kind" | "provider" | "channel" | "body" | "notificationId" | "providerReference" | "error" | "deliveryStatus" | "deliveryAt") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_providerReference: ["providerReference", "_creationTime"];
            by_to: ["to", "_creationTime"];
            by_delivery: ["delivery", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    disputeMessages: {
        document: {
            _id: import("convex/values").GenericId<"disputeMessages">;
            _creationTime: number;
            audience?: "consumer" | "farmer" | undefined;
            authorId?: import("convex/values").GenericId<"users"> | undefined;
            photoIds: import("convex/values").GenericId<"_storage">[];
            disputeId: import("convex/values").GenericId<"disputes">;
            body: string;
            as: "consumer" | "farmer" | "staff";
        };
        fieldPaths: ("_creationTime" | "photoIds" | "disputeId" | "body" | "audience" | "authorId" | "as") | "_id";
        indexes: {
            by_disputeId: ["disputeId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    disputeNotes: {
        document: {
            _id: import("convex/values").GenericId<"disputeNotes">;
            _creationTime: number;
            disputeId: import("convex/values").GenericId<"disputes">;
            body: string;
            authorId: import("convex/values").GenericId<"users">;
        };
        fieldPaths: ("_creationTime" | "disputeId" | "body" | "authorId") | "_id";
        indexes: {
            by_disputeId: ["disputeId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    conversations: {
        document: {
            _id: import("convex/values").GenericId<"conversations">;
            _creationTime: number;
            consumerReadAt?: number | undefined;
            farmerReadAt?: number | undefined;
            lastMessagePreview?: string | undefined;
            nudgedConsumerAt?: number | undefined;
            nudgedFarmerAt?: number | undefined;
            awaitingFarmSince?: number | undefined;
            userId: import("convex/values").GenericId<"users">;
            farmId: import("convex/values").GenericId<"farms">;
            orderId: import("convex/values").GenericId<"orders">;
            lastMessageAt: number;
            consumerUnread: number;
            farmerUnread: number;
        };
        fieldPaths: ("_creationTime" | "userId" | "farmId" | "orderId" | "lastMessageAt" | "consumerReadAt" | "farmerReadAt" | "lastMessagePreview" | "consumerUnread" | "farmerUnread" | "nudgedConsumerAt" | "nudgedFarmerAt" | "awaitingFarmSince") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_userId_and_lastMessageAt: ["userId", "lastMessageAt", "_creationTime"];
            by_farmId_and_lastMessageAt: ["farmId", "lastMessageAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    messages: {
        document: {
            _id: import("convex/values").GenericId<"messages">;
            _creationTime: number;
            senderId?: import("convex/values").GenericId<"users"> | undefined;
            removedAt?: number | undefined;
            photoIds: import("convex/values").GenericId<"_storage">[];
            orderId: import("convex/values").GenericId<"orders">;
            side: "farm" | "staff" | "shop";
            body: string;
            conversationId: import("convex/values").GenericId<"conversations">;
        };
        fieldPaths: ("_creationTime" | "photoIds" | "orderId" | "side" | "body" | "conversationId" | "senderId" | "removedAt") | "_id";
        indexes: {
            by_conversationId: ["conversationId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    messageThrottles: {
        document: {
            _id: import("convex/values").GenericId<"messageThrottles">;
            _creationTime: number;
            userId: import("convex/values").GenericId<"users">;
            count: number;
            windowStart: number;
        };
        fieldPaths: ("_creationTime" | "userId" | "count" | "windowStart") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    notificationThrottles: {
        document: {
            _id: import("convex/values").GenericId<"notificationThrottles">;
            _creationTime: number;
            key: string;
            lastAt: number;
        };
        fieldPaths: ("_creationTime" | "key" | "lastAt") | "_id";
        indexes: {
            by_key: ["key", "_creationTime"];
            by_lastAt: ["lastAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    reviews: {
        document: {
            _id: import("convex/values").GenericId<"reviews">;
            _creationTime: number;
            hidden?: boolean | undefined;
            comment?: string | undefined;
            reviewerName?: string | undefined;
            itemRatings?: {
                rating: number;
                index: number;
            }[] | undefined;
            userId: import("convex/values").GenericId<"users">;
            farmId: import("convex/values").GenericId<"farms">;
            orderId: import("convex/values").GenericId<"orders">;
            rating: number;
            tags: string[];
        };
        fieldPaths: ("_creationTime" | "hidden" | "userId" | "farmId" | "orderId" | "rating" | "tags" | "comment" | "reviewerName" | "itemRatings") | "_id";
        indexes: {
            by_orderId: ["orderId", "_creationTime"];
            by_farmId: ["farmId", "_creationTime"];
            by_farmId_and_rating: ["farmId", "rating", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    contentReports: {
        document: {
            _id: import("convex/values").GenericId<"contentReports">;
            _creationTime: number;
            farmId?: import("convex/values").GenericId<"farms"> | undefined;
            details?: string | undefined;
            orderId?: import("convex/values").GenericId<"orders"> | undefined;
            outcome?: string | undefined;
            messageId?: import("convex/values").GenericId<"messages"> | undefined;
            reviewId?: import("convex/values").GenericId<"reviews"> | undefined;
            reportedUserId?: import("convex/values").GenericId<"users"> | undefined;
            snapshot?: string | undefined;
            handledById?: import("convex/values").GenericId<"users"> | undefined;
            handledAt?: number | undefined;
            status: "open" | "actioned" | "dismissed";
            reason: "other" | "abuse" | "spam" | "scam" | "inappropriate" | "blocked";
            kind: "review" | "message" | "user";
            reporterId: import("convex/values").GenericId<"users">;
            reporterSide: "farm" | "shop";
            targetKey: string;
        };
        fieldPaths: ("_creationTime" | "status" | "reason" | "kind" | "farmId" | "details" | "orderId" | "outcome" | "reporterId" | "reporterSide" | "targetKey" | "messageId" | "reviewId" | "reportedUserId" | "snapshot" | "handledById" | "handledAt") | "_id";
        indexes: {
            by_status: ["status", "_creationTime"];
            by_reporterId_and_targetKey: ["reporterId", "targetKey", "_creationTime"];
            by_targetKey: ["targetKey", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    userBlocks: {
        document: {
            _id: import("convex/values").GenericId<"userBlocks">;
            _creationTime: number;
            blockerId: import("convex/values").GenericId<"users">;
            blockedUserId: import("convex/values").GenericId<"users">;
        };
        fieldPaths: ("_creationTime" | "blockerId" | "blockedUserId") | "_id";
        indexes: {
            by_blockerId_and_blockedUserId: ["blockerId", "blockedUserId", "_creationTime"];
            by_blockerId: ["blockerId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    reviewStats: {
        document: {
            _id: import("convex/values").GenericId<"reviewStats">;
            _creationTime: number;
            farmId: import("convex/values").GenericId<"farms">;
            count: number;
            totalStars: number;
            byStars: number[];
        };
        fieldPaths: ("_creationTime" | "farmId" | "count" | "totalStars" | "byStars") | "_id";
        indexes: {
            by_farmId: ["farmId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    favorites: {
        document: {
            _id: import("convex/values").GenericId<"favorites">;
            _creationTime: number;
            notify?: boolean | undefined;
            notifiedAt?: number | undefined;
            lastSeenAt?: number | undefined;
            listingId: import("convex/values").GenericId<"listings">;
            userId: import("convex/values").GenericId<"users">;
        };
        fieldPaths: ("listingId" | "_creationTime" | "userId" | "notify" | "notifiedAt" | "lastSeenAt") | "_id";
        indexes: {
            by_userId: ["userId", "_creationTime"];
            by_userId_and_listingId: ["userId", "listingId", "_creationTime"];
            by_listingId_and_notify: ["listingId", "notify", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    supportTickets: {
        document: {
            _id: import("convex/values").GenericId<"supportTickets">;
            _creationTime: number;
            number?: string | undefined;
            listingId?: import("convex/values").GenericId<"listings"> | undefined;
            farmId?: import("convex/values").GenericId<"farms"> | undefined;
            orderId?: import("convex/values").GenericId<"orders"> | undefined;
            resolvedAt?: number | undefined;
            assigneeId?: import("convex/values").GenericId<"users"> | undefined;
            staffReadAt?: number | undefined;
            userReadAt?: number | undefined;
            lastFrom?: "staff" | "user" | undefined;
            preview?: string | undefined;
            userId: import("convex/values").GenericId<"users">;
            status: "open" | "resolved";
            side: "farm" | "shop";
            lastMessageAt: number;
        };
        fieldPaths: ("number" | "listingId" | "_creationTime" | "userId" | "status" | "farmId" | "orderId" | "resolvedAt" | "side" | "assigneeId" | "lastMessageAt" | "staffReadAt" | "userReadAt" | "lastFrom" | "preview") | "_id";
        indexes: {
            by_userId_and_side: ["userId", "side", "_creationTime"];
            by_status_and_lastMessageAt: ["status", "lastMessageAt", "_creationTime"];
            by_lastMessageAt: ["lastMessageAt", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    supportMessages: {
        document: {
            _id: import("convex/values").GenericId<"supportMessages">;
            _creationTime: number;
            authorId?: import("convex/values").GenericId<"users"> | undefined;
            from: "staff" | "user";
            photoIds: import("convex/values").GenericId<"_storage">[];
            body: string;
            ticketId: import("convex/values").GenericId<"supportTickets">;
        };
        fieldPaths: ("from" | "_creationTime" | "photoIds" | "body" | "authorId" | "ticketId") | "_id";
        indexes: {
            by_ticketId: ["ticketId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authAccounts: {
        document: {
            _id: import("convex/values").GenericId<"authAccounts">;
            _creationTime: number;
            secret?: string | undefined | undefined;
            emailVerified?: string | undefined | undefined;
            phoneVerified?: string | undefined | undefined;
            userId: import("convex/values").GenericId<"users">;
            provider: string;
            providerAccountId: string;
        };
        fieldPaths: "_id" | ("_creationTime" | "userId" | "provider" | "secret" | "providerAccountId" | "emailVerified" | "phoneVerified");
        indexes: {
            userIdAndProvider: ["userId", "provider", "_creationTime"];
            providerAndAccountId: ["provider", "providerAccountId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authRefreshTokens: {
        document: {
            _id: import("convex/values").GenericId<"authRefreshTokens">;
            _creationTime: number;
            firstUsedTime?: number | undefined | undefined;
            parentRefreshTokenId?: import("convex/values").GenericId<"authRefreshTokens"> | undefined;
            expirationTime: number;
            sessionId: import("convex/values").GenericId<"authSessions">;
        };
        fieldPaths: "_id" | ("_creationTime" | "sessionId" | "expirationTime" | "firstUsedTime" | "parentRefreshTokenId");
        indexes: {
            sessionId: ["sessionId", "_creationTime"];
            sessionIdAndParentRefreshTokenId: ["sessionId", "parentRefreshTokenId", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authVerificationCodes: {
        document: {
            _id: import("convex/values").GenericId<"authVerificationCodes">;
            _creationTime: number;
            emailVerified?: string | undefined | undefined;
            phoneVerified?: string | undefined | undefined;
            verifier?: string | undefined | undefined;
            expirationTime: number;
            provider: string;
            accountId: import("convex/values").GenericId<"authAccounts">;
            code: string;
        };
        fieldPaths: "_id" | ("code" | "_creationTime" | "provider" | "expirationTime" | "emailVerified" | "phoneVerified" | "accountId" | "verifier");
        indexes: {
            accountId: ["accountId", "_creationTime"];
            code: ["code", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authVerifiers: {
        document: {
            _id: import("convex/values").GenericId<"authVerifiers">;
            _creationTime: number;
            sessionId?: import("convex/values").GenericId<"authSessions"> | undefined;
            signature?: string | undefined | undefined;
        };
        fieldPaths: "_id" | ("_creationTime" | "sessionId" | "signature");
        indexes: {
            signature: ["signature", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
    authRateLimits: {
        document: {
            _id: import("convex/values").GenericId<"authRateLimits">;
            _creationTime: number;
            identifier: string;
            lastAttemptTime: number;
            attemptsLeft: number;
        };
        fieldPaths: "_id" | ("_creationTime" | "identifier" | "lastAttemptTime" | "attemptsLeft");
        indexes: {
            identifier: ["identifier", "_creationTime"];
            by_id: ["_id"];
            by_creation_time: ["_creationTime"];
        };
        searchIndexes: {};
        vectorIndexes: {};
    };
}>[];
export declare const STAFF_FLOWS: Set<string>;
export declare function staffAuthorize(params: Params, ctx: Ctx): Promise<Authorized>;
export {};
