import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto';
import { RegisterDto } from './dtos/register.dto';
import { TokensService } from 'src/tokens/tokens.service';
import { User } from 'src/users/user.entity';
import { EmailService } from 'src/email/email.interface';
import { EMAIL_SERVICE } from 'src/email/email.constants';
import { ConfigService } from '@nestjs/config';
import { AuthProviderType } from 'src/providers/provider.entity';
import { ProvidersService } from 'src/providers/providers.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly tokensService: TokensService,
    private readonly configService: ConfigService,
    private readonly providersService: ProvidersService,

    @Inject(EMAIL_SERVICE)
    private readonly emailService: EmailService,
  ) {}

  private buildAccessPayload(user: User) {
    return {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    };
  }

  private async issueTokensForUser(user: User) {
    const payload = this.buildAccessPayload(user);
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });
    const refreshToken = await this.tokensService.createRefreshToken(user);

    return { accessToken, refreshToken };
  }

  async login({ email, password }: LoginDto) {
    const user = await this.userService.findByEmail(email);

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = this.buildAccessPayload(user);
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m', // access token lifetime
    });

    const refreshToken = await this.tokensService.createRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async register({ email, password, name }: RegisterDto) {
    const existing = await this.userService.findByEmail(email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await this.userService.create({
      email,
      password: passwordHash,
      name,
    });

    const payload = this.buildAccessPayload(user);
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    const refreshToken = await this.tokensService.createRefreshToken(user);

    const token = await this.tokensService.createEmailVerificationToken(user);
    const baseUrl = this.configService.get<string>('APP_BASE_URL');
    const verificationLink = `${baseUrl}/auth/verify-email?token=${token}`;

    await this.emailService.sendVerificationEmail(user.email, verificationLink);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async refresh(refreshToken: string) {
    const { user, newRefreshToken } = await this.tokensService.rotateRefreshToken(refreshToken);

    const payload = this.buildAccessPayload(user);
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: '15m',
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async me(email: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      name: user.name,
    };
  }

  async verifyEmail(token: string) {
    const user = await this.tokensService.consumeEmailVerificationToken(token);

    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      await this.userService.save(user);
    }

    return {
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };
  }

  async loginWithProvider(input: {
    provider: AuthProviderType;
    providerUserId: string;
    email?: string;
    name?: string;
    emailVerified?: boolean;
  }) {
    const user = await this.providersService.linkOrCreateUserFromProvider(
      input,
    );

    const tokens = await this.issueTokensForUser(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }
}

