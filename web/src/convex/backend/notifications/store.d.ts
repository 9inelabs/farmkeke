import type { Id } from "../_generated/dataModel";
import { type Email } from "../lib/emails";
/** Message emails: at most one per thread in this window. */
export declare const MESSAGE_EMAIL_WINDOW_MS: number;
export declare const create: import("convex/server").RegisteredMutation<"internal", {
    orderId?: import("convex/values").GenericId<"orders"> | undefined;
    smsTo?: string | undefined;
    userId: import("convex/values").GenericId<"users">;
    kind: string;
    title: string;
    side: "farm" | "shop";
    body: string;
    href: string;
}, Promise<Id<"notifications">>>;
export declare const logSms: import("convex/server").RegisteredMutation<"internal", {
    userId?: import("convex/values").GenericId<"users"> | undefined;
    kind?: "code" | "notification" | "test" | undefined;
    provider?: string | undefined;
    channel?: "sms" | "voice" | undefined;
    notificationId?: import("convex/values").GenericId<"notifications"> | undefined;
    providerReference?: string | undefined;
    error?: string | undefined;
    to: string;
    status: "failed" | "sent" | "recorded";
    body: string;
}, Promise<void>>;
/** Expo said these tokens are no longer registered: forget them. */
export declare const dropTokens: import("convex/server").RegisteredMutation<"internal", {
    tokens: string[];
}, Promise<void>>;
/** Forgets phones whose sign-in has ended (checked again, in case it signed back in). */
export declare const dropStaleTokens: import("convex/server").RegisteredMutation<"internal", {
    ids: import("convex/values").GenericId<"pushTokens">[];
}, Promise<void>>;
/** Marks a batch of unread notifications read, and continues until none are left. */
export declare const markAllReadBatch: import("convex/server").RegisteredMutation<"internal", {
    userId: import("convex/values").GenericId<"users">;
    side: "farm" | "shop";
}, Promise<number>>;
/** What to send for one notification, after the preferences are applied. */
export declare const plan: import("convex/server").RegisteredQuery<"internal", {
    notificationId: import("convex/values").GenericId<"notifications">;
}, Promise<{
    push: {
        to: string;
        title: string;
        body: string;
        sound: "default";
        priority: "high";
        channelId: string;
        data: {
            href: string;
            kind: string;
            notificationId: string;
            side: "farm" | "shop";
        };
    }[];
    sms: {
        to: string;
        body: string;
        userId: import("convex/values").GenericId<"users">;
        notificationId: import("convex/values").GenericId<"notifications">;
    } | null;
    email: Email | null;
    emailThrottleKey: string | undefined;
    staleTokenIds: Id<"pushTokens">[];
} | null>>;
/**
 * Claims a once-per-window slot (message emails, low-stock alerts). Returns
 * false when the key was used within the window. A mutation, so two
 * deliveries can't both win.
 */
export declare const claimEmailSlot: import("convex/server").RegisteredMutation<"internal", {
    key: string;
    windowMs: number;
}, Promise<boolean>>;
/** Cron: forgets throttle rows older than two days, a batch at a time. */
export declare const pruneThrottles: import("convex/server").RegisteredMutation<"internal", {}, Promise<{
    deleted: number;
}>>;
