/**
 * A new permission that built-in roles get by default (in lib/permissions.ts)
 * only reaches roles created after it. This adds it to the existing built-in
 * roles that should have it, once:
 *   npx convex run admin/setup:grantBuiltInPermission '{"permission":"messages.send"}'
 * Staff can still take it away again on the Roles page.
 */
export declare const grantBuiltInPermission: import("convex/server").RegisteredMutation<"internal", {
    permission: string;
}, Promise<string[]>>;
export declare const ensureRoles: import("convex/server").RegisteredMutation<"internal", {}, Promise<null>>;
/**
 * Makes the account a Founder. There can be more than one, but only from
 * here: the portal never gives out the Founder role.
 */
export declare const makeFounder: import("convex/server").RegisteredMutation<"internal", {
    name: string;
    email: string;
    userId: import("convex/values").GenericId<"users">;
    invitePending: boolean;
}, Promise<import("convex/values").GenericId<"staffMembers">>>;
/**
 * Creates a Founder account and emails them a link to make their password
 * (it works for 60 minutes; after that, "Forgot password" on the portal's
 * sign-in page sends a new one). If the email already has a Farmkeke
 * account, that account becomes a Founder; the link is sent either way, and
 * their old password keeps working until they make a new one. Run it once
 * per Founder.
 */
export declare const createFounder: import("convex/server").RegisteredAction<"internal", {
    name: string;
    email: string;
}, Promise<string>>;
/**
 * Copies staff given a role before the portal (users.staffRole) into
 * staffMembers: super_admin → Admin, the others → the role of the same name.
 * Safe to run more than once.
 */
export declare const migrateLegacyStaff: import("convex/server").RegisteredMutation<"internal", {}, Promise<string[]>>;
