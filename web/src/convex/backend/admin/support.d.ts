export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "open" | "resolved" | undefined;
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
        from: {
            name: string | null;
            email: string | null;
            isGuest: boolean;
        };
        assignee: {
            _id: import("convex/values").GenericId<"users">;
            name: string;
        } | null;
        about: {
            listingId: import("convex/values").GenericId<"listings"> | null;
            listingName: string | null;
            farmId: import("convex/values").GenericId<"farms"> | null;
            farmName: string | null;
        } | null;
        _id: import("convex/values").GenericId<"supportTickets">;
        number: string | null;
        side: "farm" | "shop";
        status: "open" | "resolved";
        order: {
            orderId: import("convex/values").GenericId<"orders">;
            number: string;
        } | null;
        preview: string | null;
        createdAt: number;
        lastMessageAt: number;
        resolvedAt: number | null;
        unread: boolean;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Sidebar badge: open support messages waiting on Farmkeke (up to 99). */
export declare const openCount: import("convex/server").RegisteredQuery<"public", {}, Promise<number>>;
export declare const get: import("convex/server").RegisteredQuery<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<{
    from: {
        userId: import("convex/values").GenericId<"users">;
        name: string | null;
        email: string | null;
        phone: string | null;
        isGuest: boolean;
        farm: {
            _id: import("convex/values").GenericId<"farms">;
            name: string;
        } | null;
    };
    assignee: {
        _id: import("convex/values").GenericId<"users">;
        name: string;
    } | null;
    about: {
        listingId: import("convex/values").GenericId<"listings"> | null;
        listingName: string | null;
        farmId: import("convex/values").GenericId<"farms"> | null;
        farmName: string | null;
    } | null;
    _id: import("convex/values").GenericId<"supportTickets">;
    number: string | null;
    side: "farm" | "shop";
    status: "open" | "resolved";
    order: {
        orderId: import("convex/values").GenericId<"orders">;
        number: string;
    } | null;
    preview: string | null;
    createdAt: number;
    lastMessageAt: number;
    resolvedAt: number | null;
    unread: boolean;
} | null>>;
export declare const messages: import("convex/server").RegisteredQuery<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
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
        _id: import("convex/values").GenericId<"supportMessages">;
        from: "staff" | "user";
        mine: boolean;
        authorName: string | null;
        body: string;
        photos: string[];
        at: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
export declare const reply: import("convex/server").RegisteredMutation<"public", {
    photoIds: import("convex/values").GenericId<"_storage">[];
    body: string;
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<{
    messageId: import("convex/values").GenericId<"supportMessages">;
}>>;
export declare const assign: import("convex/server").RegisteredMutation<"public", {
    assigneeId?: import("convex/values").GenericId<"users"> | undefined;
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<void>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<void>>;
export declare const resolve: import("convex/server").RegisteredMutation<"public", {
    reason: string;
    ticketId: import("convex/values").GenericId<"supportTickets">;
}, Promise<void>>;
