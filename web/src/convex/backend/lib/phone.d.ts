/**
 * Normalises a Nigerian mobile number to E.164 ("+2348031234567").
 * Accepts "0803 123 4567", "803 123 4567", "+234 803 123 4567", "2348031234567".
 * Returns null for anything else.
 */
export declare function normalizeNigerianPhone(input: string): string | null;
export declare function looksLikeEmail(input: string): boolean;
