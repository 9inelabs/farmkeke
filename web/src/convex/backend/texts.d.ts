export declare const recordDelivery: import("convex/server").RegisteredMutation<"internal", {
    to?: string | undefined;
    reference?: string | undefined;
    status: string;
}, Promise<{
    matched: boolean;
}>>;
