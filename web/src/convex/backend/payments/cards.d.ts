export declare const list: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"savedCards">;
    brand: string;
    last4: string;
    expMonth: string;
    expYear: string;
    bank: string | null;
}[]>>;
/** Deletes the caller's card and returns its authorization for deactivation. */
export declare const forget: import("convex/server").RegisteredMutation<"internal", {
    cardId: import("convex/values").GenericId<"savedCards">;
}, Promise<string>>;
export declare const remove: import("convex/server").RegisteredAction<"public", {
    cardId: import("convex/values").GenericId<"savedCards">;
}, Promise<void>>;
