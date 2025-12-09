// tokens/tokens.service.ts
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, MoreThan } from 'typeorm';
import { randomBytes, createHash } from 'crypto';
import { Token, TokenType } from './token.entity';
import { User } from '../users/user.entity';

@Injectable()
export class TokensService {
  constructor(
    @InjectRepository(Token)
    private readonly tokenRepo: Repository<Token>,
  ) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private addDays(days: number): Date {
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }


  async createRefreshToken(user: User): Promise<string> {
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);

    const entity = this.tokenRepo.create({
      user,
      type: TokenType.REFRESH,
      tokenHash,
      expiresAt: this.addDays(30),
    });

    await this.tokenRepo.save(entity);

    return rawToken;
  }

  async rotateRefreshToken(rawToken: string): Promise<{ user: User; newRefreshToken: string }> {
    const tokenHash = this.hashToken(rawToken);

    const existing = await this.tokenRepo.findOne({
      where: {
        tokenHash,
        type: TokenType.REFRESH,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      relations: ['user'],
    });

    if (!existing) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Create new refresh token for this user
    const newRawToken = randomBytes(32).toString('hex');
    const newHash = this.hashToken(newRawToken);

    const newToken = this.tokenRepo.create({
      user: existing.user,
      type: TokenType.REFRESH,
      tokenHash: newHash,
      expiresAt: this.addDays(7),
    });

    await this.tokenRepo.save(newToken);

    // Revoke old token and link
    existing.revokedAt = new Date();
    existing.replacedBy = newToken;
    await this.tokenRepo.save(existing);

    return { user: existing.user, newRefreshToken: newRawToken };
  }

  async revokeRefreshToken(rawToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawToken);

    const existing = await this.tokenRepo.findOne({
      where: {
        tokenHash,
        type: TokenType.REFRESH,
        revokedAt: IsNull(),
      },
    });

    if (!existing) return;

    existing.revokedAt = new Date();
    existing.revokedReason = 'user_logout';
    await this.tokenRepo.save(existing);
  }

  async createEmailVerificationToken(user: User): Promise<string> {
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);

    const entity = this.tokenRepo.create({
      user,
      type: TokenType.EMAIL_VERIFY,
      tokenHash,
      expiresAt: this.addDays(1),
    });

    await this.tokenRepo.save(entity);

    return rawToken;
  }

  async consumeEmailVerificationToken(rawToken: string): Promise<User> {
    if (!rawToken) {
      throw new BadRequestException('Verification token is required');
    }

    const tokenHash = this.hashToken(rawToken);

    const existing = await this.tokenRepo.findOne({
      where: {
        tokenHash,
        type: TokenType.EMAIL_VERIFY,
        revokedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      relations: ['user'],
    });

    if (!existing) {
      throw new UnauthorizedException('Verification token is invalid or expired');
    }

    existing.revokedAt = new Date();
    existing.revokedReason = 'email_verified';
    await this.tokenRepo.save(existing);

    return existing.user;
  }
}
