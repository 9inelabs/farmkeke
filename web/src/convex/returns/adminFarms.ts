// Return shapes for the portal's farmer, product, catalog and banner screens
// (convex/admin/farmerRequests.ts, farmers.ts, listings.ts, catalog.ts, banners.ts).
import type { Id } from "../api";

export type ApplicationStatus = "draft" | "submitted" | "more_info" | "approved" | "rejected";
export type ApplicationSection = "farm" | "produce" | "collection" | "documents" | "payout";
export type DocumentKind = "government_id" | "farm_photo" | "proof_of_address" | "association_letter";
export type DocumentStatus = "pending" | "approved" | "rejected" | "expired";
export type Hours = { day: number; opens: string; closes: string };

export type ApplicationRow = {
  _id: Id<"farmerApplications">;
  reference: string | null;
  farmName: string | null;
  state: string | null;
  lga: string | null;
  submittedAt: number | null;
  status: ApplicationStatus;
};

export type FarmDocument = {
  _id: Id<"farmerDocuments">;
  _creationTime: number;
  kind: DocumentKind;
  status: DocumentStatus;
  note?: string;
  url: string | null;
};

export type AuditEntry = { _id: string; _creationTime: number; action: string; reason: string; details?: string; actorId: Id<"users"> };

export type FarmRow = {
  _id: Id<"farms">;
  name: string;
  state: string;
  lga: string;
  status: "active" | "suspended";
  trusted: boolean;
  setUp: boolean;
  holidayMode?: boolean;
  createdAt?: number;
};

export type ListingStatus = "draft" | "under_review" | "needs_changes" | "live" | "paused";

export type ListingRow = {
  _id: Id<"listings">;
  name: string;
  status: ListingStatus;
  farmId: Id<"farms">;
  farmName: string | null;
  outOfStock: boolean;
  submittedAt: number | null;
  liveAt?: number | null;
  coverUrl?: string | null;
};

export type QueueRow = { _id: Id<"listings">; name: string; farmName: string | null; coverUrl: string | null; submittedAt: number | null };

export type Category = {
  _id: Id<"categories">;
  slug: string;
  name: string;
  illustration: string;
  sortOrder: number;
  hidden: boolean;
  subtypes?: { slug: string; name: string }[];
};

export type Unit = { _id: Id<"units">; slug: string; singular: string; plural: string; sortOrder: number; retired: boolean };

export type BannerRow = {
  _id: Id<"homeBanners">;
  tag: string;
  title: string;
  buttonLabel: string;
  active: boolean;
  sortOrder: number;
  shown: boolean;
  listing: { _id: Id<"listings">; name: string; status: ListingStatus; farmName: string | null; coverUrl: string | null } | null;
  problem: string | null;
};
