/** Real payments are on when the secret key is set. */
export declare const paymentsLive: () => boolean;
/**
 * The "Pay (test)" step, which marks a checkout paid without money moving.
 * Opt-in only (audit SEC-04, 9 Dec 2026): it runs only when
 * PAYMENTS_TEST_STEP is "true" (set on dev). A missing key never turns it on,
 * so a production deployment without its key refuses payment instead of
 * giving food away.
 */
export declare const testStepOn: () => boolean;
/** What staff see on Admin → Platform: whether real payments can be taken. */
export declare function paymentsHealth(): {
    keyMode: "live" | "missing" | "test";
    testStep: boolean;
};
export declare const websiteUrl: () => string;
export type PaystackResult<T> = {
    ok: true;
    data: T;
    message: string;
} | {
    ok: false;
    status: number;
    message: string;
    data?: T;
};
/** Calls Paystack with the secret key. Never throws on HTTP errors. */
export declare function paystack<T>(path: string, init?: {
    method?: "GET" | "POST" | "PUT";
    body?: Record<string, unknown>;
}): Promise<PaystackResult<T>>;
/** Checks the x-paystack-signature header: HMAC-SHA512 of the raw body with the secret key. */
export declare function validSignature(rawBody: string, signature: string | null): Promise<boolean>;
/** Fields of a Paystack transaction we use (verify and charge.success). */
export type PaystackTransaction = {
    reference: string;
    status: string;
    amount: number;
    currency: string;
    channel?: string;
    paid_at?: string | null;
    gateway_response?: string;
    customer?: {
        email?: string;
    };
    authorization?: {
        authorization_code?: string;
        card_type?: string;
        last4?: string;
        exp_month?: string;
        exp_year?: string;
        bank?: string;
        reusable?: boolean;
        signature?: string;
    };
};
/** Turns a Paystack transaction into settleCharge's arguments. */
export declare function chargeArgs(tx: PaystackTransaction): {
    reference: string;
    status: string;
    amountKobo: number | undefined;
    currency: string;
    channel: string | undefined;
    email: string | undefined;
    paidAt: number | undefined;
    reason: string | undefined;
    card: {
        authorizationCode: string;
        brand: string;
        last4: string;
        expMonth: string;
        expYear: string;
        bank: string | undefined;
        reusable: boolean;
        signature: string | undefined;
    } | undefined;
    cardBrand: string | undefined;
    cardLast4: string | undefined;
};
/** Paystack needs an email; guests may not give one. */
export declare const paymentEmail: (email: string | undefined, phone: string) => string;
