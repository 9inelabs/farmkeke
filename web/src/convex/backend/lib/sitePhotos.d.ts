import { type Infer } from "convex/values";
export declare const slotValidator: import("convex/values").VUnion<"signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted", [import("convex/values").VLiteral<"signin", "required">, import("convex/values").VLiteral<"signup", "required">, import("convex/values").VLiteral<"farmer_intro", "required">, import("convex/values").VLiteral<"farmer_phone", "required">, import("convex/values").VLiteral<"farmer_code", "required">, import("convex/values").VLiteral<"farmer_pin", "required">, import("convex/values").VLiteral<"farmer_login", "required">, import("convex/values").VLiteral<"farmer_profile", "required">, import("convex/values").VLiteral<"farmer_bank", "required">, import("convex/values").VLiteral<"farmer_review", "required">, import("convex/values").VLiteral<"farmer_submitted", "required">], "required", never>;
export declare const focusValidator: import("convex/values").VUnion<"left" | "center" | "right", [import("convex/values").VLiteral<"left", "required">, import("convex/values").VLiteral<"center", "required">, import("convex/values").VLiteral<"right", "required">], "required", never>;
export type Slot = Infer<typeof slotValidator>;
export type Focus = Infer<typeof focusValidator>;
/** The website's panels (sitePhotos.auth) */
export declare const SLOTS: Slot[];
/** The app's farmer sign-up screens, in the order a farmer meets them (sitePhotos.farmerSignup) */
export declare const FARMER_SCENES: readonly ["intro", "phone", "code", "pin", "profile", "bank", "review", "submitted", "login"];
export type FarmerScene = (typeof FARMER_SCENES)[number];
export declare const farmerSlot: (scene: FarmerScene) => Slot;
/** Every slot, website first, for the Admin Portal */
export declare const ALL_SLOTS: Slot[];
declare const clampPct: (n: number) => number;
/** The point to keep in view, in % (0 to 100) across and down the photo. */
export declare function photoPosition(row: {
    focus: Focus;
    focusX?: number;
    focusY?: number;
}): {
    x: number;
    y: number;
};
/** Left / middle / right closest to a point, for app builds that only read `focus`. */
export declare function focusFromX(x: number): Focus;
export { clampPct };
