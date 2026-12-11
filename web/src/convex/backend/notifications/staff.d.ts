/** The member, their role, and the people who approve staff (for "new application"). */
export declare const emailData: import("convex/server").RegisteredQuery<"internal", {
    memberId: import("convex/values").GenericId<"staffMembers">;
    withManagers: boolean;
}, Promise<{
    member: {
        name: string;
        email: string;
        jobTitle: string;
        note: string | null;
        decisionNote: string | null;
    };
    role: {
        name: string;
        description: string;
        can: string[];
    } | null;
    managers: {
        email: string;
        name: string;
    }[];
} | null>>;
export declare const send: import("convex/server").RegisteredAction<"internal", {
    email: {
        kind: "application_received";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        updated?: boolean | undefined;
        kind: "new_application";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        kind: "approved";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        kind: "rejected";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        kind: "more_info";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        from: string;
        reason: string;
        kind: "role_changed";
        memberId: import("convex/values").GenericId<"staffMembers">;
    } | {
        reason: string;
        kind: "access";
        removed: boolean;
        memberId: import("convex/values").GenericId<"staffMembers">;
    };
}, Promise<null>>;
