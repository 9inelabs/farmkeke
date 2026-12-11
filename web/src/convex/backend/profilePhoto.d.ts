export declare const generateUploadUrl: import("convex/server").RegisteredMutation<"public", {}, Promise<string>>;
/** Saves an uploaded photo as the profile photo, deleting the one it replaces. */
export declare const set: import("convex/server").RegisteredMutation<"public", {
    storageId: import("convex/values").GenericId<"_storage">;
}, Promise<null>>;
/** Removes the profile photo (the app goes back to initials) and deletes the file. */
export declare const remove: import("convex/server").RegisteredMutation<"public", {}, Promise<null>>;
