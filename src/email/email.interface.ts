export interface SendEmailOptions {
    to: string;
    subject: string;
    html?: string;
    text?: string;
}

export interface EmailService {
    sendEmail(options: SendEmailOptions): Promise<void>;

    sendVerificationEmail?(to: string, verificationLink: string): Promise<void>;
    sendPasswordResetEmail?(to: string, resetLink: string): Promise<void>;
}