export declare const staffRole: import("convex/values").VUnion<"super_admin" | "operations" | "finance" | "support", [import("convex/values").VLiteral<"super_admin", "required">, import("convex/values").VLiteral<"operations", "required">, import("convex/values").VLiteral<"finance", "required">, import("convex/values").VLiteral<"support", "required">], "required", never>;
export declare const openingHours: import("convex/values").VArray<{
    day: number;
    opens: string;
    closes: string;
}[], import("convex/values").VObject<{
    day: number;
    opens: string;
    closes: string;
}, {
    day: import("convex/values").VFloat64<number, "required">;
    opens: import("convex/values").VString<string, "required">;
    closes: import("convex/values").VString<string, "required">;
}, "required", "day" | "opens" | "closes">, "required">;
export declare const farmSize: import("convex/values").VUnion<"under_1" | "1_to_5" | "5_to_20" | "over_20", [import("convex/values").VLiteral<"under_1", "required">, import("convex/values").VLiteral<"1_to_5", "required">, import("convex/values").VLiteral<"5_to_20", "required">, import("convex/values").VLiteral<"over_20", "required">], "required", never>;
export declare const farmType: import("convex/values").VUnion<"crops" | "livestock" | "poultry" | "fish" | "mixed", [import("convex/values").VLiteral<"crops", "required">, import("convex/values").VLiteral<"livestock", "required">, import("convex/values").VLiteral<"poultry", "required">, import("convex/values").VLiteral<"fish", "required">, import("convex/values").VLiteral<"mixed", "required">], "required", never>;
export declare const season: import("convex/values").VUnion<"all_year" | "rainy" | "dry", [import("convex/values").VLiteral<"all_year", "required">, import("convex/values").VLiteral<"rainy", "required">, import("convex/values").VLiteral<"dry", "required">], "required", never>;
export declare const documentKind: import("convex/values").VUnion<"government_id" | "farm_photo" | "proof_of_address" | "association_letter", [import("convex/values").VLiteral<"government_id", "required">, import("convex/values").VLiteral<"farm_photo", "required">, import("convex/values").VLiteral<"proof_of_address", "required">, import("convex/values").VLiteral<"association_letter", "required">], "required", never>;
export declare const applicationStatus: import("convex/values").VUnion<"submitted" | "draft" | "more_info" | "approved" | "rejected", [import("convex/values").VLiteral<"draft", "required">, import("convex/values").VLiteral<"submitted", "required">, import("convex/values").VLiteral<"more_info", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"rejected", "required">], "required", never>;
export declare const applicationSection: import("convex/values").VUnion<"farm" | "produce" | "collection" | "documents" | "payout", [import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"produce", "required">, import("convex/values").VLiteral<"collection", "required">, import("convex/values").VLiteral<"documents", "required">, import("convex/values").VLiteral<"payout", "required">], "required", never>;
export declare const listingStatus: import("convex/values").VUnion<"draft" | "under_review" | "needs_changes" | "live" | "paused", [import("convex/values").VLiteral<"draft", "required">, import("convex/values").VLiteral<"under_review", "required">, import("convex/values").VLiteral<"needs_changes", "required">, import("convex/values").VLiteral<"live", "required">, import("convex/values").VLiteral<"paused", "required">], "required", never>;
export declare const listingUnit: import("convex/values").VObject<{
    unitId: import("convex/values").GenericId<"units">;
    priceKobo: number;
    stock: number;
    minOrder: number;
}, {
    unitId: import("convex/values").VId<import("convex/values").GenericId<"units">, "required">;
    priceKobo: import("convex/values").VFloat64<number, "required">;
    stock: import("convex/values").VFloat64<number, "required">;
    minOrder: import("convex/values").VFloat64<number, "required">;
}, "required", "unitId" | "priceKobo" | "stock" | "minOrder">;
export declare const orderStatus: import("convex/values").VUnion<"awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed", [import("convex/values").VLiteral<"awaiting_verification", "required">, import("convex/values").VLiteral<"awaiting_payment", "required">, import("convex/values").VLiteral<"placed", "required">, import("convex/values").VLiteral<"paid", "required">, import("convex/values").VLiteral<"accepted", "required">, import("convex/values").VLiteral<"preparing", "required">, import("convex/values").VLiteral<"ready_for_rider", "required">, import("convex/values").VLiteral<"out_for_delivery", "required">, import("convex/values").VLiteral<"with_rider", "required">, import("convex/values").VLiteral<"at_pickup_point", "required">, import("convex/values").VLiteral<"ready_for_collection", "required">, import("convex/values").VLiteral<"delivered", "required">, import("convex/values").VLiteral<"collected", "required">, import("convex/values").VLiteral<"completed", "required">, import("convex/values").VLiteral<"declined", "required">, import("convex/values").VLiteral<"expired", "required">, import("convex/values").VLiteral<"cancelled", "required">, import("convex/values").VLiteral<"disputed", "required">], "required", never>;
export declare const escrowState: import("convex/values").VUnion<"none" | "held" | "released" | "refunded" | "split", [import("convex/values").VLiteral<"none", "required">, import("convex/values").VLiteral<"held", "required">, import("convex/values").VLiteral<"released", "required">, import("convex/values").VLiteral<"refunded", "required">, import("convex/values").VLiteral<"split", "required">], "required", never>;
export declare const fulfilment: import("convex/values").VUnion<"delivery" | "pickup", [import("convex/values").VLiteral<"delivery", "required">, import("convex/values").VLiteral<"pickup", "required">], "required", never>;
export declare const deliveryWindow: import("convex/values").VObject<{
    day: string;
    from: string;
    to: string;
}, {
    day: import("convex/values").VString<string, "required">;
    from: import("convex/values").VString<string, "required">;
    to: import("convex/values").VString<string, "required">;
}, "required", "day" | "from" | "to">;
export declare const orderContact: import("convex/values").VObject<{
    email?: string | undefined;
    phone: string;
    name: string;
}, {
    name: import("convex/values").VString<string, "required">;
    phone: import("convex/values").VString<string, "required">;
    email: import("convex/values").VString<string | undefined, "optional">;
}, "required", "phone" | "name" | "email">;
export declare const orderAddress: import("convex/values").VObject<{
    latitude?: number | undefined;
    longitude?: number | undefined;
    note?: string | undefined;
    street: string;
    landmark: string;
    serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
    areaName: string;
    lga: string;
    state: string;
}, {
    street: import("convex/values").VString<string, "required">;
    landmark: import("convex/values").VString<string, "required">;
    serviceAreaId: import("convex/values").VId<import("convex/values").GenericId<"serviceAreas">, "required">;
    areaName: import("convex/values").VString<string, "required">;
    lga: import("convex/values").VString<string, "required">;
    state: import("convex/values").VString<string, "required">;
    latitude: import("convex/values").VFloat64<number | undefined, "optional">;
    longitude: import("convex/values").VFloat64<number | undefined, "optional">;
    note: import("convex/values").VString<string | undefined, "optional">;
}, "required", "street" | "landmark" | "serviceAreaId" | "areaName" | "lga" | "state" | "latitude" | "longitude" | "note">;
export declare const orderItem: import("convex/values").VObject<{
    photoId?: import("convex/values").GenericId<"_storage"> | undefined;
    unitId: import("convex/values").GenericId<"units">;
    priceKobo: number;
    name: string;
    listingId: import("convex/values").GenericId<"listings">;
    unitSingular: string;
    unitPlural: string;
    quantity: number;
}, {
    listingId: import("convex/values").VId<import("convex/values").GenericId<"listings">, "required">;
    unitId: import("convex/values").VId<import("convex/values").GenericId<"units">, "required">;
    name: import("convex/values").VString<string, "required">;
    unitSingular: import("convex/values").VString<string, "required">;
    unitPlural: import("convex/values").VString<string, "required">;
    priceKobo: import("convex/values").VFloat64<number, "required">;
    quantity: import("convex/values").VFloat64<number, "required">;
    photoId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
}, "required", "unitId" | "priceKobo" | "name" | "listingId" | "unitSingular" | "unitPlural" | "quantity" | "photoId">;
export declare const actorKind: import("convex/values").VUnion<"consumer" | "guest" | "farmer" | "staff" | "system", [import("convex/values").VLiteral<"consumer", "required">, import("convex/values").VLiteral<"guest", "required">, import("convex/values").VLiteral<"farmer", "required">, import("convex/values").VLiteral<"staff", "required">, import("convex/values").VLiteral<"system", "required">], "required", never>;
export declare const notificationSide: import("convex/values").VUnion<"farm" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">], "required", never>;
export declare const broadcastLink: import("convex/values").VObject<{
    id?: string | undefined;
    to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
}, {
    to: import("convex/values").VUnion<"farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings", [import("convex/values").VLiteral<"message", "required">, import("convex/values").VLiteral<"home", "required">, import("convex/values").VLiteral<"orders", "required">, import("convex/values").VLiteral<"product", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"category", "required">, import("convex/values").VLiteral<"dashboard", "required">, import("convex/values").VLiteral<"listings", "required">, import("convex/values").VLiteral<"sales", "required">, import("convex/values").VLiteral<"earnings", "required">], "required", never>;
    id: import("convex/values").VString<string | undefined, "optional">;
}, "required", "id" | "to">;
export declare const storedNotificationSide: import("convex/values").VUnion<"farm" | "staff" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"staff", "required">], "required", never>;
export declare const categorySubtype: import("convex/values").VObject<{
    name: string;
    slug: string;
}, {
    slug: import("convex/values").VString<string, "required">;
    name: import("convex/values").VString<string, "required">;
}, "required", "name" | "slug">;
export declare const paymentMethod: import("convex/values").VUnion<"card" | "bank_transfer" | "ussd" | "saved_card", [import("convex/values").VLiteral<"card", "required">, import("convex/values").VLiteral<"bank_transfer", "required">, import("convex/values").VLiteral<"ussd", "required">, import("convex/values").VLiteral<"saved_card", "required">], "required", never>;
export declare const refundStatus: import("convex/values").VUnion<"queued" | "sending" | "processing" | "processed" | "failed", [import("convex/values").VLiteral<"queued", "required">, import("convex/values").VLiteral<"sending", "required">, import("convex/values").VLiteral<"processing", "required">, import("convex/values").VLiteral<"processed", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
export declare const riderIdType: import("convex/values").VUnion<"nin" | "drivers_licence" | "voters_card" | "passport", [import("convex/values").VLiteral<"nin", "required">, import("convex/values").VLiteral<"drivers_licence", "required">, import("convex/values").VLiteral<"voters_card", "required">, import("convex/values").VLiteral<"passport", "required">], "required", never>;
export declare const riderVehicle: import("convex/values").VUnion<"motorbike" | "tricycle" | "car" | "van" | "bicycle", [import("convex/values").VLiteral<"motorbike", "required">, import("convex/values").VLiteral<"tricycle", "required">, import("convex/values").VLiteral<"car", "required">, import("convex/values").VLiteral<"van", "required">, import("convex/values").VLiteral<"bicycle", "required">], "required", never>;
export declare const payoutStatus: import("convex/values").VUnion<"failed" | "pending" | "sent", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"sent", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
export declare const disputeStatus: import("convex/values").VUnion<"open" | "farmer_responded" | "resolved", [import("convex/values").VLiteral<"open", "required">, import("convex/values").VLiteral<"farmer_responded", "required">, import("convex/values").VLiteral<"resolved", "required">], "required", never>;
export declare const disputeReason: import("convex/values").VUnion<"missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other", [import("convex/values").VLiteral<"missing", "required">, import("convex/values").VLiteral<"damaged", "required">, import("convex/values").VLiteral<"wrong_item", "required">, import("convex/values").VLiteral<"not_received", "required">, import("convex/values").VLiteral<"short", "required">, import("convex/values").VLiteral<"other", "required">], "required", never>;
export declare const disputeStance: import("convex/values").VUnion<"agrees" | "disagrees" | "partly", [import("convex/values").VLiteral<"agrees", "required">, import("convex/values").VLiteral<"disagrees", "required">, import("convex/values").VLiteral<"partly", "required">], "required", never>;
declare const _default: import("convex/server").SchemaDefinition<{
    users: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        name: import("convex/values").VString<string | undefined, "optional">;
        image: import("convex/values").VString<string | undefined, "optional">;
        email: import("convex/values").VString<string | undefined, "optional">;
        emailVerificationTime: import("convex/values").VFloat64<number | undefined, "optional">;
        phone: import("convex/values").VString<string | undefined, "optional">;
        phoneVerificationTime: import("convex/values").VFloat64<number | undefined, "optional">;
        pinFailures: import("convex/values").VFloat64<number | undefined, "optional">;
        pinLockedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        isAnonymous: import("convex/values").VBoolean<boolean | undefined, "optional">;
        contactVerifiedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        staffRole: import("convex/values").VUnion<"super_admin" | "operations" | "finance" | "support" | undefined, [import("convex/values").VLiteral<"super_admin", "required">, import("convex/values").VLiteral<"operations", "required">, import("convex/values").VLiteral<"finance", "required">, import("convex/values").VLiteral<"support", "required">], "optional", never>;
        blockedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        blockReason: import("convex/values").VString<string | undefined, "optional">;
        guestClaimToken: import("convex/values").VString<string | undefined, "optional">;
        guestClaimExpiresAt: import("convex/values").VFloat64<number | undefined, "optional">;
        guestLinkToken: import("convex/values").VString<string | undefined, "optional">;
        guestLinkExpiresAt: import("convex/values").VFloat64<number | undefined, "optional">;
        photoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
    }, "required", "phone" | "name" | "email" | "image" | "emailVerificationTime" | "phoneVerificationTime" | "pinFailures" | "pinLockedAt" | "isAnonymous" | "contactVerifiedAt" | "staffRole" | "blockedAt" | "blockReason" | "guestClaimToken" | "guestClaimExpiresAt" | "guestLinkToken" | "guestLinkExpiresAt" | "photoStorageId">, {
        email: ["email", "_creationTime"];
        phone: ["phone", "_creationTime"];
        by_staffRole: ["staffRole", "_creationTime"];
        by_guestClaimToken: ["guestClaimToken", "_creationTime"];
        by_guestLinkToken: ["guestLinkToken", "_creationTime"];
    }, {
        search_name: {
            searchField: "name";
            filterFields: never;
        };
    }, {}>;
    categories: import("convex/server").TableDefinition<import("convex/values").VObject<{
        subtypes?: {
            name: string;
            slug: string;
        }[] | undefined;
        name: string;
        slug: string;
        illustration: string;
        sortOrder: number;
        hidden: boolean;
    }, {
        slug: import("convex/values").VString<string, "required">;
        name: import("convex/values").VString<string, "required">;
        illustration: import("convex/values").VString<string, "required">;
        sortOrder: import("convex/values").VFloat64<number, "required">;
        hidden: import("convex/values").VBoolean<boolean, "required">;
        subtypes: import("convex/values").VArray<{
            name: string;
            slug: string;
        }[] | undefined, import("convex/values").VObject<{
            name: string;
            slug: string;
        }, {
            slug: import("convex/values").VString<string, "required">;
            name: import("convex/values").VString<string, "required">;
        }, "required", "name" | "slug">, "optional">;
    }, "required", "name" | "slug" | "illustration" | "sortOrder" | "hidden" | "subtypes">, {
        by_slug: ["slug", "_creationTime"];
        by_hidden_and_sortOrder: ["hidden", "sortOrder", "_creationTime"];
    }, {}, {}>;
    units: import("convex/server").TableDefinition<import("convex/values").VObject<{
        slug: string;
        sortOrder: number;
        singular: string;
        plural: string;
        retired: boolean;
    }, {
        slug: import("convex/values").VString<string, "required">;
        singular: import("convex/values").VString<string, "required">;
        plural: import("convex/values").VString<string, "required">;
        sortOrder: import("convex/values").VFloat64<number, "required">;
        retired: import("convex/values").VBoolean<boolean, "required">;
    }, "required", "slug" | "sortOrder" | "singular" | "plural" | "retired">, {
        by_slug: ["slug", "_creationTime"];
        by_retired_and_sortOrder: ["retired", "sortOrder", "_creationTime"];
    }, {}, {}>;
    serviceAreas: import("convex/server").TableDefinition<import("convex/values").VObject<{
        latitude?: number | undefined;
        longitude?: number | undefined;
        deliveryFeeKobo?: number | undefined;
        radiusKm?: number | undefined;
        name: string;
        lga: string;
        state: string;
        sortOrder: number;
        active: boolean;
    }, {
        state: import("convex/values").VString<string, "required">;
        name: import("convex/values").VString<string, "required">;
        lga: import("convex/values").VString<string, "required">;
        deliveryFeeKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        active: import("convex/values").VBoolean<boolean, "required">;
        sortOrder: import("convex/values").VFloat64<number, "required">;
        latitude: import("convex/values").VFloat64<number | undefined, "optional">;
        longitude: import("convex/values").VFloat64<number | undefined, "optional">;
        radiusKm: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "name" | "lga" | "state" | "latitude" | "longitude" | "sortOrder" | "deliveryFeeKobo" | "active" | "radiusKm">, {
        by_state_and_name: ["state", "name", "_creationTime"];
        by_active_and_state_and_sortOrder: ["active", "state", "sortOrder", "_creationTime"];
    }, {}, {}>;
    pickupPoints: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        name: import("convex/values").VString<string, "required">;
        address: import("convex/values").VString<string, "required">;
        state: import("convex/values").VString<string, "required">;
        lga: import("convex/values").VString<string, "required">;
        latitude: import("convex/values").VFloat64<number, "required">;
        longitude: import("convex/values").VFloat64<number, "required">;
        hours: import("convex/values").VArray<{
            day: number;
            opens: string;
            closes: string;
        }[], import("convex/values").VObject<{
            day: number;
            opens: string;
            closes: string;
        }, {
            day: import("convex/values").VFloat64<number, "required">;
            opens: import("convex/values").VString<string, "required">;
            closes: import("convex/values").VString<string, "required">;
        }, "required", "day" | "opens" | "closes">, "required">;
        phone: import("convex/values").VString<string, "required">;
        collectWithinDays: import("convex/values").VFloat64<number, "required">;
        photoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        active: import("convex/values").VBoolean<boolean, "required">;
    }, "required", "phone" | "name" | "lga" | "state" | "latitude" | "longitude" | "photoStorageId" | "active" | "hours" | "address" | "collectWithinDays">, {
        by_name: ["name", "_creationTime"];
        by_active_and_state: ["active", "state", "_creationTime"];
    }, {}, {}>;
    addresses: import("convex/server").TableDefinition<import("convex/values").VObject<{
        latitude?: number | undefined;
        longitude?: number | undefined;
        directions?: string | undefined;
        street: string;
        landmark: string;
        serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
        userId: import("convex/values").GenericId<"users">;
        label: "home" | "other" | "work";
        isDefault: boolean;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        label: import("convex/values").VUnion<"home" | "other" | "work", [import("convex/values").VLiteral<"home", "required">, import("convex/values").VLiteral<"work", "required">, import("convex/values").VLiteral<"other", "required">], "required", never>;
        street: import("convex/values").VString<string, "required">;
        landmark: import("convex/values").VString<string, "required">;
        serviceAreaId: import("convex/values").VId<import("convex/values").GenericId<"serviceAreas">, "required">;
        latitude: import("convex/values").VFloat64<number | undefined, "optional">;
        longitude: import("convex/values").VFloat64<number | undefined, "optional">;
        isDefault: import("convex/values").VBoolean<boolean, "required">;
        directions: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "street" | "landmark" | "serviceAreaId" | "latitude" | "longitude" | "userId" | "label" | "isDefault" | "directions">, {
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    appConfig: import("convex/server").TableDefinition<import("convex/values").VObject<{
        androidStoreUrl?: string | undefined;
        iosStoreUrl?: string | undefined;
        maintenanceMessage?: string | undefined;
        maintenanceUntil?: number | undefined;
        key: "app";
        minAppVersion: string;
        latestAppVersion: string;
        maintenanceActive: boolean;
    }, {
        key: import("convex/values").VLiteral<"app", "required">;
        minAppVersion: import("convex/values").VString<string, "required">;
        latestAppVersion: import("convex/values").VString<string, "required">;
        androidStoreUrl: import("convex/values").VString<string | undefined, "optional">;
        iosStoreUrl: import("convex/values").VString<string | undefined, "optional">;
        maintenanceActive: import("convex/values").VBoolean<boolean, "required">;
        maintenanceMessage: import("convex/values").VString<string | undefined, "optional">;
        maintenanceUntil: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "key" | "minAppVersion" | "latestAppVersion" | "androidStoreUrl" | "iosStoreUrl" | "maintenanceActive" | "maintenanceMessage" | "maintenanceUntil">, {
        by_key: ["key", "_creationTime"];
    }, {}, {}>;
    areaRequests: import("convex/server").TableDefinition<import("convex/values").VObject<{
        phone?: string | undefined;
        email?: string | undefined;
        state?: string | undefined;
        latitude?: number | undefined;
        longitude?: number | undefined;
        userId?: import("convex/values").GenericId<"users"> | undefined;
        place: string;
    }, {
        place: import("convex/values").VString<string, "required">;
        state: import("convex/values").VString<string | undefined, "optional">;
        email: import("convex/values").VString<string | undefined, "optional">;
        phone: import("convex/values").VString<string | undefined, "optional">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        latitude: import("convex/values").VFloat64<number | undefined, "optional">;
        longitude: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "phone" | "email" | "state" | "latitude" | "longitude" | "userId" | "place">, {
        by_email: ["email", "_creationTime"];
        by_phone: ["phone", "_creationTime"];
    }, {}, {}>;
    accountDeletions: import("convex/server").TableDefinition<import("convex/values").VObject<{
        completedAt?: number | undefined;
        reason?: string | undefined;
        userId: string;
        status: "completed" | "waiting_for_orders";
    }, {
        userId: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"completed" | "waiting_for_orders", [import("convex/values").VLiteral<"completed", "required">, import("convex/values").VLiteral<"waiting_for_orders", "required">], "required", never>;
        completedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        reason: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "userId" | "status" | "completedAt" | "reason">, {
        by_status: ["status", "_creationTime"];
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    counters: import("convex/server").TableDefinition<import("convex/values").VObject<{
        name: string;
        value: number;
    }, {
        name: import("convex/values").VString<string, "required">;
        value: import("convex/values").VFloat64<number, "required">;
    }, "required", "name" | "value">, {
        by_name: ["name", "_creationTime"];
    }, {}, {}>;
    farmerApplications: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        status: import("convex/values").VUnion<"submitted" | "draft" | "more_info" | "approved" | "rejected", [import("convex/values").VLiteral<"draft", "required">, import("convex/values").VLiteral<"submitted", "required">, import("convex/values").VLiteral<"more_info", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"rejected", "required">], "required", never>;
        reference: import("convex/values").VString<string | undefined, "optional">;
        fullName: import("convex/values").VString<string | undefined, "optional">;
        photoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        nin: import("convex/values").VString<string | undefined, "optional">;
        farmName: import("convex/values").VString<string | undefined, "optional">;
        phone: import("convex/values").VString<string | undefined, "optional">;
        state: import("convex/values").VString<string | undefined, "optional">;
        lga: import("convex/values").VString<string | undefined, "optional">;
        address: import("convex/values").VString<string | undefined, "optional">;
        latitude: import("convex/values").VFloat64<number | undefined, "optional">;
        longitude: import("convex/values").VFloat64<number | undefined, "optional">;
        farmSize: import("convex/values").VUnion<"under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined, [import("convex/values").VLiteral<"under_1", "required">, import("convex/values").VLiteral<"1_to_5", "required">, import("convex/values").VLiteral<"5_to_20", "required">, import("convex/values").VLiteral<"over_20", "required">], "optional", never>;
        farmType: import("convex/values").VUnion<"crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined, [import("convex/values").VLiteral<"crops", "required">, import("convex/values").VLiteral<"livestock", "required">, import("convex/values").VLiteral<"poultry", "required">, import("convex/values").VLiteral<"fish", "required">, import("convex/values").VLiteral<"mixed", "required">], "optional", never>;
        categoryIds: import("convex/values").VArray<import("convex/values").GenericId<"categories">[], import("convex/values").VId<import("convex/values").GenericId<"categories">, "required">, "required">;
        mainCrops: import("convex/values").VString<string | undefined, "optional">;
        typicalVolume: import("convex/values").VString<string | undefined, "optional">;
        seasons: import("convex/values").VArray<("all_year" | "rainy" | "dry")[], import("convex/values").VUnion<"all_year" | "rainy" | "dry", [import("convex/values").VLiteral<"all_year", "required">, import("convex/values").VLiteral<"rainy", "required">, import("convex/values").VLiteral<"dry", "required">], "required", never>, "required">;
        collectionAddress: import("convex/values").VString<string | undefined, "optional">;
        collectionHours: import("convex/values").VArray<{
            day: number;
            opens: string;
            closes: string;
        }[], import("convex/values").VObject<{
            day: number;
            opens: string;
            closes: string;
        }, {
            day: import("convex/values").VFloat64<number, "required">;
            opens: import("convex/values").VString<string, "required">;
            closes: import("convex/values").VString<string, "required">;
        }, "required", "day" | "opens" | "closes">, "required">;
        leadTimeHours: import("convex/values").VFloat64<number | undefined, "optional">;
        bankCode: import("convex/values").VString<string | undefined, "optional">;
        bankName: import("convex/values").VString<string | undefined, "optional">;
        accountNumber: import("convex/values").VString<string | undefined, "optional">;
        accountName: import("convex/values").VString<string | undefined, "optional">;
        termsAcceptedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        submittedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        decidedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        moreInfo: import("convex/values").VObject<{
            note: string;
            sections: ("farm" | "produce" | "collection" | "documents" | "payout")[];
        } | undefined, {
            note: import("convex/values").VString<string, "required">;
            sections: import("convex/values").VArray<("farm" | "produce" | "collection" | "documents" | "payout")[], import("convex/values").VUnion<"farm" | "produce" | "collection" | "documents" | "payout", [import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"produce", "required">, import("convex/values").VLiteral<"collection", "required">, import("convex/values").VLiteral<"documents", "required">, import("convex/values").VLiteral<"payout", "required">], "required", never>, "required">;
        }, "optional", "note" | "sections">;
        rejection: import("convex/values").VObject<{
            note: string;
            reason: string;
            reapplyAfter: number;
        } | undefined, {
            reason: import("convex/values").VString<string, "required">;
            note: import("convex/values").VString<string, "required">;
            reapplyAfter: import("convex/values").VFloat64<number, "required">;
        }, "optional", "note" | "reason" | "reapplyAfter">;
    }, "required", "phone" | "lga" | "state" | "latitude" | "longitude" | "nin" | "photoStorageId" | "address" | "userId" | "status" | "collectionHours" | "reference" | "fullName" | "farmName" | "farmSize" | "farmType" | "categoryIds" | "mainCrops" | "typicalVolume" | "seasons" | "collectionAddress" | "leadTimeHours" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "termsAcceptedAt" | "submittedAt" | "decidedAt" | "moreInfo" | "rejection" | "moreInfo.note" | "moreInfo.sections" | "rejection.note" | "rejection.reason" | "rejection.reapplyAfter">, {
        by_userId: ["userId", "_creationTime"];
        by_status_and_submittedAt: ["status", "submittedAt", "_creationTime"];
    }, {}, {}>;
    farmerDocuments: import("convex/server").TableDefinition<import("convex/values").VObject<{
        note?: string | undefined;
        userId: import("convex/values").GenericId<"users">;
        status: "approved" | "rejected" | "expired" | "pending";
        applicationId: import("convex/values").GenericId<"farmerApplications">;
        storageId: import("convex/values").GenericId<"_storage">;
        kind: "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        applicationId: import("convex/values").VId<import("convex/values").GenericId<"farmerApplications">, "required">;
        kind: import("convex/values").VUnion<"government_id" | "farm_photo" | "proof_of_address" | "association_letter", [import("convex/values").VLiteral<"government_id", "required">, import("convex/values").VLiteral<"farm_photo", "required">, import("convex/values").VLiteral<"proof_of_address", "required">, import("convex/values").VLiteral<"association_letter", "required">], "required", never>;
        storageId: import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">;
        status: import("convex/values").VUnion<"approved" | "rejected" | "expired" | "pending", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"rejected", "required">, import("convex/values").VLiteral<"expired", "required">], "required", never>;
        note: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "note" | "userId" | "status" | "applicationId" | "storageId" | "kind">, {
        by_applicationId: ["applicationId", "_creationTime"];
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    phoneCodes: import("convex/server").TableDefinition<import("convex/values").VObject<{
        phone: string;
        codeHash: string;
        expiresAt: number;
        attempts: number;
    }, {
        phone: import("convex/values").VString<string, "required">;
        codeHash: import("convex/values").VString<string, "required">;
        expiresAt: import("convex/values").VFloat64<number, "required">;
        attempts: import("convex/values").VFloat64<number, "required">;
    }, "required", "phone" | "codeHash" | "expiresAt" | "attempts">, {
        by_phone: ["phone", "_creationTime"];
    }, {}, {}>;
    farms: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        applicationId: import("convex/values").VId<import("convex/values").GenericId<"farmerApplications">, "required">;
        name: import("convex/values").VString<string, "required">;
        phone: import("convex/values").VString<string, "required">;
        description: import("convex/values").VString<string | undefined, "optional">;
        photoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        state: import("convex/values").VString<string, "required">;
        lga: import("convex/values").VString<string, "required">;
        address: import("convex/values").VString<string, "required">;
        latitude: import("convex/values").VFloat64<number | undefined, "optional">;
        longitude: import("convex/values").VFloat64<number | undefined, "optional">;
        farmSize: import("convex/values").VUnion<"under_1" | "1_to_5" | "5_to_20" | "over_20" | undefined, [import("convex/values").VLiteral<"under_1", "required">, import("convex/values").VLiteral<"1_to_5", "required">, import("convex/values").VLiteral<"5_to_20", "required">, import("convex/values").VLiteral<"over_20", "required">], "optional", never>;
        farmType: import("convex/values").VUnion<"crops" | "livestock" | "poultry" | "fish" | "mixed" | undefined, [import("convex/values").VLiteral<"crops", "required">, import("convex/values").VLiteral<"livestock", "required">, import("convex/values").VLiteral<"poultry", "required">, import("convex/values").VLiteral<"fish", "required">, import("convex/values").VLiteral<"mixed", "required">], "optional", never>;
        categoryIds: import("convex/values").VArray<import("convex/values").GenericId<"categories">[], import("convex/values").VId<import("convex/values").GenericId<"categories">, "required">, "required">;
        collectionAddress: import("convex/values").VString<string, "required">;
        collectionHours: import("convex/values").VArray<{
            day: number;
            opens: string;
            closes: string;
        }[], import("convex/values").VObject<{
            day: number;
            opens: string;
            closes: string;
        }, {
            day: import("convex/values").VFloat64<number, "required">;
            opens: import("convex/values").VString<string, "required">;
            closes: import("convex/values").VString<string, "required">;
        }, "required", "day" | "opens" | "closes">, "required">;
        leadTimeHours: import("convex/values").VFloat64<number, "required">;
        openDays: import("convex/values").VArray<number[], import("convex/values").VFloat64<number, "required">, "required">;
        holidayMode: import("convex/values").VBoolean<boolean, "required">;
        bankCode: import("convex/values").VString<string, "required">;
        bankName: import("convex/values").VString<string, "required">;
        accountNumber: import("convex/values").VString<string, "required">;
        accountName: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"active" | "suspended", [import("convex/values").VLiteral<"active", "required">, import("convex/values").VLiteral<"suspended", "required">], "required", never>;
        suspendedReason: import("convex/values").VString<string | undefined, "optional">;
        closedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        trusted: import("convex/values").VBoolean<boolean, "required">;
        paystackSubaccountCode: import("convex/values").VString<string | undefined, "optional">;
        subaccountSyncedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        subaccountError: import("convex/values").VString<string | undefined, "optional">;
        owedKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        ledgerTotals: import("convex/values").VObject<{
            lastPaidKobo?: number | undefined;
            lastPaidAt?: number | undefined;
            earnedKobo: number;
            commissionKobo: number;
            recoveredKobo: number;
            paidOrders: number;
            complete: boolean;
        } | undefined, {
            earnedKobo: import("convex/values").VFloat64<number, "required">;
            commissionKobo: import("convex/values").VFloat64<number, "required">;
            recoveredKobo: import("convex/values").VFloat64<number, "required">;
            paidOrders: import("convex/values").VFloat64<number, "required">;
            lastPaidKobo: import("convex/values").VFloat64<number | undefined, "optional">;
            lastPaidAt: import("convex/values").VFloat64<number | undefined, "optional">;
            complete: import("convex/values").VBoolean<boolean, "required">;
        }, "optional", "earnedKobo" | "commissionKobo" | "recoveredKobo" | "paidOrders" | "lastPaidKobo" | "lastPaidAt" | "complete">;
        profileConfirmedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        collectionConfirmedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "phone" | "name" | "lga" | "state" | "latitude" | "longitude" | "photoStorageId" | "address" | "userId" | "status" | "collectionHours" | "farmSize" | "farmType" | "categoryIds" | "collectionAddress" | "leadTimeHours" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "applicationId" | "description" | "openDays" | "holidayMode" | "suspendedReason" | "closedAt" | "trusted" | "paystackSubaccountCode" | "subaccountSyncedAt" | "subaccountError" | "owedKobo" | "ledgerTotals" | "profileConfirmedAt" | "collectionConfirmedAt" | "ledgerTotals.earnedKobo" | "ledgerTotals.commissionKobo" | "ledgerTotals.recoveredKobo" | "ledgerTotals.paidOrders" | "ledgerTotals.lastPaidKobo" | "ledgerTotals.lastPaidAt" | "ledgerTotals.complete">, {
        by_userId: ["userId", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {
        search_name: {
            searchField: "name";
            filterFields: "status";
        };
    }, {}>;
    listings: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        status: import("convex/values").VUnion<"draft" | "under_review" | "needs_changes" | "live" | "paused", [import("convex/values").VLiteral<"draft", "required">, import("convex/values").VLiteral<"under_review", "required">, import("convex/values").VLiteral<"needs_changes", "required">, import("convex/values").VLiteral<"live", "required">, import("convex/values").VLiteral<"paused", "required">], "required", never>;
        name: import("convex/values").VString<string, "required">;
        categoryId: import("convex/values").VId<import("convex/values").GenericId<"categories"> | undefined, "optional">;
        subtype: import("convex/values").VString<string | undefined, "optional">;
        description: import("convex/values").VString<string | undefined, "optional">;
        harvestedOn: import("convex/values").VString<string | undefined, "optional">;
        photoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[], import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "required">;
        units: import("convex/values").VArray<{
            unitId: import("convex/values").GenericId<"units">;
            priceKobo: number;
            stock: number;
            minOrder: number;
        }[], import("convex/values").VObject<{
            unitId: import("convex/values").GenericId<"units">;
            priceKobo: number;
            stock: number;
            minOrder: number;
        }, {
            unitId: import("convex/values").VId<import("convex/values").GenericId<"units">, "required">;
            priceKobo: import("convex/values").VFloat64<number, "required">;
            stock: import("convex/values").VFloat64<number, "required">;
            minOrder: import("convex/values").VFloat64<number, "required">;
        }, "required", "unitId" | "priceKobo" | "stock" | "minOrder">, "required">;
        delivery: import("convex/values").VBoolean<boolean, "required">;
        pickup: import("convex/values").VBoolean<boolean, "required">;
        reviewNote: import("convex/values").VString<string | undefined, "optional">;
        submittedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        liveAt: import("convex/values").VFloat64<number | undefined, "optional">;
        deletedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        soldOutAt: import("convex/values").VFloat64<number | undefined, "optional">;
        restockedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "units" | "delivery" | "pickup" | "name" | "status" | "submittedAt" | "description" | "farmId" | "categoryId" | "subtype" | "harvestedOn" | "photoIds" | "reviewNote" | "liveAt" | "deletedAt" | "soldOutAt" | "restockedAt">, {
        by_farmId_and_status: ["farmId", "status", "_creationTime"];
        by_status_and_submittedAt: ["status", "submittedAt", "_creationTime"];
        by_status_and_harvestedOn: ["status", "harvestedOn", "_creationTime"];
        by_categoryId_and_status: ["categoryId", "status", "_creationTime"];
        by_categoryId_and_status_and_subtype: ["categoryId", "status", "subtype", "_creationTime"];
    }, {
        search_name: {
            searchField: "name";
            filterFields: "status" | "categoryId";
        };
    }, {}>;
    listingCounts: import("convex/server").TableDefinition<import("convex/values").VObject<{
        key: string;
        scope: "farm" | "category" | "subtype";
        count: number;
    }, {
        scope: import("convex/values").VUnion<"farm" | "category" | "subtype", [import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"category", "required">, import("convex/values").VLiteral<"subtype", "required">], "required", never>;
        key: import("convex/values").VString<string, "required">;
        count: import("convex/values").VFloat64<number, "required">;
    }, "required", "key" | "scope" | "count">, {
        by_scope_and_key: ["scope", "key", "_creationTime"];
    }, {}, {}>;
    farmStats: import("convex/server").TableDefinition<import("convex/values").VObject<{
        replyMinutes?: number[] | undefined;
        farmId: import("convex/values").GenericId<"farms">;
        responseHours: number[];
    }, {
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        responseHours: import("convex/values").VArray<number[], import("convex/values").VFloat64<number, "required">, "required">;
        replyMinutes: import("convex/values").VArray<number[] | undefined, import("convex/values").VFloat64<number, "required">, "optional">;
    }, "required", "farmId" | "responseHours" | "replyMinutes">, {
        by_farmId: ["farmId", "_creationTime"];
    }, {}, {}>;
    homeBanners: import("convex/server").TableDefinition<import("convex/values").VObject<{
        listingId: import("convex/values").GenericId<"listings">;
        sortOrder: number;
        active: boolean;
        tag: string;
        title: string;
        buttonLabel: string;
    }, {
        tag: import("convex/values").VString<string, "required">;
        title: import("convex/values").VString<string, "required">;
        buttonLabel: import("convex/values").VString<string, "required">;
        listingId: import("convex/values").VId<import("convex/values").GenericId<"listings">, "required">;
        active: import("convex/values").VBoolean<boolean, "required">;
        sortOrder: import("convex/values").VFloat64<number, "required">;
    }, "required", "listingId" | "sortOrder" | "active" | "tag" | "title" | "buttonLabel">, {
        by_active_and_sortOrder: ["active", "sortOrder", "_creationTime"];
    }, {}, {}>;
    sitePhotos: import("convex/server").TableDefinition<import("convex/values").VObject<{
        focusX?: number | undefined;
        focusY?: number | undefined;
        storageId: import("convex/values").GenericId<"_storage">;
        slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
        focus: "left" | "center" | "right";
        updatedAt: number;
        updatedBy: import("convex/values").GenericId<"users">;
    }, {
        slot: import("convex/values").VUnion<"signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted", [import("convex/values").VLiteral<"signin", "required">, import("convex/values").VLiteral<"signup", "required">, import("convex/values").VLiteral<"farmer_intro", "required">, import("convex/values").VLiteral<"farmer_phone", "required">, import("convex/values").VLiteral<"farmer_code", "required">, import("convex/values").VLiteral<"farmer_pin", "required">, import("convex/values").VLiteral<"farmer_login", "required">, import("convex/values").VLiteral<"farmer_profile", "required">, import("convex/values").VLiteral<"farmer_bank", "required">, import("convex/values").VLiteral<"farmer_review", "required">, import("convex/values").VLiteral<"farmer_submitted", "required">], "required", never>;
        storageId: import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">;
        /** Which side stays in view when the photo is cropped to fit the panel */
        focus: import("convex/values").VUnion<"left" | "center" | "right", [import("convex/values").VLiteral<"left", "required">, import("convex/values").VLiteral<"center", "required">, import("convex/values").VLiteral<"right", "required">], "required", never>;
        /**
         * The exact point to keep in view, in % of the photo (0 = left/top,
         * 100 = right/bottom), set by dragging the photo in the Admin Portal.
         * Older rows don't have it: they use `focus` (and the middle, top to bottom).
         */
        focusX: import("convex/values").VFloat64<number | undefined, "optional">;
        focusY: import("convex/values").VFloat64<number | undefined, "optional">;
        updatedAt: import("convex/values").VFloat64<number, "required">;
        updatedBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
    }, "required", "storageId" | "slot" | "focus" | "focusX" | "focusY" | "updatedAt" | "updatedBy">, {
        by_slot: ["slot", "_creationTime"];
    }, {}, {}>;
    listingEvents: import("convex/server").TableDefinition<import("convex/values").VObject<{
        details?: string | undefined;
        listingId: import("convex/values").GenericId<"listings">;
        kind: string;
        actorId: import("convex/values").GenericId<"users">;
    }, {
        listingId: import("convex/values").VId<import("convex/values").GenericId<"listings">, "required">;
        actorId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        kind: import("convex/values").VString<string, "required">;
        details: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "listingId" | "kind" | "actorId" | "details">, {
        by_listingId: ["listingId", "_creationTime"];
    }, {}, {}>;
    auditLog: import("convex/server").TableDefinition<import("convex/values").VObject<{
        details?: string | undefined;
        reason: string;
        actorId: import("convex/values").GenericId<"users">;
        action: string;
        targetTable: string;
        targetId: string;
    }, {
        actorId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        action: import("convex/values").VString<string, "required">;
        targetTable: import("convex/values").VString<string, "required">;
        targetId: import("convex/values").VString<string, "required">;
        reason: import("convex/values").VString<string, "required">;
        details: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "reason" | "actorId" | "details" | "action" | "targetTable" | "targetId">, {
        by_actorId: ["actorId", "_creationTime"];
        by_targetTable_and_targetId: ["targetTable", "targetId", "_creationTime"];
    }, {}, {}>;
    staffRoles: import("convex/server").TableDefinition<import("convex/values").VObject<{
        name: string;
        sortOrder: number;
        key: string;
        description: string;
        permissions: string[];
        builtIn: boolean;
    }, {
        key: import("convex/values").VString<string, "required">;
        name: import("convex/values").VString<string, "required">;
        description: import("convex/values").VString<string, "required">;
        permissions: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        builtIn: import("convex/values").VBoolean<boolean, "required">;
        sortOrder: import("convex/values").VFloat64<number, "required">;
    }, "required", "name" | "sortOrder" | "key" | "description" | "permissions" | "builtIn">, {
        by_key: ["key", "_creationTime"];
        by_sortOrder: ["sortOrder", "_creationTime"];
    }, {}, {}>;
    staffMembers: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        name: import("convex/values").VString<string, "required">;
        email: import("convex/values").VString<string, "required">;
        phone: import("convex/values").VString<string | undefined, "optional">;
        jobTitle: import("convex/values").VString<string, "required">;
        note: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated", [import("convex/values").VLiteral<"email_unconfirmed", "required">, import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"more_info", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"rejected", "required">, import("convex/values").VLiteral<"deactivated", "required">], "required", never>;
        roleId: import("convex/values").VId<import("convex/values").GenericId<"staffRoles"> | undefined, "optional">;
        appliedAt: import("convex/values").VFloat64<number, "required">;
        emailConfirmedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        decidedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        decidedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        decisionNote: import("convex/values").VString<string | undefined, "optional">;
        invitePending: import("convex/values").VBoolean<boolean | undefined, "optional">;
        lastSignInAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "phone" | "name" | "email" | "note" | "userId" | "status" | "decidedAt" | "jobTitle" | "roleId" | "appliedAt" | "emailConfirmedAt" | "decidedBy" | "decisionNote" | "invitePending" | "lastSignInAt">, {
        by_userId: ["userId", "_creationTime"];
        by_email: ["email", "_creationTime"];
        by_status: ["status", "_creationTime"];
        by_roleId_and_status: ["roleId", "status", "_creationTime"];
    }, {}, {}>;
    staffSessions: import("convex/server").TableDefinition<import("convex/values").VObject<{
        userId: import("convex/values").GenericId<"users">;
        sessionId: import("convex/values").GenericId<"authSessions">;
        verifiedAt: number;
    }, {
        sessionId: import("convex/values").VId<import("convex/values").GenericId<"authSessions">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        verifiedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "userId" | "sessionId" | "verifiedAt">, {
        by_sessionId: ["sessionId", "_creationTime"];
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    checkouts: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        reference: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"awaiting_payment" | "paid" | "awaiting_bill" | "abandoned", [import("convex/values").VLiteral<"awaiting_bill", "required">, import("convex/values").VLiteral<"awaiting_payment", "required">, import("convex/values").VLiteral<"paid", "required">, import("convex/values").VLiteral<"abandoned", "required">], "required", never>;
        fulfilment: import("convex/values").VUnion<"delivery" | "pickup", [import("convex/values").VLiteral<"delivery", "required">, import("convex/values").VLiteral<"pickup", "required">], "required", never>;
        address: import("convex/values").VObject<{
            latitude?: number | undefined;
            longitude?: number | undefined;
            note?: string | undefined;
            street: string;
            landmark: string;
            serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
            areaName: string;
            lga: string;
            state: string;
        } | undefined, {
            street: import("convex/values").VString<string, "required">;
            landmark: import("convex/values").VString<string, "required">;
            serviceAreaId: import("convex/values").VId<import("convex/values").GenericId<"serviceAreas">, "required">;
            areaName: import("convex/values").VString<string, "required">;
            lga: import("convex/values").VString<string, "required">;
            state: import("convex/values").VString<string, "required">;
            latitude: import("convex/values").VFloat64<number | undefined, "optional">;
            longitude: import("convex/values").VFloat64<number | undefined, "optional">;
            note: import("convex/values").VString<string | undefined, "optional">;
        }, "optional", "street" | "landmark" | "serviceAreaId" | "areaName" | "lga" | "state" | "latitude" | "longitude" | "note">;
        pickupPointId: import("convex/values").VId<import("convex/values").GenericId<"pickupPoints"> | undefined, "optional">;
        window: import("convex/values").VObject<{
            day: string;
            from: string;
            to: string;
        } | undefined, {
            day: import("convex/values").VString<string, "required">;
            from: import("convex/values").VString<string, "required">;
            to: import("convex/values").VString<string, "required">;
        }, "optional", "day" | "from" | "to">;
        contact: import("convex/values").VObject<{
            email?: string | undefined;
            phone: string;
            name: string;
        }, {
            name: import("convex/values").VString<string, "required">;
            phone: import("convex/values").VString<string, "required">;
            email: import("convex/values").VString<string | undefined, "optional">;
        }, "required", "phone" | "name" | "email">;
        itemsTotalKobo: import("convex/values").VFloat64<number, "required">;
        deliveryFeeKobo: import("convex/values").VFloat64<number, "required">;
        totalKobo: import("convex/values").VFloat64<number, "required">;
        paidAt: import("convex/values").VFloat64<number | undefined, "optional">;
        paymentProvider: import("convex/values").VUnion<"paystack" | "simulated" | undefined, [import("convex/values").VLiteral<"paystack", "required">, import("convex/values").VLiteral<"simulated", "required">], "optional", never>;
        paymentReference: import("convex/values").VString<string | undefined, "optional">;
        abandonedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        abandonReason: import("convex/values").VString<string | undefined, "optional">;
        replaces: import("convex/values").VId<import("convex/values").GenericId<"checkouts"> | undefined, "optional">;
        billedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        payBy: import("convex/values").VFloat64<number | undefined, "optional">;
        payToken: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "deliveryFeeKobo" | "address" | "userId" | "status" | "reference" | "fulfilment" | "contact" | "pickupPointId" | "window" | "itemsTotalKobo" | "totalKobo" | "paidAt" | "paymentProvider" | "paymentReference" | "abandonedAt" | "abandonReason" | "replaces" | "billedAt" | "payBy" | "payToken" | "address.street" | "address.landmark" | "address.serviceAreaId" | "address.areaName" | "address.lga" | "address.state" | "address.latitude" | "address.longitude" | "address.note" | "contact.phone" | "contact.name" | "contact.email" | "window.day" | "window.from" | "window.to">, {
        by_userId: ["userId", "_creationTime"];
        by_reference: ["reference", "_creationTime"];
        by_status: ["status", "_creationTime"];
        by_payToken: ["payToken", "_creationTime"];
        by_contact_phone_and_status: ["contact.phone", "status", "_creationTime"];
    }, {}, {}>;
    orders: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        checkoutId: import("convex/values").VId<import("convex/values").GenericId<"checkouts">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        number: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed", [import("convex/values").VLiteral<"awaiting_verification", "required">, import("convex/values").VLiteral<"awaiting_payment", "required">, import("convex/values").VLiteral<"placed", "required">, import("convex/values").VLiteral<"paid", "required">, import("convex/values").VLiteral<"accepted", "required">, import("convex/values").VLiteral<"preparing", "required">, import("convex/values").VLiteral<"ready_for_rider", "required">, import("convex/values").VLiteral<"out_for_delivery", "required">, import("convex/values").VLiteral<"with_rider", "required">, import("convex/values").VLiteral<"at_pickup_point", "required">, import("convex/values").VLiteral<"ready_for_collection", "required">, import("convex/values").VLiteral<"delivered", "required">, import("convex/values").VLiteral<"collected", "required">, import("convex/values").VLiteral<"completed", "required">, import("convex/values").VLiteral<"declined", "required">, import("convex/values").VLiteral<"expired", "required">, import("convex/values").VLiteral<"cancelled", "required">, import("convex/values").VLiteral<"disputed", "required">], "required", never>;
        escrow: import("convex/values").VUnion<"none" | "held" | "released" | "refunded" | "split", [import("convex/values").VLiteral<"none", "required">, import("convex/values").VLiteral<"held", "required">, import("convex/values").VLiteral<"released", "required">, import("convex/values").VLiteral<"refunded", "required">, import("convex/values").VLiteral<"split", "required">], "required", never>;
        escrowHold: import("convex/values").VBoolean<boolean | undefined, "optional">;
        holdReason: import("convex/values").VString<string | undefined, "optional">;
        fulfilment: import("convex/values").VUnion<"delivery" | "pickup", [import("convex/values").VLiteral<"delivery", "required">, import("convex/values").VLiteral<"pickup", "required">], "required", never>;
        items: import("convex/values").VArray<{
            photoId?: import("convex/values").GenericId<"_storage"> | undefined;
            unitId: import("convex/values").GenericId<"units">;
            priceKobo: number;
            name: string;
            listingId: import("convex/values").GenericId<"listings">;
            unitSingular: string;
            unitPlural: string;
            quantity: number;
        }[], import("convex/values").VObject<{
            photoId?: import("convex/values").GenericId<"_storage"> | undefined;
            unitId: import("convex/values").GenericId<"units">;
            priceKobo: number;
            name: string;
            listingId: import("convex/values").GenericId<"listings">;
            unitSingular: string;
            unitPlural: string;
            quantity: number;
        }, {
            listingId: import("convex/values").VId<import("convex/values").GenericId<"listings">, "required">;
            unitId: import("convex/values").VId<import("convex/values").GenericId<"units">, "required">;
            name: import("convex/values").VString<string, "required">;
            unitSingular: import("convex/values").VString<string, "required">;
            unitPlural: import("convex/values").VString<string, "required">;
            priceKobo: import("convex/values").VFloat64<number, "required">;
            quantity: import("convex/values").VFloat64<number, "required">;
            photoId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        }, "required", "unitId" | "priceKobo" | "name" | "listingId" | "unitSingular" | "unitPlural" | "quantity" | "photoId">, "required">;
        itemsTotalKobo: import("convex/values").VFloat64<number, "required">;
        deliveryFeeKobo: import("convex/values").VFloat64<number, "required">;
        totalKobo: import("convex/values").VFloat64<number, "required">;
        address: import("convex/values").VObject<{
            latitude?: number | undefined;
            longitude?: number | undefined;
            note?: string | undefined;
            street: string;
            landmark: string;
            serviceAreaId: import("convex/values").GenericId<"serviceAreas">;
            areaName: string;
            lga: string;
            state: string;
        } | undefined, {
            street: import("convex/values").VString<string, "required">;
            landmark: import("convex/values").VString<string, "required">;
            serviceAreaId: import("convex/values").VId<import("convex/values").GenericId<"serviceAreas">, "required">;
            areaName: import("convex/values").VString<string, "required">;
            lga: import("convex/values").VString<string, "required">;
            state: import("convex/values").VString<string, "required">;
            latitude: import("convex/values").VFloat64<number | undefined, "optional">;
            longitude: import("convex/values").VFloat64<number | undefined, "optional">;
            note: import("convex/values").VString<string | undefined, "optional">;
        }, "optional", "street" | "landmark" | "serviceAreaId" | "areaName" | "lga" | "state" | "latitude" | "longitude" | "note">;
        pickupPointId: import("convex/values").VId<import("convex/values").GenericId<"pickupPoints"> | undefined, "optional">;
        pickupCode: import("convex/values").VString<string | undefined, "optional">;
        window: import("convex/values").VObject<{
            day: string;
            from: string;
            to: string;
        } | undefined, {
            day: import("convex/values").VString<string, "required">;
            from: import("convex/values").VString<string, "required">;
            to: import("convex/values").VString<string, "required">;
        }, "optional", "day" | "from" | "to">;
        contact: import("convex/values").VObject<{
            email?: string | undefined;
            phone: string;
            name: string;
        }, {
            name: import("convex/values").VString<string, "required">;
            phone: import("convex/values").VString<string, "required">;
            email: import("convex/values").VString<string | undefined, "optional">;
        }, "required", "phone" | "name" | "email">;
        paidAt: import("convex/values").VFloat64<number | undefined, "optional">;
        respondBy: import("convex/values").VFloat64<number | undefined, "optional">;
        respondReminderAt: import("convex/values").VFloat64<number | undefined, "optional">;
        expiryJobId: import("convex/values").VId<import("convex/values").GenericId<"_scheduled_functions"> | undefined, "optional">;
        acceptedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        preparingAt: import("convex/values").VFloat64<number | undefined, "optional">;
        packedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        readyAt: import("convex/values").VFloat64<number | undefined, "optional">;
        handedOverAt: import("convex/values").VFloat64<number | undefined, "optional">;
        arrivedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        collectBy: import("convex/values").VFloat64<number | undefined, "optional">;
        pickupOverdueAt: import("convex/values").VFloat64<number | undefined, "optional">;
        deliveredAt: import("convex/values").VFloat64<number | undefined, "optional">;
        unconfirmedFlaggedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        confirmedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        confirmedVia: import("convex/values").VUnion<"staff" | "shopper" | "pickup_code" | undefined, [import("convex/values").VLiteral<"shopper", "required">, import("convex/values").VLiteral<"staff", "required">, import("convex/values").VLiteral<"pickup_code", "required">], "optional", never>;
        confirmedById: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        confirmNote: import("convex/values").VString<string | undefined, "optional">;
        releasedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        heldAt: import("convex/values").VFloat64<number | undefined, "optional">;
        payoutId: import("convex/values").VId<import("convex/values").GenericId<"payouts"> | undefined, "optional">;
        farmShareKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        commissionKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        recoveredKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        endedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        declineReason: import("convex/values").VUnion<"other" | "out_of_stock" | "cannot_deliver_in_time" | undefined, [import("convex/values").VLiteral<"out_of_stock", "required">, import("convex/values").VLiteral<"cannot_deliver_in_time", "required">, import("convex/values").VLiteral<"other", "required">], "optional", never>;
        declineNote: import("convex/values").VString<string | undefined, "optional">;
        cancelReason: import("convex/values").VString<string | undefined, "optional">;
        riderId: import("convex/values").VId<import("convex/values").GenericId<"riders"> | undefined, "optional">;
        riderCollectAt: import("convex/values").VFloat64<number | undefined, "optional">;
        disputeId: import("convex/values").VId<import("convex/values").GenericId<"disputes"> | undefined, "optional">;
        reviewedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        deliveryPricedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        deliveryPricedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        claimedFrom: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
    }, "required", "number" | "deliveryFeeKobo" | "address" | "userId" | "status" | "commissionKobo" | "recoveredKobo" | "farmId" | "fulfilment" | "contact" | "pickupPointId" | "window" | "itemsTotalKobo" | "totalKobo" | "paidAt" | "address.street" | "address.landmark" | "address.serviceAreaId" | "address.areaName" | "address.lga" | "address.state" | "address.latitude" | "address.longitude" | "address.note" | "contact.phone" | "contact.name" | "contact.email" | "window.day" | "window.from" | "window.to" | "escrow" | "checkoutId" | "escrowHold" | "holdReason" | "items" | "pickupCode" | "respondBy" | "respondReminderAt" | "expiryJobId" | "acceptedAt" | "preparingAt" | "packedAt" | "readyAt" | "handedOverAt" | "arrivedAt" | "collectBy" | "pickupOverdueAt" | "deliveredAt" | "unconfirmedFlaggedAt" | "confirmedAt" | "confirmedVia" | "confirmedById" | "confirmNote" | "releasedAt" | "heldAt" | "payoutId" | "farmShareKobo" | "endedAt" | "declineReason" | "declineNote" | "cancelReason" | "riderId" | "riderCollectAt" | "disputeId" | "reviewedAt" | "deliveryPricedAt" | "deliveryPricedBy" | "claimedFrom">, {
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
    }, {}, {}>;
    orderEvents: import("convex/server").TableDefinition<import("convex/values").VObject<{
        note?: string | undefined;
        actorId?: import("convex/values").GenericId<"users"> | undefined;
        kind: string;
        actorKind: "consumer" | "guest" | "farmer" | "staff" | "system";
        orderId: import("convex/values").GenericId<"orders">;
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        kind: import("convex/values").VString<string, "required">;
        actorKind: import("convex/values").VUnion<"consumer" | "guest" | "farmer" | "staff" | "system", [import("convex/values").VLiteral<"consumer", "required">, import("convex/values").VLiteral<"guest", "required">, import("convex/values").VLiteral<"farmer", "required">, import("convex/values").VLiteral<"staff", "required">, import("convex/values").VLiteral<"system", "required">], "required", never>;
        actorId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        note: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "note" | "kind" | "actorId" | "actorKind" | "orderId">, {
        by_orderId: ["orderId", "_creationTime"];
    }, {}, {}>;
    riders: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        name: import("convex/values").VString<string, "required">;
        phone: import("convex/values").VString<string, "required">;
        serviceAreaIds: import("convex/values").VArray<import("convex/values").GenericId<"serviceAreas">[], import("convex/values").VId<import("convex/values").GenericId<"serviceAreas">, "required">, "required">;
        active: import("convex/values").VBoolean<boolean, "required">;
        photoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        homeAddress: import("convex/values").VString<string | undefined, "optional">;
        idType: import("convex/values").VUnion<"nin" | "drivers_licence" | "voters_card" | "passport" | undefined, [import("convex/values").VLiteral<"nin", "required">, import("convex/values").VLiteral<"drivers_licence", "required">, import("convex/values").VLiteral<"voters_card", "required">, import("convex/values").VLiteral<"passport", "required">], "optional", never>;
        idNumber: import("convex/values").VString<string | undefined, "optional">;
        idPhotoStorageId: import("convex/values").VId<import("convex/values").GenericId<"_storage"> | undefined, "optional">;
        vehicleType: import("convex/values").VUnion<"motorbike" | "tricycle" | "car" | "van" | "bicycle" | undefined, [import("convex/values").VLiteral<"motorbike", "required">, import("convex/values").VLiteral<"tricycle", "required">, import("convex/values").VLiteral<"car", "required">, import("convex/values").VLiteral<"van", "required">, import("convex/values").VLiteral<"bicycle", "required">], "optional", never>;
        plateNumber: import("convex/values").VString<string | undefined, "optional">;
        bikeModel: import("convex/values").VString<string | undefined, "optional">;
        guarantor: import("convex/values").VObject<{
            phone: string;
            name: string;
            address: string;
            relationship: string;
        } | undefined, {
            name: import("convex/values").VString<string, "required">;
            phone: import("convex/values").VString<string, "required">;
            address: import("convex/values").VString<string, "required">;
            relationship: import("convex/values").VString<string, "required">;
        }, "optional", "phone" | "name" | "address" | "relationship">;
        bankCode: import("convex/values").VString<string | undefined, "optional">;
        bankName: import("convex/values").VString<string | undefined, "optional">;
        accountNumber: import("convex/values").VString<string | undefined, "optional">;
        accountName: import("convex/values").VString<string | undefined, "optional">;
        reviewStatus: import("convex/values").VUnion<"approved" | "rejected" | "pending" | undefined, [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"approved", "required">, import("convex/values").VLiteral<"rejected", "required">], "optional", never>;
        reviewNote: import("convex/values").VString<string | undefined, "optional">;
        reviewedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        reviewedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "phone" | "name" | "photoStorageId" | "active" | "bankCode" | "bankName" | "accountNumber" | "accountName" | "reviewNote" | "reviewedAt" | "serviceAreaIds" | "homeAddress" | "idType" | "idNumber" | "idPhotoStorageId" | "vehicleType" | "plateNumber" | "bikeModel" | "guarantor" | "reviewStatus" | "reviewedBy" | "guarantor.phone" | "guarantor.name" | "guarantor.address" | "guarantor.relationship">, {
        by_active: ["active", "_creationTime"];
    }, {}, {}>;
    ledgerEntries: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        checkoutId: import("convex/values").VId<import("convex/values").GenericId<"checkouts">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        kind: import("convex/values").VUnion<"payout" | "hold" | "release" | "commission" | "delivery_fee" | "refund" | "farm_share" | "farm_debt" | "debt_recovered" | "transfer_fee", [import("convex/values").VLiteral<"hold", "required">, import("convex/values").VLiteral<"release", "required">, import("convex/values").VLiteral<"commission", "required">, import("convex/values").VLiteral<"delivery_fee", "required">, import("convex/values").VLiteral<"refund", "required">, import("convex/values").VLiteral<"payout", "required">, import("convex/values").VLiteral<"farm_share", "required">, import("convex/values").VLiteral<"farm_debt", "required">, import("convex/values").VLiteral<"debt_recovered", "required">, import("convex/values").VLiteral<"transfer_fee", "required">], "required", never>;
        amountKobo: import("convex/values").VFloat64<number, "required">;
        status: import("convex/values").VUnion<"failed" | "pending" | "done", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"done", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
        note: import("convex/values").VString<string | undefined, "optional">;
        refundId: import("convex/values").VId<import("convex/values").GenericId<"refunds"> | undefined, "optional">;
        payoutId: import("convex/values").VId<import("convex/values").GenericId<"payouts"> | undefined, "optional">;
        simulated: import("convex/values").VBoolean<boolean | undefined, "optional">;
        actorId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
    }, "required", "note" | "status" | "kind" | "farmId" | "actorId" | "simulated" | "checkoutId" | "payoutId" | "orderId" | "amountKobo" | "refundId">, {
        by_orderId: ["orderId", "_creationTime"];
        by_farmId: ["farmId", "_creationTime"];
        by_refundId: ["refundId", "_creationTime"];
        by_payoutId: ["payoutId", "_creationTime"];
    }, {}, {}>;
    platformSettings: import("convex/server").TableDefinition<import("convex/values").VObject<{
        updatedBy?: import("convex/values").GenericId<"users"> | undefined;
        commissionBps?: number | null | undefined;
        commissionEffectiveAt?: number | undefined;
        farmerResponseHours?: number | undefined;
        unconfirmedAfterHours?: number | undefined;
        pickupHoldDays?: number | undefined;
        disputeReplyHours?: number | undefined;
        disputeDecideHours?: number | undefined;
        key: "platform";
    }, {
        key: import("convex/values").VLiteral<"platform", "required">;
        commissionBps: import("convex/values").VUnion<number | null | undefined, [import("convex/values").VFloat64<number, "required">, import("convex/values").VNull<null, "required">], "optional", never>;
        commissionEffectiveAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmerResponseHours: import("convex/values").VFloat64<number | undefined, "optional">;
        unconfirmedAfterHours: import("convex/values").VFloat64<number | undefined, "optional">;
        pickupHoldDays: import("convex/values").VFloat64<number | undefined, "optional">;
        disputeReplyHours: import("convex/values").VFloat64<number | undefined, "optional">;
        /** Hours Farmkeke has to decide a problem report (default 24) */
        disputeDecideHours: import("convex/values").VFloat64<number | undefined, "optional">;
        updatedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
    }, "required", "key" | "updatedBy" | "commissionBps" | "commissionEffectiveAt" | "farmerResponseHours" | "unconfirmedAfterHours" | "pickupHoldDays" | "disputeReplyHours" | "disputeDecideHours">, {
        by_key: ["key", "_creationTime"];
    }, {}, {}>;
    paymentAttempts: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        checkoutId: import("convex/values").VId<import("convex/values").GenericId<"checkouts">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        reference: import("convex/values").VString<string, "required">;
        provider: import("convex/values").VUnion<"paystack" | "simulated", [import("convex/values").VLiteral<"paystack", "required">, import("convex/values").VLiteral<"simulated", "required">], "required", never>;
        method: import("convex/values").VUnion<"card" | "bank_transfer" | "ussd" | "saved_card" | undefined, [import("convex/values").VLiteral<"card", "required">, import("convex/values").VLiteral<"bank_transfer", "required">, import("convex/values").VLiteral<"ussd", "required">, import("convex/values").VLiteral<"saved_card", "required">], "optional", never>;
        channel: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"failed" | "abandoned" | "started" | "opened" | "success" | "mismatch", [import("convex/values").VLiteral<"started", "required">, import("convex/values").VLiteral<"opened", "required">, import("convex/values").VLiteral<"success", "required">, import("convex/values").VLiteral<"failed", "required">, import("convex/values").VLiteral<"abandoned", "required">, import("convex/values").VLiteral<"mismatch", "required">], "required", never>;
        amountKobo: import("convex/values").VFloat64<number, "required">;
        currency: import("convex/values").VString<string, "required">;
        email: import("convex/values").VString<string | undefined, "optional">;
        saveCard: import("convex/values").VBoolean<boolean | undefined, "optional">;
        savedCardId: import("convex/values").VId<import("convex/values").GenericId<"savedCards"> | undefined, "optional">;
        accessCode: import("convex/values").VString<string | undefined, "optional">;
        authorizationUrl: import("convex/values").VString<string | undefined, "optional">;
        startedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        paidAmountKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        paidAt: import("convex/values").VFloat64<number | undefined, "optional">;
        cardBrand: import("convex/values").VString<string | undefined, "optional">;
        cardLast4: import("convex/values").VString<string | undefined, "optional">;
        failureReason: import("convex/values").VString<string | undefined, "optional">;
        resolution: import("convex/values").VUnion<"refund" | "dismiss" | undefined, [import("convex/values").VLiteral<"refund", "required">, import("convex/values").VLiteral<"dismiss", "required">], "optional", never>;
        resolvedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        split: import("convex/values").VArray<{
            subaccount?: string | undefined;
            heldKobo?: number | undefined;
            commissionKobo: number;
            recoveredKobo: number;
            farmId: import("convex/values").GenericId<"farms">;
            orderId: import("convex/values").GenericId<"orders">;
            shareKobo: number;
        }[] | undefined, import("convex/values").VObject<{
            subaccount?: string | undefined;
            heldKobo?: number | undefined;
            commissionKobo: number;
            recoveredKobo: number;
            farmId: import("convex/values").GenericId<"farms">;
            orderId: import("convex/values").GenericId<"orders">;
            shareKobo: number;
        }, {
            orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
            farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
            subaccount: import("convex/values").VString<string | undefined, "optional">;
            shareKobo: import("convex/values").VFloat64<number, "required">;
            commissionKobo: import("convex/values").VFloat64<number, "required">;
            recoveredKobo: import("convex/values").VFloat64<number, "required">;
            heldKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        }, "required", "commissionKobo" | "recoveredKobo" | "farmId" | "orderId" | "subaccount" | "shareKobo" | "heldKobo">, "optional">;
        splitCode: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "split" | "email" | "userId" | "status" | "reference" | "paidAt" | "checkoutId" | "amountKobo" | "provider" | "method" | "channel" | "currency" | "saveCard" | "savedCardId" | "accessCode" | "authorizationUrl" | "startedAt" | "paidAmountKobo" | "cardBrand" | "cardLast4" | "failureReason" | "resolution" | "resolvedAt" | "splitCode">, {
        by_reference: ["reference", "_creationTime"];
        by_checkoutId: ["checkoutId", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {}, {}>;
    fileClaims: import("convex/server").TableDefinition<import("convex/values").VObject<{
        storageId: import("convex/values").GenericId<"_storage">;
        claimedAt: number;
    }, {
        storageId: import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">;
        claimedAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "storageId" | "claimedAt">, {
        by_storageId: ["storageId", "_creationTime"];
    }, {}, {}>;
    paymentRateLimits: import("convex/server").TableDefinition<import("convex/values").VObject<{
        key: string;
        count: number;
        windowStart: number;
    }, {
        key: import("convex/values").VString<string, "required">;
        windowStart: import("convex/values").VFloat64<number, "required">;
        count: import("convex/values").VFloat64<number, "required">;
    }, "required", "key" | "count" | "windowStart">, {
        by_key: ["key", "_creationTime"];
        by_windowStart: ["windowStart", "_creationTime"];
    }, {}, {}>;
    unmatchedPaymentEvents: import("convex/server").TableDefinition<import("convex/values").VObject<{
        status?: string | undefined;
        amountKobo?: number | undefined;
        resolvedAt?: number | undefined;
        payload?: string | undefined;
        resolvedBy?: import("convex/values").GenericId<"users"> | undefined;
        resolveReason?: string | undefined;
        reference: string;
        event: string;
    }, {
        event: import("convex/values").VString<string, "required">;
        reference: import("convex/values").VString<string, "required">;
        amountKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        status: import("convex/values").VString<string | undefined, "optional">;
        payload: import("convex/values").VString<string | undefined, "optional">;
        resolvedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        resolvedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        resolveReason: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "status" | "reference" | "amountKobo" | "resolvedAt" | "event" | "payload" | "resolvedBy" | "resolveReason">, {
        by_reference: ["reference", "_creationTime"];
        by_resolvedAt: ["resolvedAt", "_creationTime"];
    }, {}, {}>;
    savedCards: import("convex/server").TableDefinition<import("convex/values").VObject<{
        bank?: string | undefined;
        signature?: string | undefined;
        email: string;
        userId: import("convex/values").GenericId<"users">;
        authorizationCode: string;
        brand: string;
        last4: string;
        expMonth: string;
        expYear: string;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        authorizationCode: import("convex/values").VString<string, "required">;
        email: import("convex/values").VString<string, "required">;
        brand: import("convex/values").VString<string, "required">;
        last4: import("convex/values").VString<string, "required">;
        expMonth: import("convex/values").VString<string, "required">;
        expYear: import("convex/values").VString<string, "required">;
        bank: import("convex/values").VString<string | undefined, "optional">;
        signature: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "bank" | "email" | "userId" | "authorizationCode" | "brand" | "last4" | "expMonth" | "expYear" | "signature">, {
        by_userId: ["userId", "_creationTime"];
        by_userId_and_signature: ["userId", "signature", "_creationTime"];
    }, {}, {}>;
    refunds: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        checkoutId: import("convex/values").VId<import("convex/values").GenericId<"checkouts">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        amountKobo: import("convex/values").VFloat64<number, "required">;
        kind: import("convex/values").VUnion<"full" | "part", [import("convex/values").VLiteral<"full", "required">, import("convex/values").VLiteral<"part", "required">], "required", never>;
        reason: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"queued" | "sending" | "processing" | "processed" | "failed", [import("convex/values").VLiteral<"queued", "required">, import("convex/values").VLiteral<"sending", "required">, import("convex/values").VLiteral<"processing", "required">, import("convex/values").VLiteral<"processed", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
        provider: import("convex/values").VUnion<"paystack" | "simulated", [import("convex/values").VLiteral<"paystack", "required">, import("convex/values").VLiteral<"simulated", "required">], "required", never>;
        transactionReference: import("convex/values").VString<string, "required">;
        providerRefundId: import("convex/values").VString<string | undefined, "optional">;
        providerStatus: import("convex/values").VString<string | undefined, "optional">;
        expectedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        sendStartedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        sentAt: import("convex/values").VFloat64<number | undefined, "optional">;
        settledAt: import("convex/values").VFloat64<number | undefined, "optional">;
        failureReason: import("convex/values").VString<string | undefined, "optional">;
        attempts: import("convex/values").VFloat64<number, "required">;
        disputeId: import("convex/values").VId<import("convex/values").GenericId<"disputes"> | undefined, "optional">;
        actorId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        farmDebtKobo: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "userId" | "status" | "reason" | "kind" | "attempts" | "farmId" | "actorId" | "checkoutId" | "disputeId" | "orderId" | "amountKobo" | "provider" | "failureReason" | "transactionReference" | "providerRefundId" | "providerStatus" | "expectedAt" | "sendStartedAt" | "sentAt" | "settledAt" | "farmDebtKobo">, {
        by_orderId: ["orderId", "_creationTime"];
        by_status: ["status", "_creationTime"];
        by_transactionReference: ["transactionReference", "_creationTime"];
    }, {}, {}>;
    payouts: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        amountKobo: import("convex/values").VFloat64<number, "required">;
        status: import("convex/values").VUnion<"failed" | "pending" | "sent", [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"sent", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
        reference: import("convex/values").VString<string, "required">;
        provider: import("convex/values").VUnion<"paystack" | "simulated", [import("convex/values").VLiteral<"paystack", "required">, import("convex/values").VLiteral<"simulated", "required">], "required", never>;
        sending: import("convex/values").VBoolean<boolean | undefined, "optional">;
        transferCode: import("convex/values").VString<string | undefined, "optional">;
        recipientCode: import("convex/values").VString<string | undefined, "optional">;
        bankName: import("convex/values").VString<string, "required">;
        accountLast4: import("convex/values").VString<string, "required">;
        failureReason: import("convex/values").VString<string | undefined, "optional">;
        sendStartedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        sentAt: import("convex/values").VFloat64<number | undefined, "optional">;
        attempts: import("convex/values").VFloat64<number, "required">;
        grossKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        debtKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        feeKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        releasedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
    }, "required", "sending" | "status" | "reference" | "bankName" | "attempts" | "farmId" | "amountKobo" | "provider" | "failureReason" | "sendStartedAt" | "sentAt" | "transferCode" | "recipientCode" | "accountLast4" | "grossKobo" | "debtKobo" | "feeKobo" | "releasedBy">, {
        by_farmId: ["farmId", "_creationTime"];
        by_status: ["status", "_creationTime"];
        by_reference: ["reference", "_creationTime"];
    }, {}, {}>;
    payoutItems: import("convex/server").TableDefinition<import("convex/values").VObject<{
        commissionKobo: number;
        farmId: import("convex/values").GenericId<"farms">;
        itemsTotalKobo: number;
        payoutId: import("convex/values").GenericId<"payouts">;
        orderId: import("convex/values").GenericId<"orders">;
        amountKobo: number;
    }, {
        payoutId: import("convex/values").VId<import("convex/values").GenericId<"payouts">, "required">;
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        itemsTotalKobo: import("convex/values").VFloat64<number, "required">;
        commissionKobo: import("convex/values").VFloat64<number, "required">;
        amountKobo: import("convex/values").VFloat64<number, "required">;
    }, "required", "commissionKobo" | "farmId" | "itemsTotalKobo" | "payoutId" | "orderId" | "amountKobo">, {
        by_payoutId: ["payoutId", "_creationTime"];
        by_orderId: ["orderId", "_creationTime"];
    }, {}, {}>;
    payoutRecipients: import("convex/server").TableDefinition<import("convex/values").VObject<{
        bankCode: string;
        accountNumber: string;
        farmId: import("convex/values").GenericId<"farms">;
        recipientCode: string;
    }, {
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        bankCode: import("convex/values").VString<string, "required">;
        accountNumber: import("convex/values").VString<string, "required">;
        recipientCode: import("convex/values").VString<string, "required">;
    }, "required", "bankCode" | "accountNumber" | "farmId" | "recipientCode">, {
        by_farmId: ["farmId", "_creationTime"];
    }, {}, {}>;
    notifications: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        side: import("convex/values").VUnion<"farm" | "staff" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"staff", "required">], "required", never>;
        kind: import("convex/values").VString<string, "required">;
        title: import("convex/values").VString<string, "required">;
        body: import("convex/values").VString<string, "required">;
        href: import("convex/values").VString<string, "required">;
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders"> | undefined, "optional">;
        readAt: import("convex/values").VFloat64<number | undefined, "optional">;
        smsTo: import("convex/values").VString<string | undefined, "optional">;
        broadcastId: import("convex/values").VId<import("convex/values").GenericId<"broadcasts"> | undefined, "optional">;
    }, "required", "userId" | "kind" | "title" | "orderId" | "side" | "body" | "href" | "readAt" | "smsTo" | "broadcastId">, {
        by_userId_and_side: ["userId", "side", "_creationTime"];
        by_userId_and_side_and_readAt: ["userId", "side", "readAt", "_creationTime"];
        by_broadcastId_and_readAt: ["broadcastId", "readAt", "_creationTime"];
    }, {}, {}>;
    broadcasts: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        side: import("convex/values").VUnion<"farm" | "shop" | "both", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"both", "required">], "required", never>;
        audience: import("convex/values").VUnion<"everyone" | "one", [import("convex/values").VLiteral<"everyone", "required">, import("convex/values").VLiteral<"one", "required">], "required", never>;
        recipientId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        kind: import("convex/values").VUnion<"update" | "offer", [import("convex/values").VLiteral<"update", "required">, import("convex/values").VLiteral<"offer", "required">], "required", never>;
        title: import("convex/values").VString<string, "required">;
        body: import("convex/values").VString<string, "required">;
        link: import("convex/values").VObject<{
            id?: string | undefined;
            to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
        }, {
            to: import("convex/values").VUnion<"farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings", [import("convex/values").VLiteral<"message", "required">, import("convex/values").VLiteral<"home", "required">, import("convex/values").VLiteral<"orders", "required">, import("convex/values").VLiteral<"product", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"category", "required">, import("convex/values").VLiteral<"dashboard", "required">, import("convex/values").VLiteral<"listings", "required">, import("convex/values").VLiteral<"sales", "required">, import("convex/values").VLiteral<"earnings", "required">], "required", never>;
            id: import("convex/values").VString<string | undefined, "optional">;
        }, "required", "id" | "to">;
        status: import("convex/values").VUnion<"cancelled" | "sending" | "sent" | "scheduled" | "withdrawn", [import("convex/values").VLiteral<"scheduled", "required">, import("convex/values").VLiteral<"sending", "required">, import("convex/values").VLiteral<"sent", "required">, import("convex/values").VLiteral<"cancelled", "required">, import("convex/values").VLiteral<"withdrawn", "required">], "required", never>;
        sendAt: import("convex/values").VFloat64<number, "required">;
        sentAt: import("convex/values").VFloat64<number | undefined, "optional">;
        withdrawnAt: import("convex/values").VFloat64<number | undefined, "optional">;
        createdBy: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        recipients: import("convex/values").VFloat64<number, "required">;
    }, "required", "status" | "kind" | "title" | "sentAt" | "side" | "body" | "link" | "audience" | "recipientId" | "sendAt" | "withdrawnAt" | "createdBy" | "recipients" | "link.id" | "link.to">, {
        by_status: ["status", "_creationTime"];
    }, {}, {}>;
    notificationPrefs: import("convex/server").TableDefinition<import("convex/values").VObject<{
        channel?: "email" | "push" | "sms" | undefined;
        userId: import("convex/values").GenericId<"users">;
        side: "farm" | "shop";
        alert: string;
        on: boolean;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        side: import("convex/values").VUnion<"farm" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">], "required", never>;
        alert: import("convex/values").VString<string, "required">;
        channel: import("convex/values").VUnion<"email" | "push" | "sms" | undefined, [import("convex/values").VLiteral<"push", "required">, import("convex/values").VLiteral<"sms", "required">, import("convex/values").VLiteral<"email", "required">], "optional", never>;
        on: import("convex/values").VBoolean<boolean, "required">;
    }, "required", "userId" | "channel" | "side" | "alert" | "on">, {
        by_userId_and_side: ["userId", "side", "_creationTime"];
    }, {}, {}>;
    pushTokens: import("convex/server").TableDefinition<import("convex/values").VObject<{
        sessionId?: import("convex/values").GenericId<"authSessions"> | undefined;
        userId: import("convex/values").GenericId<"users">;
        platform: "ios" | "android";
        token: string;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        token: import("convex/values").VString<string, "required">;
        platform: import("convex/values").VUnion<"ios" | "android", [import("convex/values").VLiteral<"ios", "required">, import("convex/values").VLiteral<"android", "required">], "required", never>;
        /** The sign-in that registered it: once that session ends (sign-out, a
         * password reset elsewhere, an admin sign-out), the phone gets no more
         * alerts. Older rows have none. */
        sessionId: import("convex/values").VId<import("convex/values").GenericId<"authSessions"> | undefined, "optional">;
    }, "required", "userId" | "sessionId" | "platform" | "token">, {
        by_token: ["token", "_creationTime"];
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    smsLog: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        to: import("convex/values").VString<string, "required">;
        body: import("convex/values").VString<string, "required">;
        status: import("convex/values").VUnion<"failed" | "sent" | "recorded", [import("convex/values").VLiteral<"recorded", "required">, import("convex/values").VLiteral<"sent", "required">, import("convex/values").VLiteral<"failed", "required">], "required", never>;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        notificationId: import("convex/values").VId<import("convex/values").GenericId<"notifications"> | undefined, "optional">;
        provider: import("convex/values").VString<string | undefined, "optional">;
        providerReference: import("convex/values").VString<string | undefined, "optional">;
        error: import("convex/values").VString<string | undefined, "optional">;
        kind: import("convex/values").VUnion<"code" | "notification" | "test" | undefined, [import("convex/values").VLiteral<"code", "required">, import("convex/values").VLiteral<"notification", "required">, import("convex/values").VLiteral<"test", "required">], "optional", never>;
        channel: import("convex/values").VUnion<"sms" | "voice" | undefined, [import("convex/values").VLiteral<"sms", "required">, import("convex/values").VLiteral<"voice", "required">], "optional", never>;
        delivery: import("convex/values").VUnion<"delivered" | "failed" | "pending" | undefined, [import("convex/values").VLiteral<"pending", "required">, import("convex/values").VLiteral<"delivered", "required">, import("convex/values").VLiteral<"failed", "required">], "optional", never>;
        deliveryStatus: import("convex/values").VString<string | undefined, "optional">;
        deliveryAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "delivery" | "to" | "userId" | "status" | "kind" | "provider" | "channel" | "body" | "notificationId" | "providerReference" | "error" | "deliveryStatus" | "deliveryAt">, {
        by_userId: ["userId", "_creationTime"];
        by_providerReference: ["providerReference", "_creationTime"];
        by_to: ["to", "_creationTime"];
        by_delivery: ["delivery", "_creationTime"];
    }, {}, {}>;
    disputes: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        number: import("convex/values").VString<string, "required">;
        reason: import("convex/values").VUnion<"missing" | "damaged" | "wrong_item" | "not_received" | "short" | "other", [import("convex/values").VLiteral<"missing", "required">, import("convex/values").VLiteral<"damaged", "required">, import("convex/values").VLiteral<"wrong_item", "required">, import("convex/values").VLiteral<"not_received", "required">, import("convex/values").VLiteral<"short", "required">, import("convex/values").VLiteral<"other", "required">], "required", never>;
        itemIndexes: import("convex/values").VArray<number[], import("convex/values").VFloat64<number, "required">, "required">;
        itemQuantities: import("convex/values").VArray<number[] | undefined, import("convex/values").VFloat64<number, "required">, "optional">;
        note: import("convex/values").VString<string, "required">;
        photoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[], import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "required">;
        amountKobo: import("convex/values").VFloat64<number, "required">;
        status: import("convex/values").VUnion<"open" | "farmer_responded" | "resolved", [import("convex/values").VLiteral<"open", "required">, import("convex/values").VLiteral<"farmer_responded", "required">, import("convex/values").VLiteral<"resolved", "required">], "required", never>;
        farmReplyBy: import("convex/values").VFloat64<number, "required">;
        decideBy: import("convex/values").VFloat64<number, "required">;
        farmRemindedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmReplyOverdueAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmRespondedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmResponseNote: import("convex/values").VString<string | undefined, "optional">;
        farmResponsePhotoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[] | undefined, import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "optional">;
        farmStance: import("convex/values").VUnion<"agrees" | "disagrees" | "partly" | undefined, [import("convex/values").VLiteral<"agrees", "required">, import("convex/values").VLiteral<"disagrees", "required">, import("convex/values").VLiteral<"partly", "required">], "optional", never>;
        outcome: import("convex/values").VUnion<"released" | "refunded" | "split" | undefined, [import("convex/values").VLiteral<"released", "required">, import("convex/values").VLiteral<"refunded", "required">, import("convex/values").VLiteral<"split", "required">], "optional", never>;
        refundKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        releaseKobo: import("convex/values").VFloat64<number | undefined, "optional">;
        decisionNote: import("convex/values").VString<string | undefined, "optional">;
        decidedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        decidedBy: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        assigneeId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        lastMessageAt: import("convex/values").VFloat64<number | undefined, "optional">;
        consumerReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmerReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        staffReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "number" | "note" | "userId" | "status" | "reason" | "decidedAt" | "farmId" | "photoIds" | "decidedBy" | "decisionNote" | "orderId" | "amountKobo" | "itemIndexes" | "itemQuantities" | "farmReplyBy" | "decideBy" | "farmRemindedAt" | "farmReplyOverdueAt" | "farmRespondedAt" | "farmResponseNote" | "farmResponsePhotoIds" | "farmStance" | "outcome" | "refundKobo" | "releaseKobo" | "assigneeId" | "lastMessageAt" | "consumerReadAt" | "farmerReadAt" | "staffReadAt">, {
        by_orderId: ["orderId", "_creationTime"];
        by_userId: ["userId", "_creationTime"];
        by_farmId: ["farmId", "_creationTime"];
        by_status: ["status", "_creationTime"];
    }, {}, {}>;
    disputeMessages: import("convex/server").TableDefinition<import("convex/values").VObject<{
        audience?: "consumer" | "farmer" | undefined;
        authorId?: import("convex/values").GenericId<"users"> | undefined;
        photoIds: import("convex/values").GenericId<"_storage">[];
        disputeId: import("convex/values").GenericId<"disputes">;
        body: string;
        as: "consumer" | "farmer" | "staff";
    }, {
        disputeId: import("convex/values").VId<import("convex/values").GenericId<"disputes">, "required">;
        authorId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        as: import("convex/values").VUnion<"consumer" | "farmer" | "staff", [import("convex/values").VLiteral<"consumer", "required">, import("convex/values").VLiteral<"farmer", "required">, import("convex/values").VLiteral<"staff", "required">], "required", never>;
        audience: import("convex/values").VUnion<"consumer" | "farmer" | undefined, [import("convex/values").VLiteral<"consumer", "required">, import("convex/values").VLiteral<"farmer", "required">], "optional", never>;
        body: import("convex/values").VString<string, "required">;
        photoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[], import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "required">;
    }, "required", "photoIds" | "disputeId" | "body" | "audience" | "authorId" | "as">, {
        by_disputeId: ["disputeId", "_creationTime"];
    }, {}, {}>;
    disputeNotes: import("convex/server").TableDefinition<import("convex/values").VObject<{
        disputeId: import("convex/values").GenericId<"disputes">;
        body: string;
        authorId: import("convex/values").GenericId<"users">;
    }, {
        disputeId: import("convex/values").VId<import("convex/values").GenericId<"disputes">, "required">;
        authorId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        body: import("convex/values").VString<string, "required">;
    }, "required", "disputeId" | "body" | "authorId">, {
        by_disputeId: ["disputeId", "_creationTime"];
    }, {}, {}>;
    conversations: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        lastMessageAt: import("convex/values").VFloat64<number, "required">;
        lastMessagePreview: import("convex/values").VString<string | undefined, "optional">;
        consumerUnread: import("convex/values").VFloat64<number, "required">;
        farmerUnread: import("convex/values").VFloat64<number, "required">;
        nudgedConsumerAt: import("convex/values").VFloat64<number | undefined, "optional">;
        nudgedFarmerAt: import("convex/values").VFloat64<number | undefined, "optional">;
        consumerReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        farmerReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        awaitingFarmSince: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "userId" | "farmId" | "orderId" | "lastMessageAt" | "consumerReadAt" | "farmerReadAt" | "lastMessagePreview" | "consumerUnread" | "farmerUnread" | "nudgedConsumerAt" | "nudgedFarmerAt" | "awaitingFarmSince">, {
        by_orderId: ["orderId", "_creationTime"];
        by_userId_and_lastMessageAt: ["userId", "lastMessageAt", "_creationTime"];
        by_farmId_and_lastMessageAt: ["farmId", "lastMessageAt", "_creationTime"];
    }, {}, {}>;
    messages: import("convex/server").TableDefinition<import("convex/values").VObject<{
        senderId?: import("convex/values").GenericId<"users"> | undefined;
        removedAt?: number | undefined;
        photoIds: import("convex/values").GenericId<"_storage">[];
        orderId: import("convex/values").GenericId<"orders">;
        side: "farm" | "staff" | "shop";
        body: string;
        conversationId: import("convex/values").GenericId<"conversations">;
    }, {
        conversationId: import("convex/values").VId<import("convex/values").GenericId<"conversations">, "required">;
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        senderId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        side: import("convex/values").VUnion<"farm" | "staff" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">, import("convex/values").VLiteral<"staff", "required">], "required", never>;
        body: import("convex/values").VString<string, "required">;
        photoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[], import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "required">;
        removedAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "photoIds" | "orderId" | "side" | "body" | "conversationId" | "senderId" | "removedAt">, {
        by_conversationId: ["conversationId", "_creationTime"];
    }, {}, {}>;
    messageThrottles: import("convex/server").TableDefinition<import("convex/values").VObject<{
        userId: import("convex/values").GenericId<"users">;
        count: number;
        windowStart: number;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        windowStart: import("convex/values").VFloat64<number, "required">;
        count: import("convex/values").VFloat64<number, "required">;
    }, "required", "userId" | "count" | "windowStart">, {
        by_userId: ["userId", "_creationTime"];
    }, {}, {}>;
    notificationThrottles: import("convex/server").TableDefinition<import("convex/values").VObject<{
        key: string;
        lastAt: number;
    }, {
        key: import("convex/values").VString<string, "required">;
        lastAt: import("convex/values").VFloat64<number, "required">;
    }, "required", "key" | "lastAt">, {
        by_key: ["key", "_creationTime"];
        by_lastAt: ["lastAt", "_creationTime"];
    }, {}, {}>;
    reviews: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders">, "required">;
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        rating: import("convex/values").VFloat64<number, "required">;
        tags: import("convex/values").VArray<string[], import("convex/values").VString<string, "required">, "required">;
        comment: import("convex/values").VString<string | undefined, "optional">;
        reviewerName: import("convex/values").VString<string | undefined, "optional">;
        hidden: import("convex/values").VBoolean<boolean | undefined, "optional">;
        itemRatings: import("convex/values").VArray<{
            rating: number;
            index: number;
        }[] | undefined, import("convex/values").VObject<{
            rating: number;
            index: number;
        }, {
            index: import("convex/values").VFloat64<number, "required">;
            rating: import("convex/values").VFloat64<number, "required">;
        }, "required", "rating" | "index">, "optional">;
    }, "required", "hidden" | "userId" | "farmId" | "orderId" | "rating" | "tags" | "comment" | "reviewerName" | "itemRatings">, {
        by_orderId: ["orderId", "_creationTime"];
        by_farmId: ["farmId", "_creationTime"];
        by_farmId_and_rating: ["farmId", "rating", "_creationTime"];
    }, {}, {}>;
    contentReports: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        kind: import("convex/values").VUnion<"review" | "message" | "user", [import("convex/values").VLiteral<"message", "required">, import("convex/values").VLiteral<"review", "required">, import("convex/values").VLiteral<"user", "required">], "required", never>;
        reporterId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        reporterSide: import("convex/values").VUnion<"farm" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">], "required", never>;
        targetKey: import("convex/values").VString<string, "required">;
        messageId: import("convex/values").VId<import("convex/values").GenericId<"messages"> | undefined, "optional">;
        reviewId: import("convex/values").VId<import("convex/values").GenericId<"reviews"> | undefined, "optional">;
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders"> | undefined, "optional">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms"> | undefined, "optional">;
        reportedUserId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        reason: import("convex/values").VUnion<"other" | "abuse" | "spam" | "scam" | "inappropriate" | "blocked", [import("convex/values").VLiteral<"abuse", "required">, import("convex/values").VLiteral<"spam", "required">, import("convex/values").VLiteral<"scam", "required">, import("convex/values").VLiteral<"inappropriate", "required">, import("convex/values").VLiteral<"blocked", "required">, import("convex/values").VLiteral<"other", "required">], "required", never>;
        details: import("convex/values").VString<string | undefined, "optional">;
        snapshot: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"open" | "actioned" | "dismissed", [import("convex/values").VLiteral<"open", "required">, import("convex/values").VLiteral<"actioned", "required">, import("convex/values").VLiteral<"dismissed", "required">], "required", never>;
        handledById: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        handledAt: import("convex/values").VFloat64<number | undefined, "optional">;
        outcome: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "status" | "reason" | "kind" | "farmId" | "details" | "orderId" | "outcome" | "reporterId" | "reporterSide" | "targetKey" | "messageId" | "reviewId" | "reportedUserId" | "snapshot" | "handledById" | "handledAt">, {
        by_status: ["status", "_creationTime"];
        by_reporterId_and_targetKey: ["reporterId", "targetKey", "_creationTime"];
        by_targetKey: ["targetKey", "_creationTime"];
    }, {}, {}>;
    userBlocks: import("convex/server").TableDefinition<import("convex/values").VObject<{
        blockerId: import("convex/values").GenericId<"users">;
        blockedUserId: import("convex/values").GenericId<"users">;
    }, {
        blockerId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        blockedUserId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
    }, "required", "blockerId" | "blockedUserId">, {
        by_blockerId_and_blockedUserId: ["blockerId", "blockedUserId", "_creationTime"];
        by_blockerId: ["blockerId", "_creationTime"];
    }, {}, {}>;
    reviewStats: import("convex/server").TableDefinition<import("convex/values").VObject<{
        farmId: import("convex/values").GenericId<"farms">;
        count: number;
        totalStars: number;
        byStars: number[];
    }, {
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms">, "required">;
        count: import("convex/values").VFloat64<number, "required">;
        totalStars: import("convex/values").VFloat64<number, "required">;
        byStars: import("convex/values").VArray<number[], import("convex/values").VFloat64<number, "required">, "required">;
    }, "required", "farmId" | "count" | "totalStars" | "byStars">, {
        by_farmId: ["farmId", "_creationTime"];
    }, {}, {}>;
    favorites: import("convex/server").TableDefinition<import("convex/values").VObject<{
        notify?: boolean | undefined;
        notifiedAt?: number | undefined;
        lastSeenAt?: number | undefined;
        listingId: import("convex/values").GenericId<"listings">;
        userId: import("convex/values").GenericId<"users">;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        listingId: import("convex/values").VId<import("convex/values").GenericId<"listings">, "required">;
        notify: import("convex/values").VBoolean<boolean | undefined, "optional">;
        notifiedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        lastSeenAt: import("convex/values").VFloat64<number | undefined, "optional">;
    }, "required", "listingId" | "userId" | "notify" | "notifiedAt" | "lastSeenAt">, {
        by_userId: ["userId", "_creationTime"];
        by_userId_and_listingId: ["userId", "listingId", "_creationTime"];
        by_listingId_and_notify: ["listingId", "notify", "_creationTime"];
    }, {}, {}>;
    supportTickets: import("convex/server").TableDefinition<import("convex/values").VObject<{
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
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        side: import("convex/values").VUnion<"farm" | "shop", [import("convex/values").VLiteral<"shop", "required">, import("convex/values").VLiteral<"farm", "required">], "required", never>;
        orderId: import("convex/values").VId<import("convex/values").GenericId<"orders"> | undefined, "optional">;
        number: import("convex/values").VString<string | undefined, "optional">;
        status: import("convex/values").VUnion<"open" | "resolved", [import("convex/values").VLiteral<"open", "required">, import("convex/values").VLiteral<"resolved", "required">], "required", never>;
        lastMessageAt: import("convex/values").VFloat64<number, "required">;
        assigneeId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        userReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        staffReadAt: import("convex/values").VFloat64<number | undefined, "optional">;
        resolvedAt: import("convex/values").VFloat64<number | undefined, "optional">;
        lastFrom: import("convex/values").VUnion<"staff" | "user" | undefined, [import("convex/values").VLiteral<"user", "required">, import("convex/values").VLiteral<"staff", "required">], "optional", never>;
        preview: import("convex/values").VString<string | undefined, "optional">;
        listingId: import("convex/values").VId<import("convex/values").GenericId<"listings"> | undefined, "optional">;
        farmId: import("convex/values").VId<import("convex/values").GenericId<"farms"> | undefined, "optional">;
    }, "required", "number" | "listingId" | "userId" | "status" | "farmId" | "orderId" | "resolvedAt" | "side" | "assigneeId" | "lastMessageAt" | "staffReadAt" | "userReadAt" | "lastFrom" | "preview">, {
        by_userId_and_side: ["userId", "side", "_creationTime"];
        by_status_and_lastMessageAt: ["status", "lastMessageAt", "_creationTime"];
        by_lastMessageAt: ["lastMessageAt", "_creationTime"];
    }, {}, {}>;
    supportMessages: import("convex/server").TableDefinition<import("convex/values").VObject<{
        authorId?: import("convex/values").GenericId<"users"> | undefined;
        from: "staff" | "user";
        photoIds: import("convex/values").GenericId<"_storage">[];
        body: string;
        ticketId: import("convex/values").GenericId<"supportTickets">;
    }, {
        ticketId: import("convex/values").VId<import("convex/values").GenericId<"supportTickets">, "required">;
        authorId: import("convex/values").VId<import("convex/values").GenericId<"users"> | undefined, "optional">;
        from: import("convex/values").VUnion<"staff" | "user", [import("convex/values").VLiteral<"user", "required">, import("convex/values").VLiteral<"staff", "required">], "required", never>;
        body: import("convex/values").VString<string, "required">;
        photoIds: import("convex/values").VArray<import("convex/values").GenericId<"_storage">[], import("convex/values").VId<import("convex/values").GenericId<"_storage">, "required">, "required">;
    }, "required", "from" | "photoIds" | "body" | "authorId" | "ticketId">, {
        by_ticketId: ["ticketId", "_creationTime"];
    }, {}, {}>;
    authSessions: import("convex/server").TableDefinition<import("convex/values").VObject<{
        userId: import("convex/values").GenericId<"users">;
        expirationTime: number;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        expirationTime: import("convex/values").VFloat64<number, "required">;
    }, "required", "userId" | "expirationTime">, {
        userId: ["userId", "_creationTime"];
    }, {}, {}>;
    authAccounts: import("convex/server").TableDefinition<import("convex/values").VObject<{
        secret?: string | undefined;
        emailVerified?: string | undefined;
        phoneVerified?: string | undefined;
        userId: import("convex/values").GenericId<"users">;
        provider: string;
        providerAccountId: string;
    }, {
        userId: import("convex/values").VId<import("convex/values").GenericId<"users">, "required">;
        provider: import("convex/values").VString<string, "required">;
        providerAccountId: import("convex/values").VString<string, "required">;
        secret: import("convex/values").VString<string | undefined, "optional">;
        emailVerified: import("convex/values").VString<string | undefined, "optional">;
        phoneVerified: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "secret" | "userId" | "provider" | "providerAccountId" | "emailVerified" | "phoneVerified">, {
        userIdAndProvider: ["userId", "provider", "_creationTime"];
        providerAndAccountId: ["provider", "providerAccountId", "_creationTime"];
    }, {}, {}>;
    authRefreshTokens: import("convex/server").TableDefinition<import("convex/values").VObject<{
        firstUsedTime?: number | undefined;
        parentRefreshTokenId?: import("convex/values").GenericId<"authRefreshTokens"> | undefined;
        expirationTime: number;
        sessionId: import("convex/values").GenericId<"authSessions">;
    }, {
        sessionId: import("convex/values").VId<import("convex/values").GenericId<"authSessions">, "required">;
        expirationTime: import("convex/values").VFloat64<number, "required">;
        firstUsedTime: import("convex/values").VFloat64<number | undefined, "optional">;
        parentRefreshTokenId: import("convex/values").VId<import("convex/values").GenericId<"authRefreshTokens"> | undefined, "optional">;
    }, "required", "expirationTime" | "sessionId" | "firstUsedTime" | "parentRefreshTokenId">, {
        sessionId: ["sessionId", "_creationTime"];
        sessionIdAndParentRefreshTokenId: ["sessionId", "parentRefreshTokenId", "_creationTime"];
    }, {}, {}>;
    authVerificationCodes: import("convex/server").TableDefinition<import("convex/values").VObject<{
        emailVerified?: string | undefined;
        phoneVerified?: string | undefined;
        verifier?: string | undefined;
        expirationTime: number;
        provider: string;
        accountId: import("convex/values").GenericId<"authAccounts">;
        code: string;
    }, {
        accountId: import("convex/values").VId<import("convex/values").GenericId<"authAccounts">, "required">;
        provider: import("convex/values").VString<string, "required">;
        code: import("convex/values").VString<string, "required">;
        expirationTime: import("convex/values").VFloat64<number, "required">;
        verifier: import("convex/values").VString<string | undefined, "optional">;
        emailVerified: import("convex/values").VString<string | undefined, "optional">;
        phoneVerified: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "expirationTime" | "provider" | "emailVerified" | "phoneVerified" | "accountId" | "code" | "verifier">, {
        accountId: ["accountId", "_creationTime"];
        code: ["code", "_creationTime"];
    }, {}, {}>;
    authVerifiers: import("convex/server").TableDefinition<import("convex/values").VObject<{
        sessionId?: import("convex/values").GenericId<"authSessions"> | undefined;
        signature?: string | undefined;
    }, {
        sessionId: import("convex/values").VId<import("convex/values").GenericId<"authSessions"> | undefined, "optional">;
        signature: import("convex/values").VString<string | undefined, "optional">;
    }, "required", "sessionId" | "signature">, {
        signature: ["signature", "_creationTime"];
    }, {}, {}>;
    authRateLimits: import("convex/server").TableDefinition<import("convex/values").VObject<{
        identifier: string;
        lastAttemptTime: number;
        attemptsLeft: number;
    }, {
        identifier: import("convex/values").VString<string, "required">;
        lastAttemptTime: import("convex/values").VFloat64<number, "required">;
        attemptsLeft: import("convex/values").VFloat64<number, "required">;
    }, "required", "identifier" | "lastAttemptTime" | "attemptsLeft">, {
        identifier: ["identifier", "_creationTime"];
    }, {}, {}>;
}, true>;
export default _default;
