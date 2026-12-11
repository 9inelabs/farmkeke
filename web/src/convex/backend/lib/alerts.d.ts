import type { Doc } from "../_generated/dataModel";
export type Side = "shop" | "farm";
export type Channel = "push" | "sms" | "email";
export declare const CHANNELS: Channel[];
type Alert = {
    alert: string;
    title: string;
    description: string;
    locked?: boolean;
    /** Not shown in the preference lists (W-48, M-87, F-75) and can't be changed. */
    hidden?: boolean;
    defaults: Record<Channel, boolean>;
    kinds: string[];
};
/** The alert types people can see and change. */
export declare const alertsFor: (side: Side) => Alert[];
export declare const findAlert: (side: Side, alert: string) => Alert | null;
export declare const alertOfKind: (side: Side, kind: string) => Alert;
/**
 * Whether a channel is on: a row for this alert and channel wins, then a row
 * for the whole alert, then the default. Locked alerts are always on.
 */
export declare function channelOn(prefs: Doc<"notificationPrefs">[], a: Alert, side: Side, channel: Channel): boolean;
/** The W-48 / F-75 list for one side. */
export declare function preferenceRows(prefs: Doc<"notificationPrefs">[], side: Side): {
    alert: string;
    title: string;
    description: string;
    locked: boolean;
    smsAvailable: boolean;
    push: boolean;
    sms: boolean;
    email: boolean;
}[];
/**
 * The only events that send a text message (owner's cost decisions, 21 Oct
 * and 22 Nov 2026). Everything else goes by email, in-app notification and
 * push. Keep this list short: every text costs money (Termii).
 *  - shop: the bill with its pay link (a guest with no email gets it only by text)
 *  - farm: payout bank account changed (a safety alert against account takeover)
 * Phone sign-up and forgot-PIN codes are texted too, from phoneAuth.ts, not here.
 * Ready for pickup, application received/approved and new orders are push,
 * in-app (and email where they email) only since 22 Nov 2026.
 */
export declare const SMS_KINDS: Record<Side, ReadonlySet<string>>;
export declare const textsFor: (side: string, kind: string) => boolean;
/**
 * Texting events go out unless the person explicitly switched SMS off for that
 * alert (locked money/application alerts can't be switched off).
 */
export declare function smsWanted(prefs: Doc<"notificationPrefs">[], a: Alert, side: Side): boolean;
export {};
