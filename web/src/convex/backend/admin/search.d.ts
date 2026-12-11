export declare const find: import("convex/server").RegisteredQuery<"public", {
    query: string;
}, Promise<{
    orders: {
        _id: string;
        number: string;
        status: string;
    }[];
    people: {
        _id: string;
        name: string;
        detail: string;
    }[];
    farms: {
        _id: string;
        name: string;
        detail: string;
    }[];
    products: {
        _id: string;
        name: string;
        detail: string;
    }[];
}>>;
