import type { Doc } from "../_generated/dataModel";
export type Section = "farm" | "produce" | "collection" | "documents" | "payout";
export declare const MIN_FARM_PHOTOS = 3;
/** A National Identification Number: 11 digits. */
export declare const isNin: (value: string) => boolean;
export declare const MAX_FARM_PHOTOS = 10;
type DocCounts = {
    government_id: number;
    farm_photo: number;
    proof_of_address: number;
    association_letter: number;
};
/** How many of each document an application has, leaving out rejected and expired ones. */
export declare function countDocuments(docs: Doc<"farmerDocuments">[]): DocCounts;
/**
 * Plain-words problems per section; an empty object means ready to submit.
 * The short form (24 Oct 2026): the farmer's name, the farm's name and
 * location, a verified phone, and bank details. Since 27 Oct 2026 (KYC) also
 * the farmer's NIN and at least 3 farm photos. Produce and collection hours
 * are not asked for; the farm sets collection up after approval (F-14). The
 * profile photo is optional.
 */
export declare function applicationProblems(app: Doc<"farmerApplications">, docs?: DocCounts): Partial<Record<Section, string[]>>;
/** Until the farm confirms its own (F-14 checklist): Monday to Saturday, 8am to 5pm. */
export declare const DEFAULT_COLLECTION_HOURS: {
    day: number;
    opens: string;
    closes: string;
}[];
export declare const DEFAULT_LEAD_TIME_HOURS = 24;
export declare const EDITABLE_STATUSES: readonly ["draft", "more_info"];
export {};
