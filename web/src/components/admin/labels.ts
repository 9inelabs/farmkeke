// Plain-English names for audit log actions (convex writeAudit calls).
const ACTIONS: Record<string, string> = {
  "staff.createFounder": "Founder account created",
  "staff.approve": "Approved",
  "staff.reject": "Rejected",
  "staff.requestInfo": "Asked for more information",
  "staff.changeRole": "Role changed",
  "staff.deactivate": "Access removed",
  "staff.reactivate": "Access given back",
  "staff.bootstrap": "First admin created",
  "staff.setRole": "Role set",
  "staff.setRoleFromCli": "Role set from the CLI",
  "role.create": "Role created",
  "role.update": "Role edited",
  "role.delete": "Role deleted",
  "platform.setAppStatus": "App status changed",
  "farmerApplication.approve": "Farmer approved",
  "farmerApplication.requestMoreInfo": "Asked the farmer for more",
  "farmerApplication.reject": "Farmer application rejected",
  "farm.suspend": "Farm suspended",
  "farm.reactivate": "Farm reactivated",
  "farm.trust": "Marked trusted",
  "farm.untrust": "No longer trusted",
  "farm.updateDetails": "Farm details edited",
  "farmerDocument.approved": "Document approved",
  "farmerDocument.rejected": "New document photo asked for",
  "farmerDocument.expired": "Document marked expired",
  "listing.approved": "Product approved",
  "listing.sent_back": "Product sent back",
  "listing.unpublished": "Product taken down",
  "category.create": "Category created",
  "category.update": "Category edited",
  "category.subtypes": "Category types edited",
  "category.reorder": "Categories reordered",
  "unit.create": "Unit created",
  "unit.update": "Unit edited",
  "banner.create": "Banner created",
  "banner.update": "Banner edited",
  "banner.reorder": "Banners reordered",
  "banner.delete": "Banner deleted",
  "sitePhoto.set": "Site photo changed",
  "sitePhoto.remove": "Site photo removed",
  "serviceArea.create": "Area created",
  "serviceArea.update": "Area edited",
  "pickupPoint.create": "Pickup point created",
  "pickupPoint.update": "Pickup point edited",
  "fees.setCommission": "Commission changed",
  "fees.setRules": "Order rules changed",
  "rider.create": "Rider added",
  "rider.update": "Rider edited",
  "rider.profile": "Rider profile updated",
  "rider.approve": "Rider approved",
  "rider.reject": "Rider not approved",
  "rider.activate": "Rider switched on",
  "rider.deactivate": "Rider switched off",
  "dispatch.assign_rider": "Rider assigned",
  "dispatch.set_delivery_price": "Delivery priced",
  "dispatch.collected_from_farm": "Collected from the farm",
  "dispatch.dropped_at_pickup_point": "Dropped at the pickup point",
  "dispatch.delivered": "Delivered",
  "dispatch.collected_by_consumer": "Collected by the shopper",
  "order.cancel": "Order cancelled",
  "order.extend_deadline": "Farm deadline extended",
  "order.reassign_rider": "Rider changed",
  "consumer.block": "Account blocked",
  "consumer.unblock": "Account unblocked",
  "consumer.signOut": "Signed out everywhere",
  "consumer.passwordReset": "Password reset link sent",
  "dispute.assign": "Problem report assigned",
  "dispute.resolve": "Problem report decided",
  "support.assign": "Support message assigned",
  "support.resolve": "Support message resolved",
  // Older entries, from before the Paystack split
  "ledger.release": "Money released to the farm",
  "ledger.hold": "Money put on hold",
  "ledger.unhold": "Hold lifted",
  "payments.retry_payout": "Payout sent again",
  "farm.forgiveDebt": "Farm debt forgiven",
  "farm.paystackRetry": "Farm set up with Paystack again",
  "payments.retry_refund": "Refund sent again",
  "payments.mismatch_refund": "Mismatched payment refunded",
  "payments.mismatch_dismiss": "Mismatched payment dismissed",
  "payments.resolve_unmatched": "Unmatched payment cleared",
  "payout.release": "Farm paid",
  "payout.retry": "Farm payout sent again",
  "order.confirm_by_phone": "Delivery confirmed by phone",
  "report.remove_message": "Reported message removed",
  "report.hide_review": "Reported review hidden",
  "report.resolve": "Report dealt with",
  "report.dismiss": "Report dismissed",
  "report.restore": "Removed message or review put back",
};

export const LEDGER_KIND: Record<string, string> = {
  hold: "Held for the farm until confirmed",
  farm_share: "Paid to the farm",
  transfer_fee: "Paystack transfer fee (off the farm's payout)",
  commission: "Farmkeke commission",
  delivery_fee: "Delivery fee (Farmkeke)",
  debt_recovered: "Taken off a payout for an earlier refund",
  refund: "Refund to the shopper (from Farmkeke)",
  farm_debt: "The farm owes this back",
};
export const PAYOUT_STATUS: Record<string, [string, string]> = {
  pending: ["b-pend", "Sending"],
  sent: ["b-ok", "Sent"],
  failed: ["b-err", "Failed"],
};
export const REPORT_REASON: Record<string, string> = {
  abuse: "Abusive or threatening",
  inappropriate: "Offensive or inappropriate",
  scam: "Scam or paying outside Farmkeke",
  spam: "Spam",
  blocked: "Blocked, no reason given",
  other: "Something else",
};
export const REPORT_KIND: Record<string, string> = {
  message: "Chat message",
  review: "Review",
  user: "Person",
};
export const REPORT_STATUS: Record<string, [string, string]> = {
  open: ["b-pend", "Open"],
  actioned: ["b-ok", "Action taken"],
  dismissed: ["b-grey", "No action"],
};
export const CONFIRMED_VIA: Record<string, string> = {
  shopper: "Shopper confirmed",
  pickup_code: "Code at the farm",
  staff: "Staff confirmed",
};
export const REFUND_STATUS: Record<string, [string, string]> = {
  queued: ["b-pend", "Queued"],
  sending: ["b-pend", "Sending"],
  processing: ["b-held", "With the bank"],
  processed: ["b-ok", "Refunded"],
  failed: ["b-err", "Failed"],
};

export const DISPUTE_STATUS: Record<string, [string, string]> = {
  open: ["b-pend", "Waiting for the farm"],
  farmer_responded: ["b-pend", "Farm replied"],
  resolved: ["b-ok", "Decided"],
};
export const OUTCOME: Record<string, string> = {
  released: "No refund",
  refunded: "Full refund",
  split: "Part refund",
};

export const ORDER_STATUS: Record<string, [string, string]> = {
  awaiting_verification: ["b-grey", "Guest hasn't confirmed (farm can't see it)"],
  awaiting_payment: ["b-grey", "Awaiting payment"],
  placed: ["b-pend", "Waiting for the farm (not paid)"],
  paid: ["b-pend", "Waiting for the farm"],
  accepted: ["b-held", "Accepted"],
  preparing: ["b-held", "Preparing"],
  ready_for_rider: ["b-pend", "Ready for rider"],
  out_for_delivery: ["b-held", "Out for delivery"],
  with_rider: ["b-held", "On the way to pickup"],
  at_pickup_point: ["b-pend", "At pickup point"],
  ready_for_collection: ["b-pend", "Ready to collect at the farm"],
  delivered: ["b-ok", "Delivered"],
  collected: ["b-ok", "Collected"],
  completed: ["b-ok", "Completed"],
  declined: ["b-err", "Declined by farm"],
  expired: ["b-err", "Expired"],
  cancelled: ["b-err", "Cancelled"],
  disputed: ["b-err", "Problem reported"],
};
export const ESCROW: Record<string, string> = {
  none: "Not paid",
  held: "Paid, farm's share held by Farmkeke",
  released: "Paid, farm paid",
  refunded: "Refunded",
  split: "Paid and split, part refunded",
};
export const STUCK_REASON: Record<string, string> = {
  deadline_passed: "Farm deadline passed",
  // Older orders only (the farm stopped marking "preparing" on 22 Nov 2026)
  not_preparing: "Accepted 2+ days ago, not preparing",
  not_ready: "Paid pickup at the farm, not marked ready to collect",
  no_rider: "Paid, no rider assigned",
  needs_delivery_price: "Accepted, delivery not priced",
  not_collected_from_farm: "Rider hasn't collected",
  delivery_late: "Delivery window passed",
  not_at_pickup_point: "Not at the pickup point after a day",
  not_collected: "Shopper hasn't collected",
  unconfirmed: "Delivered, not confirmed",
};
export const LATE: Record<string, string> = {
  no_rider: "No rider",
  collection_late: "Collection late",
  past_window: "Past delivery window",
  not_at_point: "Not at pickup point",
  not_collected: "Not collected",
};
export const VEHICLE: Record<string, string> = {
  motorbike: "Motorbike",
  tricycle: "Tricycle (keke)",
  car: "Car",
  van: "Van",
  bicycle: "Bicycle",
};
export const ID_TYPE: Record<string, string> = {
  nin: "National ID (NIN)",
  drivers_licence: "Driver's licence",
  voters_card: "Voter's card",
  passport: "International passport",
};
export const RIDER_REVIEW: Record<string, [string, string]> = {
  pending: ["b-pend", "Waiting for review"],
  approved: ["b-ok", "Approved"],
  rejected: ["b-err", "Not approved"],
};
/** "rider_assigned" → "Rider assigned" for order timeline events. */
export const eventLabel = (kind: string) => {
  const map: Record<string, string> = {
    awaiting_verification: "Placed, waiting for the guest to confirm their contact",
    placed: "Placed (not paid yet)",
    paid: "Paid",
    delivery_priced: "Delivery priced",
    bill_sent: "Bill sent to the shopper",
    ready_for_collection: "Ready to collect at the farm",
    accepted: "Accepted by the farm",
    declined: "Declined by the farm",
    preparing: "Preparing",
    ready_for_rider: "Ready for the rider",
    out_for_delivery: "Out for delivery",
    with_rider: "On the way to the pickup point",
    at_pickup_point: "At the pickup point",
    delivered: "Delivered",
    collected: "Collected",
    completed: "Completed",
    expired: "Expired",
    cancelled: "Cancelled",
    disputed: "Problem reported",
    staff_note: "Staff note",
    rider_assigned: "Rider assigned",
    rider_reassigned: "Rider changed",
    deadline_extended: "Farm deadline extended",
    confirmed: "Confirmed it arrived in good condition",
    released: "Farm paid",
  };
  return map[kind] ?? kind.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
};

export const FARM_SIZE: Record<string, string> = {
  under_1: "Under 1 hectare",
  "1_to_5": "1 to 5 hectares",
  "5_to_20": "5 to 20 hectares",
  over_20: "Over 20 hectares",
};
export const FARM_TYPE: Record<string, string> = {
  crops: "Crops",
  livestock: "Livestock",
  poultry: "Poultry",
  fish: "Fish",
  mixed: "Mixed",
};
export const SEASON: Record<string, string> = { all_year: "All year", rainy: "Rainy season", dry: "Dry season" };
export const DOCUMENT_KIND: Record<string, string> = {
  government_id: "Government ID",
  farm_photo: "Farm photo",
  proof_of_address: "Proof of address",
  association_letter: "Association letter",
};
export const SECTION: Record<string, string> = {
  farm: "Farm details",
  produce: "What you grow",
  collection: "Collection details",
  documents: "Documents",
  payout: "Bank account",
};
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** [badge class, label] for each status shown in the portal. */
export const APPLICATION_STATUS: Record<string, [string, string]> = {
  draft: ["b-grey", "Draft"],
  submitted: ["b-pend", "Waiting for review"],
  more_info: ["b-pend", "More information asked"],
  approved: ["b-ok", "Approved"],
  rejected: ["b-err", "Rejected"],
};
export const LISTING_STATUS: Record<string, [string, string]> = {
  draft: ["b-grey", "Draft"],
  under_review: ["b-pend", "Waiting for review"],
  needs_changes: ["b-err", "Needs changes"],
  live: ["b-ok", "Live"],
  paused: ["b-grey", "Paused"],
};
export const DOCUMENT_STATUS: Record<string, [string, string]> = {
  pending: ["b-pend", "Not checked"],
  approved: ["b-ok", "Approved"],
  rejected: ["b-err", "New photo asked for"],
  expired: ["b-grey", "Expired"],
};

/** "staff.changeRole" → "Role changed"; unknown actions are spelled out. */
export function auditLabel(action: string): string {
  if (ACTIONS[action]) return ACTIONS[action];
  const [area, verb = ""] = action.split(".");
  const words = verb.replace(/([A-Z])/g, " $1").toLowerCase().trim();
  const what = area.replace(/([A-Z])/g, " $1").toLowerCase();
  return `${words.charAt(0).toUpperCase()}${words.slice(1)} (${what})`;
}

/** Human names for audit targets. */
export const TARGETS: Record<string, string> = {
  staffMembers: "Staff",
  staffRoles: "Role",
  users: "Account",
  farms: "Farm",
  farmerApplications: "Farmer application",
  listings: "Listing",
  categories: "Category",
  units: "Unit",
  serviceAreas: "Service area",
  pickupPoints: "Pickup point",
  orders: "Order",
  disputes: "Problem report",
  riders: "Rider",
  payouts: "Payout",
  contentReports: "Report",
  refunds: "Refund",
  platformSettings: "Settings",
  appConfig: "App status",
  supportTickets: "Support message",
  farmerDocuments: "Farm document",
  homeBanners: "Home banner",
  paymentAttempts: "Payment",
  unmatchedPaymentEvents: "Paystack event",
};
