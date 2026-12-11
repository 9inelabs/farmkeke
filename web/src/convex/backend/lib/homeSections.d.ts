import type { Doc, Id } from "../_generated/dataModel";
import type { Entry } from "./shop";
export type SectionKey = "fresh" | "near" | "almost_gone" | "best_sellers" | "top_rated" | "buy_again" | "great_value";
export declare const SECTION_TITLES: Record<SectionKey, string>;
export declare const ROW = 10;
export declare const ALMOST_GONE_MAX = 3;
/** One buyable listing, with what the rows rank on. */
export type Candidate = Entry & {
    /** When it went live (or was submitted) */
    newest: number;
    /** How many of the main unit are left */
    left: number;
    /** The main unit sold (price comparisons are like for like) */
    unitId: Id<"units">;
};
export declare function candidateOf(e: Entry): Candidate | null;
export declare function freshPicks(pool: Candidate[]): Candidate[];
export declare function nearYou(pool: Candidate[], area: {
    state?: string;
    lga?: string;
}, hasPosition: boolean): Candidate[];
export declare function almostGone(pool: Candidate[]): Candidate[];
/** `sold`: paid orders per listing in the last 7 days. */
export declare function bestSellers(pool: Candidate[], sold: Map<Id<"listings">, number>): Candidate[];
/**
 * Farms at 4.5★ or more from 5+ reviews, ranked so a farm with many good
 * reviews beats one lucky 5★ (a weighted average, pulled towards 4.2 when
 * there are few). Each farm's newest product first, then the next round.
 */
export declare function topRated(pool: Candidate[]): Candidate[];
/** `bought`: the shopper's past listings, most recently bought first. */
export declare function buyAgain(pool: Candidate[], bought: Id<"listings">[]): Candidate[];
/** Priced at least 10% under the median for the same category and unit; the best deals first. */
export declare function greatValue(pool: Candidate[]): Candidate[];
/** Lays the rows out top to bottom, leaving out products already shown higher up. */
export declare function arrange(rows: {
    key: SectionKey;
    list: Candidate[];
    keepRepeats?: boolean;
}[]): {
    key: SectionKey;
    items: Candidate[];
}[];
/** The start of the last 7 days (today and the 6 before it), as a timestamp. */
export declare function weekStart(today: string): number;
export declare const countsAsSale: (o: Doc<"orders">) => boolean;
export declare const BOUGHT: Set<"awaiting_verification" | "awaiting_payment" | "placed" | "paid" | "accepted" | "preparing" | "ready_for_rider" | "out_for_delivery" | "with_rider" | "at_pickup_point" | "ready_for_collection" | "delivered" | "collected" | "completed" | "declined" | "expired" | "cancelled" | "disputed">;
