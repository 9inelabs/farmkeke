export declare const send: import("convex/server").RegisteredAction<"internal", {
    notificationId: import("convex/values").GenericId<"notifications">;
}, Promise<null>>;
export declare const retryPush: import("convex/server").RegisteredAction<"internal", {
    messages: {
        to: string;
        title: string;
        body: string;
        sound: "default";
        priority: "high";
        channelId: string;
        data: {
            kind: string;
            side: string;
            href: string;
            notificationId: string;
        };
    }[];
    attempt: number;
}, Promise<null>>;
/** Reads Expo's receipts and forgets tokens for uninstalled apps. */
export declare const receipts: import("convex/server").RegisteredAction<"internal", {
    tickets: {
        id: string;
        token: string;
    }[];
}, Promise<null>>;
/** Welcome email, scheduled by the password provider after sign-up. */
export declare const welcome: import("convex/server").RegisteredAction<"internal", {
    userId: import("convex/values").GenericId<"users">;
}, Promise<null>>;
/**
 * Account security emails (both the app and the website). Always sent,
 * whatever the notification preferences. Scheduled by account.ts,
 * accountsInternal.ts, lib/passwordProvider.ts and orders/consumer.ts, so a
 * failed email never fails the change itself.
 */
export declare const accountEmail: import("convex/server").RegisteredAction<"internal", {
    email: {
        userId: import("convex/values").GenericId<"users">;
        kind: "password_changed";
        how: "changed" | "reset";
    } | {
        userId: import("convex/values").GenericId<"users">;
        kind: "email_changed";
        newEmail: string;
        oldEmail: string;
    } | {
        name?: string | undefined;
        to: string;
        orders: number;
        kind: "deletion_waiting";
    } | {
        name?: string | undefined;
        to: string;
        kind: "deletion_done";
    } | {
        userId: import("convex/values").GenericId<"users">;
        kind: "guest_orders_added";
        total: number;
        numbers: string[];
    } | {
        userId: import("convex/values").GenericId<"users">;
        kind: "guest_orders_confirm";
        token: string;
        total: number;
    };
}, Promise<null>>;
/**
 * Sends one test text through Termii and logs it. Internal: run it from the
 * Convex dashboard or `npx convex run notifications/deliver:testSms '{"to":"0803..."}'`.
 */
export declare const testSms: import("convex/server").RegisteredAction<"internal", {
    body?: string | undefined;
    to: string;
}, Promise<{
    status: "sent";
    reference: string | undefined;
} | {
    status: "failed";
    error: string;
} | {
    status: "not_configured";
}>>;
