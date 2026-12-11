export declare function requireText(value: string, field: string): string;
export declare function requireSlug(value: string): string;
export declare function requireKobo(value: number, field: string): number;
export declare function requireOpeningHours(hours: {
    day: number;
    opens: string;
    closes: string;
}[]): {
    day: number;
    opens: string;
    closes: string;
}[];
