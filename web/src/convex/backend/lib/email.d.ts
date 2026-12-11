type Email = {
    to: string;
    subject: string;
    html: string;
    text: string;
};
export declare function sendEmail(email: Email): Promise<void>;
/** M-54: the reset email. The link opens the app's M-55 screen. */
export declare function passwordResetEmail(to: string, link: string): Email;
export {};
