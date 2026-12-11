/** The newest first, for one side of the app. */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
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
        _id: import("convex/values").GenericId<"notifications">;
        kind: string;
        title: string;
        body: string;
        href: string;
        orderId: import("convex/values").GenericId<"orders"> | null;
        read: boolean;
        readAt: number | null;
        createdAt: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** Badge count, capped at 99 ("99+" on the client when it's 99). */
export declare const unreadCount: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
}, Promise<number>>;
export declare const markRead: import("convex/server").RegisteredMutation<"public", {
    notificationId: import("convex/values").GenericId<"notifications">;
}, Promise<void>>;
export declare const markAllRead: import("convex/server").RegisteredMutation<"public", {
    side: "farm" | "shop";
}, Promise<void>>;
/** Saves this phone's Expo push token for the signed-in person. */
export declare const registerPushToken: import("convex/server").RegisteredMutation<"public", {
    platform: "ios" | "android";
    token: string;
}, Promise<void>>;
/** On sign-out or when push is turned off on the phone. */
export declare const removePushToken: import("convex/server").RegisteredMutation<"public", {
    token: string;
}, Promise<void>>;
/** W-48 / M-88 / F-75: every alert type with its push, SMS and email switches. */
export declare const preferences: import("convex/server").RegisteredQuery<"public", {
    side: "farm" | "shop";
}, Promise<{
    side: "farm" | "shop";
    channels: import("./lib/alerts").Channel[];
    hasEmail: boolean;
    alerts: {
        alert: string;
        title: string;
        description: string;
        locked: boolean;
        smsAvailable: boolean;
        push: boolean;
        sms: boolean;
        email: boolean;
    }[];
} | null>>;
/** Turns one channel (or, with no channel, every channel) of an alert type on or off. */
export declare const setPreference: import("convex/server").RegisteredMutation<"public", {
    channel?: "email" | "push" | "sms" | undefined;
    side: "farm" | "shop";
    alert: string;
    on: boolean;
}, Promise<void>>;
