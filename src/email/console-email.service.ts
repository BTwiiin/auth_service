import { Injectable, Logger } from '@nestjs/common';
import { EmailService, SendEmailOptions } from './email.interface';

@Injectable()
export class ConsoleEmailService implements EmailService {
  private readonly logger = new Logger(ConsoleEmailService.name);

  async sendEmail(options: SendEmailOptions): Promise<void> {
    // For now, just log – no external side effects
    this.logger.log(
      `sendEmail called: to=${options.to}, subject=${options.subject}`,
    );
    this.logger.debug(`TEXT: ${options.text}`);
    this.logger.debug(`HTML: ${options.html}`);
  }

  async sendVerificationEmail(
    to: string,
    verificationLink: string,
  ): Promise<void> {
    await this.sendEmail({
      to,
      subject: 'Verify your email',
      text: `Click here to verify your email: ${verificationLink}`,
      html: `<p>Click here to verify your email: <a href="${verificationLink}">${verificationLink}</a></p>`,
    });
  }

  async sendPasswordResetEmail(to: string, resetLink: string): Promise<void> {
    await this.sendEmail({
      to,
      subject: 'Reset your password',
      text: `Click here to reset your password: ${resetLink}`,
      html: `<p>Click here to reset your password: <a href="${resetLink}">${resetLink}</a></p>`,
    });
  }
}
