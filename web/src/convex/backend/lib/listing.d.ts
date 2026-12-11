export declare const MAX_LISTING_PHOTOS = 6;
export declare const MAX_PRICE_KOBO = 1000000000;
export declare const MAX_STOCK = 100000;
export type ListingStep = "photos" | "details" | "pricing" | "fulfilment";
type ListingLike = {
    name: string;
    categoryId?: unknown;
    photoIds: unknown[];
    units: {
        priceKobo: number;
        stock: number;
        minOrder: number;
    }[];
    delivery: boolean;
    pickup: boolean;
};
/** Plain-words problems per step; empty when the listing can be submitted. */
export declare function listingProblems(listing: ListingLike): Partial<Record<ListingStep, string[]>>;
export declare const isOutOfStock: (units: {
    stock: number;
}[]) => boolean;
/** Reason templates for staff sending a listing back (A-43). */
export declare const SEND_BACK_REASONS: readonly ["Photos are unclear or don't show the produce", "Photos look like stock images, not your own produce", "Name or description doesn't match the photos", "Price looks wrong for the unit", "Wrong category", "This produce isn't allowed on Farmkeke"];
export {};
