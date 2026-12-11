import type { Doc } from "../_generated/dataModel";
type Side = "shop" | "farm";
type Link = Doc<"broadcasts">["link"];
/** The in-app route the notification opens. */
export declare function hrefFor(side: Side, link: Link): string;
/** "Who it reaches": how many people, and how many have push alerts on a phone. */
export declare const reach: import("convex/server").RegisteredQuery<"public", {
    contact?: string | undefined;
    side: "farm" | "shop" | "both";
    audience: "everyone" | "one";
}, Promise<{
    people: number;
    withPush: number;
    capped: boolean;
    person: null;
} | {
    people: number;
    withPush: number;
    capped: boolean;
    person: {
        name: string | null;
        phone: string | null;
        email: string | null;
    };
}>>;
/** Send now, or at `sendAt` (up to 30 days ahead). */
export declare const send: import("convex/server").RegisteredMutation<"public", {
    contact?: string | undefined;
    sendAt?: number | undefined;
    kind: "update" | "offer";
    title: string;
    side: "farm" | "shop" | "both";
    body: string;
    link: {
        id?: string | undefined;
        to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
    };
    audience: "everyone" | "one";
}, Promise<{
    broadcastId: import("convex/values").GenericId<"broadcasts">;
    scheduled: boolean;
}>>;
/** "Send a test to my phone": to the staff member's own account only. */
export declare const sendTest: import("convex/server").RegisteredMutation<"public", {
    contact?: string | undefined;
    kind: "update" | "offer";
    title: string;
    side: "farm" | "shop" | "both";
    body: string;
    link: {
        id?: string | undefined;
        to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
    };
    audience: "everyone" | "one";
}, Promise<null>>;
/** Delivers one batch, then schedules the next (shoppers, then farmers). */
export declare const deliverBatch: import("convex/server").RegisteredMutation<"internal", {
    broadcastId: import("convex/values").GenericId<"broadcasts">;
    cursor: string | null;
    phase: "farm" | "shop";
}, Promise<null>>;
/** A scheduled message that hasn't gone yet. */
export declare const cancel: import("convex/server").RegisteredMutation<"public", {
    broadcastId: import("convex/values").GenericId<"broadcasts">;
}, Promise<null>>;
/**
 * Takes a sent message out of everyone's Notifications. Push alerts already
 * shown on phones can't be taken back.
 */
export declare const withdraw: import("convex/server").RegisteredMutation<"public", {
    broadcastId: import("convex/values").GenericId<"broadcasts">;
}, Promise<null>>;
export declare const removeBatch: import("convex/server").RegisteredMutation<"internal", {
    broadcastId: import("convex/values").GenericId<"broadcasts">;
}, Promise<null>>;
/** Newest first; "scheduled" for the ones still to go. */
export declare const list: import("convex/server").RegisteredQuery<"public", {
    status?: "scheduled" | undefined;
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
        _id: import("convex/values").GenericId<"broadcasts">;
        side: "farm" | "shop" | "both";
        audience: "everyone" | "one";
        recipient: string | null;
        kind: "update" | "offer";
        title: string;
        body: string;
        link: {
            id?: string | undefined;
            to: "farm" | "listings" | "message" | "home" | "orders" | "product" | "category" | "dashboard" | "sales" | "earnings";
        };
        status: "cancelled" | "sending" | "sent" | "scheduled" | "withdrawn";
        sendAt: number;
        sentAt: number | null;
        sentBy: string;
        recipients: number;
    }[];
    isDone: boolean;
    continueCursor: import("convex/server").Cursor;
    splitCursor?: import("convex/server").Cursor | null;
    pageStatus?: "SplitRecommended" | "SplitRequired" | null;
}>>;
/** People who opened it in the app (counted up to 5,000). */
export declare const opened: import("convex/server").RegisteredQuery<"public", {
    broadcastId: import("convex/values").GenericId<"broadcasts">;
}, Promise<{
    count: number;
    capped: boolean;
}>>;
export {};
