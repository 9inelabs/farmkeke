/** Each slot with its current photo, or null when it shows the plain design. */
export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<({
    slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
    photo: null;
} | {
    slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
    photo: {
        updatedAt: number;
        updatedByName: string | null;
        x: number;
        y: number;
        url: string | null;
        focus: "left" | "center" | "right";
    };
})[]>>;
/**
 * Puts an uploaded photo in a slot (or moves what stays in view), replacing any
 * photo there. The point to keep in view is `focusX`/`focusY` (0 to 100, set by
 * dragging the preview); `focus` (left/middle/right) is still accepted.
 */
export declare const set: import("convex/server").RegisteredMutation<"public", {
    storageId?: import("convex/values").GenericId<"_storage"> | undefined;
    focus?: "left" | "center" | "right" | undefined;
    focusX?: number | undefined;
    focusY?: number | undefined;
    reason: string;
    slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
}, Promise<null>>;
/** Removes a slot's photo; the page goes back to the plain design. */
export declare const remove: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    slot: "signin" | "signup" | "farmer_intro" | "farmer_phone" | "farmer_code" | "farmer_pin" | "farmer_login" | "farmer_profile" | "farmer_bank" | "farmer_review" | "farmer_submitted";
}, Promise<null>>;
