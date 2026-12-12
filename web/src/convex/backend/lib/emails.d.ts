export type Email = {
    to: string;
    subject: string;
    html: string;
    text: string;
};
/** The default website. Links use env WEBSITE_URL when it's set. */
export declare const SITE_URL = "https://farmkeke.com";
/** The website links point to: env WEBSITE_URL, or https://farmkeke.com. */
export declare function siteUrl(): string;
/**
 * The logo at the top of every email. env EMAIL_ASSETS_URL (a folder that
 * holds wordmark.png) wins; otherwise this deployment's own
 * GET /email/wordmark.png route (convex/http.ts).
 */
export declare function wordmarkUrl(): string;
/** Farm emails' button: a page that opens the Farmkeke app (GET /open-app). */
export declare function openAppUrl(): string;
/** Kobo to a naira label: 1270000 -> "₦12,700", 450050 -> "₦4,500.50". */
export declare function naira(kobo: number): string;
/** Escape text for HTML (body and attributes). */
export declare function esc(value: unknown): string;
/**
 * A timestamp (ms) as Nigerian time, for example "Sun 18 Oct, 10:41".
 * Nigeria is UTC+1 all year (no daylight saving), so no Intl time zone data
 * is needed. Pass { time: false } for just "Sun 18 Oct".
 */
export declare function lagosTime(ms: number, opts?: {
    time?: boolean;
}): string;
export declare const links: {
    shop: () => string;
    account: () => string;
    notifications: () => string;
    signIn: () => string;
    forgotPassword: () => string;
    help: () => string;
    contact: () => string;
    findOrder: () => string;
    product: (listingId: string) => string;
    linkGuestOrders: (token: string) => string;
    order: (orderId: string) => string;
    pay: (token: string) => string;
    chat: (orderId: string) => string;
    review: (orderId: string) => string;
    refund: (orderId: string) => string;
    dispute: (orderId: string) => string;
    reportProblem: (orderId: string) => string;
    resetPassword: (email: string, code: string) => string;
    openApp: () => string;
};
export type OrderItem = {
    name: string;
    quantity: number;
    /** Unit label, e.g. "basket" or "crate of 30". Optional. */
    unit?: string;
    /** Line total in kobo (price × quantity). */
    totalKobo: number;
};
export type PickupPoint = {
    name: string;
    address: string;
    /** "farm": pickup is at the farm itself (the default since pickup points went away). */
    kind?: "farm" | "point";
    /** Opening hours as display lines, e.g. ["Mon – Sat, 8am – 7pm"]. */
    hours: string[];
    phone?: string;
};
export declare function welcomeEmail(p: {
    to: string;
    name?: string;
}): Email;
export declare function passwordResetEmail(to: string, link: string): Email;
/** Audit SEC-06: the code a guest enters to send their delivery order to the farm. */
export declare function orderCodeEmail(to: string, code: string, reference: string): Email;
export type ConfirmedOrder = {
    orderId: string;
    /** Order number, e.g. "FK-10234" */
    number: string;
    farmName: string;
    items: OrderItem[];
    itemsKobo: number;
    /** Delivery fee for this farm's order. 0 or omitted for pickup. */
    deliveryFeeKobo?: number;
    /** Any other fee the shopper pays on this order. Omit if none. */
    serviceFeeKobo?: number;
    totalKobo: number;
    /** Delivery window for this order if it differs per farm. */
    window?: string;
};
export declare function orderConfirmationEmail(p: {
    to: string;
    name?: string;
    /** True when checked out without an account. */
    isGuest: boolean;
    /** Phone given at checkout (shown to guests for Find my order). */
    phone?: string;
    orders: ConfirmedOrder[];
    /** Everything paid in this checkout. */
    totalKobo: number;
    fulfilment: "delivery" | "pickup";
    /** For delivery: the address line and the default delivery window. */
    delivery?: {
        address: string;
        window?: string;
    };
    /** For pickup through a pickup point (older orders). Without it, pickup is at each farm. */
    pickupPoint?: {
        name: string;
        address: string;
    };
    /** This is the bill being paid, after the farms accepted (every order since 17 Nov 2026). */
    paidBill?: boolean;
}): Email;
type OrderRef = {
    to: string;
    name?: string;
    orderId: string;
    /** Order number, e.g. "FK-10234" */
    number: string;
    farmName: string;
};
export declare function orderAcceptedEmail(p: OrderRef & {
    fulfilment: "delivery" | "pickup";
    /** Delivery window label, e.g. "Sun 18 Oct, 9am – 12pm". */
    window?: string;
    /** Pickup point name, for pickup orders through a point (older orders). */
    pickupPointName?: string;
    /** Delivery placed before payment: the bill comes next. */
    unpaid?: boolean;
}): Email;
export declare function outForDeliveryEmail(p: OrderRef & {
    /** When it should arrive, e.g. "today, 12pm – 3pm". */
    window: string;
    address?: string;
    riderName?: string;
}): Email;
export declare function readyForPickupEmail(p: OrderRef & {
    pickupCode: string;
    pickupPoint: PickupPoint;
    /** Last day to collect, e.g. "Fri 23 Oct". */
    collectBy: string;
    /** Days the point holds the order. PRD: 3. */
    collectWithinDays?: number;
}): Email;
export declare function orderDeliveredEmail(p: OrderRef & {
    /** "delivered" for delivery orders, "collected" for pickup. */
    how: "delivered" | "collected";
    /** When the order closes, e.g. "Tue 18 Nov, 4:30pm" (a day after delivery). */
    reportBy?: string;
    isGuest?: boolean;
    /** Held payment: Farmkeke pays the farm once the shopper confirms (no fixed report window). */
    held?: boolean;
}): Email;
export declare function farmDidNotAcceptEmail(p: OrderRef & {
    refundKobo: number;
    /** "declined" if the farm said no, "timeout" if 24 hours passed. */
    why: "declined" | "timeout";
    /** How they paid, e.g. "card ending 4081" or "bank account". Optional. */
    paymentMethod?: string;
    /** Not paid yet (every order since the Paystack split): nothing to refund. */
    unpaid?: boolean;
}): Email;
export declare function problemReportReceivedEmail(p: OrderRef & {
    /** Case number, e.g. "DSP-2041" */
    caseNumber: string;
    /** Plain label, e.g. "Damaged or spoiled · 1 basket" */
    problem: string;
    /** When the farm must reply by, e.g. "Sun 18 Oct, 23:20" (12 hours). */
    farmReplyBy: string;
}): Email;
export declare function problemDecisionEmail(p: OrderRef & {
    caseNumber: string;
    /**
     * Map from admin/disputes:resolve `outcome`:
     * "refunded" -> "full_refund", "split" -> "part_refund", "released" -> "no_refund".
     */
    outcome: "full_refund" | "part_refund" | "no_refund";
    /** Why, in plain words from Farmkeke support. */
    reason: string;
    /** Refund to the shopper (full or part), sent by Farmkeke. */
    refundKobo?: number;
    /** Delivery fee on the order (not refunded on a part refund). */
    deliveryFeeKobo?: number;
}): Email;
export declare function refundSentEmail(p: OrderRef & {
    amountKobo: number;
    /** "full" or "part". A part refund leaves out the delivery fee. */
    kind: "full" | "part";
    /** Where it's going, e.g. "card ending 4081" or "bank account". */
    method: string;
    /** Refund reference, e.g. "RF-58213". Optional. */
    reference?: string;
    deliveryFeeKobo?: number;
}): Email;
/** "09:00" -> "9am", "12:30" -> "12:30pm". */
export declare function clockLabel(hhmm: string): string;
/** A delivery window { day: "2026-10-18", from: "09:00", to: "12:00" } -> "Sun 18 Oct, 9am – 12pm". */
export declare function windowLabel(w: {
    day: string;
    from: string;
    to: string;
}): string;
/** Opening hours as display lines, one per day: ["Mon, 8am – 7pm", …]. */
export declare function hoursLines(hours: {
    day: number;
    opens: string;
    closes: string;
}[]): string[];
export declare function orderPreparingEmail(p: OrderRef & {
    fulfilment: "delivery" | "pickup";
    window?: string;
    pickupPointName?: string;
    isGuest?: boolean;
    unpaid?: boolean;
}): Email;
export declare function orderCancelledEmail(p: OrderRef & {
    refundKobo: number;
    deliveryFeeKobo?: number;
    paymentMethod?: string;
    unpaid?: boolean;
}): Email;
export type BillOrder = {
    orderId: string;
    number: string;
    farmName: string;
    items: OrderItem[];
    itemsKobo: number;
    deliveryFeeKobo: number;
};
export declare function orderReceivedEmail(p: {
    to: string;
    name?: string;
    orders: BillOrder[];
    address: string;
    isGuest: boolean;
    /** Pickup orders are billed as soon as the farm accepts (no delivery to price). */
    pickup?: boolean;
}): Email;
export declare function billEmail(p: {
    to: string;
    name?: string;
    orders: BillOrder[];
    totalKobo: number;
    deliveryFeeKobo: number;
    /** "Tue 20 Oct, 9:15pm" */
    payBy: string;
    link: string;
    reminder?: boolean;
}): Email;
export declare function billExpiredEmail(p: {
    to: string;
    name?: string;
    numbers: string[];
}): Email;
export declare function pickupReminderEmail(p: OrderRef & {
    pickupCode: string;
    pickupPoint: PickupPoint;
    collectBy: string;
}): Email;
export declare function pickupWindowEndedEmail(p: OrderRef & {
    pointName: string;
    atFarm?: boolean;
}): Email;
export declare function reviewReminderEmail(p: OrderRef & {
    isGuest?: boolean;
}): Email;
export declare function chatMessageEmail(p: OrderRef & {
    preview: string;
    isGuest?: boolean;
}): Email;
export declare function disputeMessageEmail(p: OrderRef & {
    caseNumber: string;
    from: string;
    preview: string;
    isGuest?: boolean;
}): Email;
export declare function supportReplyEmail(p: {
    to: string;
    name?: string;
    /** "SUP-1001" */
    ticketNumber?: string;
    preview: string;
    /** The order the conversation is about, if any. */
    order?: {
        orderId: string;
        number: string;
    };
    isGuest?: boolean;
}): Email;
/** W-42d: after changing the password, or after a reset link was used. */
export declare function passwordChangedEmail(p: {
    to: string;
    name?: string;
    how: "changed" | "reset";
    at: string;
}): Email;
/** Sent to the OLD address when the sign-in email changes. */
export declare function emailChangedNoticeEmail(p: {
    to: string;
    name?: string;
    newEmail: string;
    at: string;
}): Email;
/** Sent to the NEW address when the sign-in email changes. */
export declare function emailChangedConfirmEmail(p: {
    to: string;
    name?: string;
    oldEmail: string;
}): Email;
/** M-95 / W-49: deleted now, or waiting for orders in progress to finish. */
export declare function accountDeletionEmail(p: {
    to: string;
    name?: string;
} & ({
    status: "deleted";
} | {
    status: "waiting";
    orders: number;
})): Email;
/** After a guest's orders are added to their account (W-44). */
export declare function guestOrdersAddedEmail(p: {
    to: string;
    name?: string;
    numbers: string[];
    total: number;
}): Email;
/**
 * W-42 / W-44: guest orders placed with this email on another device. The
 * link proves the address is the shopper's before the orders are added.
 */
export declare function guestOrdersConfirmEmail(p: {
    to: string;
    name?: string;
    total: number;
    link: string;
}): Email;
export declare function backInStockEmail(p: {
    to: string;
    name?: string;
    listingId: string;
    listingName: string;
    farmName: string;
    priceKobo?: number;
    unit?: string;
}): Email;
type FarmRef = {
    to: string;
    name?: string;
    farmName: string;
};
export declare function applicationReceivedEmail(p: {
    to: string;
    name?: string;
    reference: string;
    decisionBy: string;
}): Email;
export declare function applicationApprovedEmail(p: {
    to: string;
    name?: string;
    farmName: string;
}): Email;
export declare function applicationRejectedEmail(p: {
    to: string;
    name?: string;
    reference?: string;
    reason: string;
    note?: string;
    /** "Mon 2 Nov"; omit when they can apply again now. */
    reapplyFrom?: string;
}): Email;
export declare function applicationMoreInfoEmail(p: {
    to: string;
    name?: string;
    reference?: string;
    sections: string[];
    note: string;
}): Email;
export declare function farmNewOrderEmail(p: FarmRef & {
    number: string;
    items: OrderItem[];
    itemsKobo: number;
    fulfilment: "delivery" | "pickup";
    /** "Mon 19 Oct, 14:30" */
    acceptBy: string;
    hours: number;
    /** Delivery orders arrive unpaid: the shopper pays once the delivery is priced. */
    unpaid?: boolean;
}): Email;
export declare function farmDeadlineEmail(p: FarmRef & {
    number: string;
    acceptBy: string;
    hoursLeft: number;
}): Email;
export declare function farmDeadlineExtendedEmail(p: FarmRef & {
    number: string;
    acceptBy: string;
    hours?: number;
}): Email;
export declare function farmOrderEndedEmail(p: FarmRef & {
    number: string;
    why: "cancelled" | "expired";
    reason?: string;
}): Email;
export declare function farmRiderAssignedEmail(p: FarmRef & {
    number: string;
    riderName: string;
    riderPhone: string;
    collectAt?: string;
    changed?: boolean;
}): Email;
export declare function farmProblemReportedEmail(p: FarmRef & {
    number: string;
    caseNumber: string;
    problem: string;
    note?: string;
    replyBy: string;
    replyHours: number;
}): Email;
export declare function farmReplyReminderEmail(p: FarmRef & {
    number: string;
    caseNumber: string;
    replyBy: string;
    overdue: boolean;
    hoursLeft?: number;
}): Email;
export declare function farmProblemDecisionEmail(p: FarmRef & {
    number: string;
    caseNumber: string;
    outcome: "full_refund" | "part_refund" | "no_refund";
    reason: string;
    refundKobo?: number;
    /** What the farm owes back for the refund (it had already been paid), taken off its next payout */
    farmDebtKobo?: number;
}): Email;
export declare function farmMessageEmail(p: FarmRef & {
    kind: "chat" | "dispute" | "support";
    from: string;
    preview: string;
    number?: string;
    caseNumber?: string;
}): Email;
export declare function farmPayoutAccountChangedEmail(p: FarmRef & {
    bank: string;
    accountName?: string;
    at: string;
}): Email;
export declare function farmListingEmail(p: FarmRef & {
    listingName: string;
    outcome: "approved" | "sent_back" | "unpublished";
    reason?: string;
}): Email;
export declare function farmLowStockEmail(p: FarmRef & {
    listingName: string;
    unit: string;
    stock: number;
}): Email;
export declare function farmReviewEmail(p: FarmRef & {
    number: string;
    rating: number;
    comment?: string;
    reviewer?: string;
}): Email;
export declare const adminLinks: {
    home: () => string;
    signIn: () => string;
    forgotPassword: () => string;
    application: (memberId: string) => string;
    setPassword: (email: string, code: string) => string;
};
export declare function staffCodeEmail(p: {
    to: string;
    name?: string;
    code: string;
    purpose: "confirm" | "signin";
    minutes: number;
}): Email;
export declare function staffPasswordLinkEmail(p: {
    to: string;
    name?: string;
    link: string;
    invite: boolean;
    minutes: number;
}): Email;
export declare function staffApplicationReceivedEmail(p: {
    to: string;
    name?: string;
    jobTitle: string;
}): Email;
export declare function staffNewApplicationEmail(p: {
    to: string;
    name?: string;
    memberId: string;
    applicant: string;
    applicantEmail: string;
    jobTitle: string;
    note?: string;
    updated?: boolean;
}): Email;
export declare function staffApprovedEmail(p: {
    to: string;
    name?: string;
    role: string;
    roleDescription: string;
    can: string[];
}): Email;
export declare function staffRejectedEmail(p: {
    to: string;
    name?: string;
    reason: string;
}): Email;
export declare function staffMoreInfoEmail(p: {
    to: string;
    name?: string;
    message: string;
}): Email;
export declare function staffRoleChangedEmail(p: {
    to: string;
    name?: string;
    from: string;
    role: string;
    roleDescription: string;
    reason: string;
}): Email;
export declare function staffAccessEmail(p: {
    to: string;
    name?: string;
    removed: boolean;
    reason: string;
    role?: string;
}): Email;
export {};
