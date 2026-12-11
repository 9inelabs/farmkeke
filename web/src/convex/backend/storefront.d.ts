/**
 * M-10 / W-01 Home: the product rows (lib/homeSections.ts), the featured
 * banner and nearby farms. `freshPicks` and `pickedToday` stay for older
 * clients; `sections` is what Home draws, in order.
 */
export declare const home: import("convex/server").RegisteredQuery<"public", {
    lga?: string | undefined;
    state?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    today: string;
}, Promise<{
    freshPicks: ({
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    } | {
        left: number;
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    })[];
    pickedToday: ({
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    } | {
        left: number;
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    })[];
    sections: {
        key: import("./lib/homeSections").SectionKey;
        title: string;
        seeAll: boolean;
        items: ({
            id: import("convex/values").GenericId<"listings">;
            name: string;
            priceKobo: number;
            unit: string;
            imageUrl: string | null;
            farmId: import("convex/values").GenericId<"farms">;
            farmName: string;
            farmVerified: boolean;
            farmRating: number | null;
            farmRatingCount: number;
            harvestedOn: string | null;
            freshness: string | null;
            inStock: boolean;
            delivery: boolean;
            pickup: boolean;
            category: {
                slug: string;
                name: string;
            } | null;
            subtype: string | null;
            distanceKm: number | null;
        } | {
            left: number;
            id: import("convex/values").GenericId<"listings">;
            name: string;
            priceKobo: number;
            unit: string;
            imageUrl: string | null;
            farmId: import("convex/values").GenericId<"farms">;
            farmName: string;
            farmVerified: boolean;
            farmRating: number | null;
            farmRatingCount: number;
            harvestedOn: string | null;
            freshness: string | null;
            inStock: boolean;
            delivery: boolean;
            pickup: boolean;
            category: {
                slug: string;
                name: string;
            } | null;
            subtype: string | null;
            distanceKm: number | null;
        })[];
    }[];
    banner: {
        tag: string;
        title: string;
        buttonLabel: string;
        listing: {
            id: import("convex/values").GenericId<"listings">;
            name: string;
            priceKobo: number;
            unit: string;
            imageUrl: string | null;
            farmId: import("convex/values").GenericId<"farms">;
            farmName: string;
            farmVerified: boolean;
            farmRating: number | null;
            farmRatingCount: number;
            harvestedOn: string | null;
            freshness: string | null;
            inStock: boolean;
            delivery: boolean;
            pickup: boolean;
            category: {
                slug: string;
                name: string;
            } | null;
            subtype: string | null;
            distanceKm: number | null;
        };
        farmName: string;
    } | null;
    farms: {
        id: import("convex/values").GenericId<"farms">;
        name: string;
        area: string;
        photoUrl: string | null;
        lga: string;
        state: string;
        verified: boolean;
        rating: number | null;
        ratingCount: number;
        productCount: number;
        distanceKm: number | null;
    }[];
}>>;
/** W-01 "See all": Fresh picks (newest) or Picked today, with the shop filters. */
export declare const collection: import("convex/server").RegisteredQuery<"public", {
    delivery?: boolean | undefined;
    pickup?: boolean | undefined;
    sort?: "newest" | "price_low" | "price_high" | "freshest" | "nearest" | "top_rated" | undefined;
    limit?: number | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    farmLga?: string | undefined;
    farmState?: string | undefined;
    maxPriceKobo?: number | undefined;
    minPriceKobo?: number | undefined;
    harvestedWithinDays?: number | undefined;
    minRating?: number | undefined;
    maxDistanceKm?: number | undefined;
    kind: "fresh" | "picked_today";
    today: string;
}, Promise<{
    items: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    hasMore: boolean;
    total: number;
}>>;
/** W-03 Category: one category's listings, with filters, sorts and subtype counts (null when the slug is unknown). */
export declare const categoryListings: import("convex/server").RegisteredQuery<"public", {
    delivery?: boolean | undefined;
    pickup?: boolean | undefined;
    sort?: "newest" | "price_low" | "price_high" | "freshest" | "nearest" | "top_rated" | undefined;
    subtypes?: string[] | undefined;
    subtype?: string | undefined;
    limit?: number | undefined;
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    farmLga?: string | undefined;
    farmState?: string | undefined;
    maxPriceKobo?: number | undefined;
    minPriceKobo?: number | undefined;
    harvestedWithinDays?: number | undefined;
    minRating?: number | undefined;
    maxDistanceKm?: number | undefined;
    slug: string;
}, Promise<{
    category: {
        id: import("convex/values").GenericId<"categories">;
        name: string;
        slug: string;
        productCount: number;
        subtypes: {
            slug: string;
            name: string;
            count: number;
        }[];
    };
    items: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    hasMore: boolean;
    total: number;
    farmCount: number;
} | null>>;
/** W-04 Search: full-text on listing name and farm name. */
export declare const search: import("convex/server").RegisteredQuery<"public", {
    delivery?: boolean | undefined;
    pickup?: boolean | undefined;
    sort?: "newest" | "price_low" | "price_high" | "freshest" | "nearest" | "top_rated" | undefined;
    subtypes?: string[] | undefined;
    limit?: number | undefined;
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    farmLga?: string | undefined;
    farmState?: string | undefined;
    maxPriceKobo?: number | undefined;
    minPriceKobo?: number | undefined;
    harvestedWithinDays?: number | undefined;
    minRating?: number | undefined;
    maxDistanceKm?: number | undefined;
    categorySlug?: string | undefined;
    text: string;
}, Promise<{
    items: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    farms: {
        matchCount: number;
        id: import("convex/values").GenericId<"farms">;
        name: string;
        area: string;
        photoUrl: string | null;
        lga: string;
        state: string;
        verified: boolean;
        rating: number | null;
        ratingCount: number;
        productCount: number;
        distanceKm: number | null;
    }[];
    hasMore: boolean;
    total: number;
    farmTotal: number;
}>>;
/** W-06 Product detail. null for an unknown id. */
export declare const product: import("convex/server").RegisteredQuery<"public", {
    serviceAreaId?: string | undefined;
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    id: string;
}, Promise<{
    available: false;
    name: string | null;
    imageUrl: string | null;
    reason: string;
    similar: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
} | {
    id: import("convex/values").GenericId<"listings">;
    name: string;
    description: string | null;
    photos: string[];
    harvestedOn: string | null;
    delivery: boolean;
    pickup: boolean;
    category: {
        name: string;
        slug: string;
    } | null;
    farm: {
        id: import("convex/values").GenericId<"farms">;
        name: string;
        lga: string;
        state: string;
        photoUrl: string | null;
        rating: number | null;
        ratingCount: number;
        verified: boolean;
        onBreak: boolean;
        joinedAt: number;
        productCount: number;
        responseTimeHours: number | null;
        acceptsWithinHours: number;
        distanceKm: number | null;
    };
    units: {
        unitId: import("convex/values").GenericId<"units">;
        singular: string;
        plural: string;
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    similar: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    subtype: string | null;
    inStock: boolean;
    freshness: string | null;
    priceKobo: number;
    deliveryFeeKobo: null;
    deliveryArea: {
        id: import("convex/values").GenericId<"serviceAreas">;
        name: string;
        lga: string;
        state: string;
        deliveryFeeKobo: null;
    } | null;
    moreFromFarm: {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    reason?: string | undefined;
    available: boolean;
    imageUrl?: undefined;
} | null>>;
/** W-07 Farm profile (null when unknown or suspended). Listings are empty while the farm is on holiday. */
export declare const farm: import("convex/server").RegisteredQuery<"public", {
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    id: string;
}, Promise<{
    id: import("convex/values").GenericId<"farms">;
    name: string;
    description: string | null;
    lga: string;
    state: string;
    photoUrl: string | null;
    rating: number | null;
    ratingCount: number;
    verified: boolean;
    onBreak: boolean;
    joinedAt: number;
    listings: never[] | {
        id: import("convex/values").GenericId<"listings">;
        name: string;
        priceKobo: number;
        unit: string;
        imageUrl: string | null;
        farmId: import("convex/values").GenericId<"farms">;
        farmName: string;
        farmVerified: boolean;
        farmRating: number | null;
        farmRatingCount: number;
        harvestedOn: string | null;
        freshness: string | null;
        inStock: boolean;
        delivery: boolean;
        pickup: boolean;
        category: {
            slug: string;
            name: string;
        } | null;
        subtype: string | null;
        distanceKm: number | null;
    }[];
    area: string;
    productCount: number;
    distanceKm: number | null;
    categories: {
        slug: string;
        name: string;
        count: number;
    }[];
    delivery: boolean;
    pickup: boolean;
    responseTimeHours: number | null;
    acceptsWithinHours: number;
} | null>>;
/** Areas (LGA and state) that have at least one open farm, for the area filter. */
export declare const farmAreas: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    lga: string;
    state: string;
}[]>>;
/** Popular products: most ordered recently, topped up with the newest. Buyable only. */
export declare const popular: import("convex/server").RegisteredQuery<"public", {
    limit?: number | undefined;
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
}, Promise<{
    id: import("convex/values").GenericId<"listings">;
    name: string;
    priceKobo: number;
    unit: string;
    imageUrl: string | null;
    farmId: import("convex/values").GenericId<"farms">;
    farmName: string;
    farmVerified: boolean;
    farmRating: number | null;
    farmRatingCount: number;
    harvestedOn: string | null;
    freshness: string | null;
    inStock: boolean;
    delivery: boolean;
    pickup: boolean;
    category: {
        slug: string;
        name: string;
    } | null;
    subtype: string | null;
    distanceKm: number | null;
}[]>>;
/**
 * M-14 All farms ("View all" on Farmers Near You): every open farm, not on
 * holiday, with three product photos, its main categories and whether it
 * delivers or offers pickup. The shopper's own area (LGA, then state) comes
 * first, then the nearest when the position is known, then the best rated.
 */
export declare const farms: import("convex/server").RegisteredQuery<"public", {
    lga?: string | undefined;
    state?: string | undefined;
    today?: string | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
}, Promise<{
    description: string | null;
    photos: string[];
    categories: string[];
    delivery: boolean;
    pickup: boolean;
    inYourArea: boolean;
    inYourState: boolean;
    id: import("convex/values").GenericId<"farms">;
    name: string;
    area: string;
    photoUrl: string | null;
    lga: string;
    state: string;
    verified: boolean;
    rating: number | null;
    ratingCount: number;
    productCount: number;
    distanceKm: number | null;
}[]>>;
