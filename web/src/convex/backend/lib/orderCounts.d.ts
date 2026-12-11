import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { OrderStatus } from "./orders";
export declare const ORDER_COUNTS_READY = "orders-status:ready";
/** Call when an order is created (from null) or moves from one status to another. */
export declare function orderStatusChanged(ctx: MutationCtx, from: OrderStatus | null, to: OrderStatus): Promise<void>;
/** Sets one status's count (the backfill). */
export declare function setOrderCount(ctx: MutationCtx, status: OrderStatus, value: number): Promise<void>;
/** The live counts for these statuses, or null until the backfill has run. */
export declare function orderCounts(ctx: QueryCtx, statuses: OrderStatus[]): Promise<Record<string, number> | null>;
