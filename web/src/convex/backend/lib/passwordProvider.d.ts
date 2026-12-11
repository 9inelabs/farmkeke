import { type ConvexCredentialsConfig } from "@convex-dev/auth/server";
export type AuthErrorCode = "INVALID_CREDENTIALS" | "TOO_MANY_ATTEMPTS" | "EMAIL_TAKEN" | "INVALID_EMAIL" | "WEAK_PASSWORD" | "NAME_REQUIRED" | "INVALID_CODE" | "BLOCKED";
/** Rules shown as you type on M-51 and M-55. */
export declare function passwordProblems(password: string): {
    length: boolean;
    number: boolean;
    letter: boolean;
};
export declare function assertStrongPassword(password: string): void;
/**
 * Where the reset email's button goes. Asked from the website: the website's
 * W-42c page. Otherwise (the app): the Convex-hosted bridge page, which opens
 * the app and falls back to the website (http.ts /reset-password).
 */
export declare function resetLink(email: string, token: string, returnTo: "web" | "app"): string;
export declare const FarmkekePassword: ConvexCredentialsConfig;
