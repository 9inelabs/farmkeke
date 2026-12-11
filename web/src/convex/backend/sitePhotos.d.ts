import { type Focus } from "./lib/sitePhotos";
/** A slot's photo: its URL and the point to keep in view (x, y in % of the photo). */
type SitePhoto = {
    url: string;
    focus: Focus;
    x: number;
    y: number;
};
export declare const auth: import("convex/server").RegisteredQuery<"public", {}, Promise<Record<"signin" | "signup", SitePhoto | null>>>;
/** The header photo for each screen of the app's farmer sign-up. */
export declare const farmerSignup: import("convex/server").RegisteredQuery<"public", {}, Promise<Record<"intro" | "phone" | "code" | "pin" | "profile" | "bank" | "review" | "submitted" | "login", SitePhoto | null>>>;
export {};
