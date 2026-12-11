import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Permission } from "./permissions";
export type NotifyArgs = {
    userId: Id<"users">;
    side: "shop" | "farm";
    kind: string;
    title: string;
    body: string;
    href: string;
    orderId?: Id<"orders">;
    smsTo?: string;
    broadcastId?: Id<"broadcasts">;
};
export declare function notify(ctx: MutationCtx, n: NotifyArgs): Promise<Id<"notifications">>;
/**
 * Tells the shopper about their order: push, or SMS when there is no push
 * (guests always get SMS; bills always go by SMS), plus email for the order
 * emails.
 */
export declare function notifyConsumer(ctx: MutationCtx, order: Doc<"orders">, kind: string, title: string, body: string, opts?: {
    href?: string;
}): Promise<void>;
/** Tells the farm (push + SMS for order events). */
export declare function notifyFarm(ctx: MutationCtx, order: Doc<"orders">, kind: string, title: string, body: string, sms?: boolean): Promise<void>;
/**
 * Approved staff whose role has the permission (portal alerts and emails).
 * Capped at 200 members.
 */
export declare function staffWithPermission(ctx: QueryCtx | MutationCtx, permission: Permission): Promise<{
    _id: import("convex/values").GenericId<"staffMembers">;
    _creationTime: number;
    phone?: string | undefined;
    note?: string | undefined;
    decidedAt?: number | undefined;
    roleId?: import("convex/values").GenericId<"staffRoles"> | undefined;
    emailConfirmedAt?: number | undefined;
    decidedBy?: import("convex/values").GenericId<"users"> | undefined;
    decisionNote?: string | undefined;
    invitePending?: boolean | undefined;
    lastSignInAt?: number | undefined;
    name: string;
    email: string;
    userId: import("convex/values").GenericId<"users">;
    status: "more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated";
    jobTitle: string;
    appliedAt: number;
}[]>;
/**
 * In-app alert for Farmkeke staff (A-12 "Problem reported → admin alert"):
 * one notifications row with side "staff" for each member whose role can
 * handle problem reports. Not pushed or texted; staff read them in the portal.
 */
export declare function notifyStaff(ctx: MutationCtx, n: {
    kind: string;
    title: string;
    body: string;
    href: string;
    orderId?: Id<"orders">;
}, permission?: Permission): Promise<number>;
/**
 * Whether texts actually go out: true once Termii is set up (see lib/sms.ts).
 * While false, texts are only recorded in smsLog, and delivery orders need an
 * email so the shopper can get their bill.
 */
export declare const smsSending: () => boolean;
/** "₦12,500" or "₦12,500.50" from kobo, without relying on Intl. */
export declare function naira(kobo: number): string;
/**
 * A once-per-window gate (notificationThrottles): true the first time a key
 * is used in `windowMs`, false after that. Used for message emails and
 * low-stock alerts. Runs in a mutation, so it can't race.
 */
export declare function claimSlot(ctx: MutationCtx, key: string, windowMs: number): Promise<boolean>;
/** Marks a batch of unread notifications read; schedules the next batch if more are left. */
export declare function markReadBatch(ctx: MutationCtx, userId: Id<"users">, side: "shop" | "farm"): Promise<number>;
