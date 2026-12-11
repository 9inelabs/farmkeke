/** Whether texts actually go out (a Termii key is set and sending isn't paused). */
export declare const smsConfigured: () => boolean;
export type SmsResult = {
    status: "sent";
    reference: string | undefined;
} | {
    status: "failed";
    error: string;
};
/** "+2348031234567" or "08031234567" → "2348031234567" (what Termii expects). */
export declare function termiiNumber(phone: string): string | null;
export declare function fitSms(body: string): string;
/** Sends one text. Never throws: failures come back as { status: "failed" }. */
export declare function sendSms(to: string, body: string): Promise<SmsResult>;
/**
 * Calls the number and reads `code` out (Termii's Voice Call): the backup when
 * a network drops texts. Never throws. Termii takes the code as a number, so
 * it must not start with 0 (see voiceCode in phoneAuth).
 */
export declare function callWithCode(to: string, code: string): Promise<SmsResult>;
export type Delivery = "delivered" | "failed" | "pending";
/**
 * Termii's delivery-report status in three words. Delivered; anything that
 * says it failed, was rejected, expired or hit Do-Not-Disturb; otherwise
 * still on its way ("Sent", "Message Sent", "Accepted"...).
 */
export declare function deliveryOf(status: string): Delivery;
