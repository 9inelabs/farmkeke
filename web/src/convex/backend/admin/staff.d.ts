/** Staff and applications, newest first. Filter by status, or everyone. */
export declare const listMembers: import("convex/server").RegisteredQuery<"public", {
    status?: "more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated" | undefined;
}, Promise<{
    _id: import("convex/values").GenericId<"staffMembers">;
    userId: import("convex/values").GenericId<"users">;
    name: string;
    email: string;
    phone: string | null;
    jobTitle: string;
    note: string | null;
    status: "more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated";
    role: {
        id: import("convex/values").GenericId<"staffRoles">;
        key: string;
        name: string;
    } | null;
    appliedAt: number;
    emailConfirmedAt: number | null;
    decidedAt: number | null;
    decidedBy: string | null;
    decisionNote: string | null;
    lastSignInAt: number | null;
    invitePending: boolean;
}[]>>;
/** Count of applications waiting for a decision (for the sidebar badge). */
export declare const pendingCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
export declare const getMember: import("convex/server").RegisteredQuery<"public", {
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<{
    history: {
        _id: import("convex/values").GenericId<"auditLog">;
        at: number;
        action: string;
        reason: string;
        by: string;
    }[];
    _id: import("convex/values").GenericId<"staffMembers">;
    userId: import("convex/values").GenericId<"users">;
    name: string;
    email: string;
    phone: string | null;
    jobTitle: string;
    note: string | null;
    status: "more_info" | "approved" | "rejected" | "pending" | "email_unconfirmed" | "deactivated";
    role: {
        id: import("convex/values").GenericId<"staffRoles">;
        key: string;
        name: string;
    } | null;
    appliedAt: number;
    emailConfirmedAt: number | null;
    decidedAt: number | null;
    decidedBy: string | null;
    decisionNote: string | null;
    lastSignInAt: number | null;
    invitePending: boolean;
} | null>>;
export declare const approve: import("convex/server").RegisteredMutation<"public", {
    note?: string | undefined;
    roleId: import("convex/values").GenericId<"staffRoles">;
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<null>>;
export declare const reject: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<null>>;
export declare const requestInfo: import("convex/server").RegisteredMutation<"public", {
    message: string;
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<null>>;
export declare const changeRole: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    roleId: import("convex/values").GenericId<"staffRoles">;
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<null>>;
/** Removes portal access at once (signs them out of the portal); or gives it back. */
export declare const setActive: import("convex/server").RegisteredMutation<"public", {
    active: boolean;
    reason: string;
    memberId: import("convex/values").GenericId<"staffMembers">;
}, Promise<null>>;
/** Approved staff whose role has the permission: who work can be assigned to. */
export declare const assignable: import("convex/server").RegisteredQuery<"public", {
    permission: string;
}, Promise<{
    userId: import("convex/values").GenericId<"users">;
    name: string;
}[]>>;
export declare const listRoles: import("convex/server").RegisteredQuery<"public", {}, Promise<{
    _id: import("convex/values").GenericId<"staffRoles">;
    key: string;
    name: string;
    description: string;
    permissions: string[];
    builtIn: boolean;
    editable: boolean;
    members: number;
}[]>>;
export declare const createRole: import("convex/server").RegisteredMutation<"public", {
    name: string;
    description: string;
    permissions: string[];
}, Promise<import("convex/values").GenericId<"staffRoles">>>;
export declare const updateRole: import("convex/server").RegisteredMutation<"public", {
    name: string;
    description: string;
    permissions: string[];
    roleId: import("convex/values").GenericId<"staffRoles">;
}, Promise<null>>;
/** Custom roles only, and only when nobody has the role. */
export declare const deleteRole: import("convex/server").RegisteredMutation<"public", {
    roleId: import("convex/values").GenericId<"staffRoles">;
}, Promise<null>>;
export declare const listAuditLog: import("convex/server").RegisteredQuery<"public", {
    actorId?: import("convex/values").GenericId<"users"> | undefined;
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<{
    page: {
        _id: import("convex/values").GenericId<"auditLog">;
        at: number;
        actorId: import("convex/values").GenericId<"users">;
        actor: string;
        action: string;
        targetTable: string;
        targetId: string;
        reason: string;
        details: string | null;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const alerts: import("convex/server").RegisteredQuery<"public", {
    paginationOpts: {
        id?: number;
        endCursor?: string | null;
        maximumRowsRead?: number;
        maximumBytesRead?: number;
        numItems: number;
        cursor: string | null;
    };
}, Promise<import("convex/server").PaginationResult<{
    _id: import("convex/values").GenericId<"notifications">;
    _creationTime: number;
    orderId?: import("convex/values").GenericId<"orders"> | undefined;
    readAt?: number | undefined;
    smsTo?: string | undefined;
    broadcastId?: import("convex/values").GenericId<"broadcasts"> | undefined;
    userId: import("convex/values").GenericId<"users">;
    kind: string;
    title: string;
    side: "farm" | "staff" | "shop";
    body: string;
    href: string;
}>>>;
/** Unread staff alerts, capped at 99. */
export declare const unreadAlerts: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
/** Marks the signed-in staff member's alerts read: one alert, or all of them (200 at a time). */
export declare const markAlertsRead: import("convex/server").RegisteredMutation<"public", {
    notificationId?: import("convex/values").GenericId<"notifications"> | undefined;
}, Promise<number>>;
