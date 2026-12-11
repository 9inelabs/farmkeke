/** The signed-in user's own profile, or null when signed out. */
export declare const viewer: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"users">;
    name: string | null;
    email: string | null;
    phone: string | null;
    isGuest: boolean;
    staffRole: "super_admin" | "operations" | "finance" | "support" | null;
    photoUrl: string | null;
    memberSince: number;
} | null>>;
/**
 * "revoked" when the caller holds a token whose session has ended (password
 * reset elsewhere, blocked, deleted). The app then signs out and shows M-S6.
 */
export declare const sessionStatus: import("convex/server").RegisteredQuery<"public", {}, Promise<"none" | "active" | "revoked">>;
