/** How long a verified staff session lasts before the code is needed again. */
export declare const STAFF_SESSION_HOURS = 12;
/**
 * The portal's gate. One of:
 *   signed_out   no account on this browser
 *   not_staff    signed in, but never applied
 *   application  applied; not approved (yet), with the status and any note
 *   deactivated  access removed
 *   verify       approved, but this session hasn't passed the emailed code
 *   staff        approved and verified: role and permissions
 */
export declare const me: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    state: "signed_out";
    email?: undefined;
    name?: undefined;
} | {
    state: "not_staff";
    email: string | null;
    name: string | null;
} | {
    note: string | null;
    email: string;
    name: string;
    state: "deactivated";
} | {
    status: "more_info" | "rejected" | "pending" | "email_unconfirmed";
    jobTitle: string;
    phone: string | null;
    applicationNote: string | null;
    appliedAt: number;
    note: string | null;
    email: string;
    name: string;
    state: "application";
} | {
    email: string;
    name: string;
    state: "verify";
} | {
    userId: import("convex/values").GenericId<"users">;
    memberId: import("convex/values").GenericId<"staffMembers">;
    role: {
        id: import("convex/values").GenericId<"staffRoles">;
        key: string;
        name: string;
    };
    permissions: string[];
    isFounder: boolean;
    sessionEndsAt: number | null;
    photoUrl: string | null;
    email: string;
    name: string;
    state: "staff";
}>>;
/** Every permission, grouped, for the roles screen. Any staff member. */
export declare const permissionCatalog: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    key: "dashboard.view" | "audit.view" | "staff.view" | "staff.manage" | "roles.manage" | "customers.view" | "customers.manage" | "farmers.view" | "farmers.approve" | "farmers.manage" | "listings.view" | "listings.review" | "catalog.manage" | "content.manage" | "areas.manage" | "fees.manage" | "riders.view" | "riders.manage" | "dispatch.manage" | "orders.view" | "orders.manage" | "disputes.view" | "disputes.manage" | "disputes.decide" | "support.view" | "support.manage" | "chat.view" | "messages.send" | "money.view" | "money.manage" | "payouts.release" | "commission.manage" | "platform.manage";
    group: "Overview" | "Staff" | "Customers" | "Farmers" | "Products" | "Operations" | "Customer care" | "Money" | "Platform";
    label: "See the dashboard" | "See the audit log" | "See staff and applications" | "Approve staff and change roles" | "Create and edit roles" | "See customers" | "Block and unblock customers" | "See farmers and applications" | "Decide farmer applications" | "Manage farms" | "See products" | "Review products" | "Manage categories and units" | "Manage home banners and site photos" | "Manage areas and pickup points" | "Set delivery fees and order rules" | "See riders" | "Manage riders" | "Dispatch riders" | "See orders" | "Change orders" | "See problem reports" | "Handle problem reports" | "Decide problem reports" | "See the support inbox" | "Reply to support messages" | "Read order chats" | "Send messages" | "See money" | "Move money" | "Pay farms" | "Set the commission" | "Maintenance and app status";
    description: "Today's orders, sales and queues." | "Every sensitive action staff have taken." | "Who works on the portal and their roles." | "Approve or reject applications, change roles, remove access." | "Decide what each role can do." | "Shopper accounts, their orders and deletions." | "Stop an account from signing in or ordering." | "Farm profiles, documents and requests." | "Approve, reject or ask for more information." | "Suspend, mark trusted, edit details, review documents." | "Every listing and the review queue." | "Approve, send back or unpublish listings." | "Create, rename, reorder and hide." | "The featured banners on the app's Home, and the photos on the website's sign-in and sign-up pages." | "Service areas, pickup points and their hours." | "Fees per area and platform time limits." | "Rider profiles and documents." | "Add riders, review profiles, activate or suspend." | "Assign riders and record delivery steps." | "Every order, its history and notes." | "Cancel, extend deadlines, reassign riders." | "Disputes and their messages." | "Assign, add notes, message both sides. Gets problem alerts." | "Full refund, part refund or no refund, and whether the farm pays its part back." | "Messages from the contact form and the app, and reports of messages, reviews and people." | "Reply, assign and resolve. Handle reports: remove messages, hide reviews." | "Messages between shoppers and farms." | "Notifications to every shopper, every farmer or one person, in the app and by push." | "Payments, money held for farms, payouts, refunds, farm debts and reconciliation." | "Retry refunds, forgive farm debts, fix mismatches." | "Confirm deliveries by phone and release held money to farms' bank accounts." | "Farmkeke's share of each order." | "Turn maintenance on or off, app versions and store links.";
}[]>>;
/**
 * Applicant: answer a "more information" request (or fix details while
 * waiting). Goes back to pending and tells the people who approve staff.
 */
export declare const updateApplication: import("convex/server").RegisteredMutation<"public", {
    phone?: string | undefined;
    note: string;
    jobTitle: string;
}, Promise<null>>;
/**
 * Emails the signed-in staff member a link to make a new password. (Calling
 * the staffReset sign-in flow from the browser would sign this tab out.)
 */
export declare const sendPasswordLink: import("convex/server").RegisteredAction<"public", {}, Promise<null>>;
export declare const myStaffEmail: import("convex/server").RegisteredQuery<"internal", {}, Promise<string>>;
export declare const memberByEmail: import("convex/server").RegisteredQuery<"internal", {
    email: string;
}, Promise<{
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
} | null>>;
/**
 * staffApply: a new application, or a fresh one after a rejection. Someone
 * who's already pending just gets a new code (the flow sends it).
 */
export declare const recordApplication: import("convex/server").RegisteredMutation<"internal", {
    phone?: string | undefined;
    note?: string | undefined;
    name: string;
    email: string;
    userId: import("convex/values").GenericId<"users">;
    jobTitle: string;
}, Promise<null>>;
/**
 * After a correct code (or a password link): records the verified session for
 * 12 hours, and turns a new applicant's application into a pending one.
 */
export declare const codeVerified: import("convex/server").RegisteredMutation<"internal", {
    passwordSet?: boolean | undefined;
    userId: import("convex/values").GenericId<"users">;
    sessionId: import("convex/values").GenericId<"authSessions">;
}, Promise<null>>;
/** A verified staff session's 12 hours are up: the code is needed again. */
export declare const expireSession: import("convex/server").RegisteredMutation<"internal", {
    staffSessionId: import("convex/values").GenericId<"staffSessions">;
}, Promise<null>>;
