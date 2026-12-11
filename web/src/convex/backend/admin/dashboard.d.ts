export declare const stats: import("convex/server").RegisteredQuery<"public", {
    dayStart: number;
}, Promise<{
    today: {
        orders: number;
        salesKobo: number;
        delivery: number;
        pickup: number;
        newAccounts: number;
    };
    week: {
        dayStart: number;
        orders: number;
        salesKobo: number;
    }[];
    pipeline: {
        waitingForFarms: number;
        inProgress: number;
        onTheRoad: number;
    };
    catalog: {
        activeFarms: number;
        liveProducts: number;
    };
    capped: boolean;
    atLeast: {
        newAccounts: boolean;
        pipeline: boolean;
        activeFarms: boolean;
        liveProducts: boolean;
    };
}>>;
