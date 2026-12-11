import { type Infer } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { staffRole } from "../schema";
import type { Permission } from "./permissions";
export type StaffRole = Infer<typeof staffRole>;
type Ctx = QueryCtx | MutationCtx;
/**
 * The signed-in user (guest or account), or null when signed out.
 *
 * Access tokens outlive their session by up to an hour, so the session is
 * checked too: a password reset, block or deletion signs other phones out at
 * once instead of when their token next refreshes.
 */
export declare function getViewer(ctx: Ctx): Promise<Doc<"users"> | null>;
/** Any signed-in identity, including guests (anonymous sessions). */
export declare function requireUser(ctx: Ctx): Promise<Doc<"users">>;
/** A real Farmkeke account (not a guest). */
export declare function requireAccount(ctx: Ctx): Promise<Doc<"users">>;
export type StaffContext = {
    user: Doc<"users">;
    member: Doc<"staffMembers">;
    role: Doc<"staffRoles">;
    permissions: Set<string>;
};
/**
 * The approved staff member using a portal-verified session (password and
 * emailed code, within the last 12 hours), or null. The portal's gate
 * (admin/access.me) explains which part is missing.
 */
export declare function getStaff(ctx: Ctx): Promise<StaffContext | null>;
/**
 * Farmkeke staff (Admin Portal). `need` is a permission, or a list where any
 * one is enough; null means any approved staff member. Returns their account.
 *   NOT_STAFF: not an approved staff member
 *   STAFF_VERIFY: staff, but this session hasn't passed the emailed code
 *   FORBIDDEN: their role doesn't include the permission
 */
export declare function requireStaff(ctx: Ctx, need: Permission | Permission[] | null): Promise<Doc<"users">>;
export declare function requireStaffContext(ctx: Ctx, need: Permission | Permission[] | null): Promise<StaffContext>;
/**
 * An approved farmer and their farm. Suspended farms can still read and edit
 * their settings; selling actions also check `farm.status` (F-15).
 */
export declare function requireFarmer(ctx: Ctx): Promise<{
    user: Doc<"users">;
    farm: Doc<"farms">;
}>;
/** Whether a user is approved staff whose role has the permission (for assigning work to them). */
export declare function isStaffWith(ctx: Ctx, userId: Doc<"users">["_id"], permission: Permission): Promise<boolean>;
export {};
