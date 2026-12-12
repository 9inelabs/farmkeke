export declare const PERMISSIONS: readonly [{
    readonly key: "dashboard.view";
    readonly group: "Overview";
    readonly label: "See the dashboard";
    readonly description: "Today's orders, sales and queues.";
}, {
    readonly key: "audit.view";
    readonly group: "Overview";
    readonly label: "See the audit log";
    readonly description: "Every sensitive action staff have taken.";
}, {
    readonly key: "staff.view";
    readonly group: "Staff";
    readonly label: "See staff and applications";
    readonly description: "Who works on the portal and their roles.";
}, {
    readonly key: "staff.manage";
    readonly group: "Staff";
    readonly label: "Approve staff and change roles";
    readonly description: "Approve or reject applications, change roles, remove access.";
}, {
    readonly key: "roles.manage";
    readonly group: "Staff";
    readonly label: "Create and edit roles";
    readonly description: "Decide what each role can do.";
}, {
    readonly key: "customers.view";
    readonly group: "Customers";
    readonly label: "See customers";
    readonly description: "Shopper accounts, their orders and deletions.";
}, {
    readonly key: "customers.manage";
    readonly group: "Customers";
    readonly label: "Block and unblock customers";
    readonly description: "Stop an account from signing in or ordering.";
}, {
    readonly key: "farmers.view";
    readonly group: "Farmers";
    readonly label: "See farmers and applications";
    readonly description: "Farm profiles, documents and requests.";
}, {
    readonly key: "farmers.approve";
    readonly group: "Farmers";
    readonly label: "Decide farmer applications";
    readonly description: "Approve, reject or ask for more information.";
}, {
    readonly key: "farmers.manage";
    readonly group: "Farmers";
    readonly label: "Manage farms";
    readonly description: "Suspend, mark trusted, edit details, review documents.";
}, {
    readonly key: "listings.view";
    readonly group: "Products";
    readonly label: "See products";
    readonly description: "Every listing and the review queue.";
}, {
    readonly key: "listings.review";
    readonly group: "Products";
    readonly label: "Review products";
    readonly description: "Approve, send back or unpublish listings.";
}, {
    readonly key: "catalog.manage";
    readonly group: "Products";
    readonly label: "Manage categories and units";
    readonly description: "Create, rename, reorder and hide.";
}, {
    readonly key: "content.manage";
    readonly group: "Products";
    readonly label: "Manage home banners and site photos";
    readonly description: "The featured banners on the app's Home, and the photos on the website's sign-in and sign-up pages.";
}, {
    readonly key: "areas.manage";
    readonly group: "Operations";
    readonly label: "Manage areas and pickup points";
    readonly description: "Service areas, pickup points and their hours.";
}, {
    readonly key: "fees.manage";
    readonly group: "Operations";
    readonly label: "Set delivery fees and order rules";
    readonly description: "Fees per area and platform time limits.";
}, {
    readonly key: "riders.view";
    readonly group: "Operations";
    readonly label: "See riders";
    readonly description: "Rider profiles and documents.";
}, {
    readonly key: "riders.manage";
    readonly group: "Operations";
    readonly label: "Manage riders";
    readonly description: "Add riders, review profiles, activate or suspend.";
}, {
    readonly key: "dispatch.manage";
    readonly group: "Operations";
    readonly label: "Dispatch riders";
    readonly description: "Assign riders and record delivery steps.";
}, {
    readonly key: "orders.view";
    readonly group: "Operations";
    readonly label: "See orders";
    readonly description: "Every order, its history and notes.";
}, {
    readonly key: "orders.manage";
    readonly group: "Operations";
    readonly label: "Change orders";
    readonly description: "Cancel, extend deadlines, reassign riders.";
}, {
    readonly key: "disputes.view";
    readonly group: "Customer care";
    readonly label: "See problem reports";
    readonly description: "Disputes and their messages.";
}, {
    readonly key: "disputes.manage";
    readonly group: "Customer care";
    readonly label: "Handle problem reports";
    readonly description: "Assign, add notes, message both sides. Gets problem alerts.";
}, {
    readonly key: "disputes.decide";
    readonly group: "Customer care";
    readonly label: "Decide problem reports";
    readonly description: "Full refund, part refund or no refund, and whether the farm pays its part back.";
}, {
    readonly key: "support.view";
    readonly group: "Customer care";
    readonly label: "See the support inbox";
    readonly description: "Messages from the contact form and the app, and reports of messages, reviews and people.";
}, {
    readonly key: "support.manage";
    readonly group: "Customer care";
    readonly label: "Reply to support messages";
    readonly description: "Reply, assign and resolve. Handle reports: remove messages, hide reviews.";
}, {
    readonly key: "chat.view";
    readonly group: "Customer care";
    readonly label: "Read order chats";
    readonly description: "Messages between shoppers and farms.";
}, {
    readonly key: "messages.send";
    readonly group: "Customer care";
    readonly label: "Send messages";
    readonly description: "Notifications to every shopper, every farmer or one person, in the app and by push.";
}, {
    readonly key: "money.view";
    readonly group: "Money";
    readonly label: "See money";
    readonly description: "Payments, money held for farms, payouts, refunds, farm debts and reconciliation.";
}, {
    readonly key: "money.manage";
    readonly group: "Money";
    readonly label: "Move money";
    readonly description: "Retry refunds, forgive farm debts, fix mismatches.";
}, {
    readonly key: "payouts.release";
    readonly group: "Money";
    readonly label: "Pay farms";
    readonly description: "Confirm deliveries by phone and release held money to farms' bank accounts.";
}, {
    readonly key: "commission.manage";
    readonly group: "Money";
    readonly label: "Set the commission";
    readonly description: "Farmkeke's share of each order.";
}, {
    readonly key: "platform.manage";
    readonly group: "Platform";
    readonly label: "Maintenance and app status";
    readonly description: "Turn maintenance on or off, app versions and store links.";
}];
export type Permission = (typeof PERMISSIONS)[number]["key"];
export declare const ALL_PERMISSIONS: Permission[];
export declare const isPermission: (key: string) => key is Permission;
/** The roles the portal starts with. The Founder role can't be edited. */
export declare const BUILT_IN_ROLES: {
    key: string;
    name: string;
    description: string;
    permissions: Permission[];
}[];
/** Legacy users.staffRole values (before the portal) and the role each becomes. */
export declare const LEGACY_ROLE_MAP: {
    readonly super_admin: "admin";
    readonly operations: "operations";
    readonly finance: "finance";
    readonly support: "support";
};
