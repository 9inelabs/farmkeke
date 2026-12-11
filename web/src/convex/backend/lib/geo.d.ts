export declare function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number;
export type Point = {
    lat: number;
    lng: number;
};
/** The shopper's position from optional lat/lng args, or null when either is missing or invalid. */
export declare function shopperPoint(lat: number | undefined, lng: number | undefined): Point | null;
/** Km from the shopper to a farm, to one decimal place; null when either position is unknown. */
export declare function farmDistanceKm(from: Point | null, farm: {
    latitude?: number;
    longitude?: number;
}): number | null;
