// auth/auth.controller.ts
import { Body, Controller, Param, Post } from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import { AuthProviderType } from '../providers/provider.entity';
import { GoogleAuthService } from '../providers/provider-services/google-auth.service';
import { AppleAuthService } from '../providers/provider-services/apple-auth.service';

@Controller('auth/providers')
export class ProvidersAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleAuthService: GoogleAuthService,
    private readonly appleAuthService: AppleAuthService,
  ) {}

  @Post(':provider/login')
  async loginWithProvider(
    @Param('provider') provider: string,
    @Body() body: { idToken: string; },
  ) {
    switch (provider) {
      case 'google': {
        const profile = await this.googleAuthService.verifyIdToken(
          body.idToken,
        );

        return await this.authService.loginWithProvider({
          provider: AuthProviderType.GOOGLE,
          providerUserId: profile.sub,
          email: profile.email,
          name: profile.name,
          emailVerified: profile.emailVerified,
        });
      }
      case 'apple': {
        const profile = await this.appleAuthService.verifyIdToken(
          body.idToken,
        );
        return this.authService.loginWithProvider({
          provider: AuthProviderType.APPLE,
          providerUserId: profile.sub,
          email: profile.email,
          emailVerified: profile.emailVerified,
        });
      }
      default:
        throw new Error('Unsupported provider');
    }
  }
}
