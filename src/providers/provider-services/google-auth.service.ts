import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken'; // or google-auth-library

export interface GoogleProfile {
  sub: string;
  email?: string;
  emailVerified?: boolean;
  name?: string;
  picture?: string;
}

@Injectable()
export class GoogleAuthService {
  async verifyIdToken(idToken: string): Promise<GoogleProfile> {
    if (!idToken) {
      throw new UnauthorizedException('Missing idToken');
    }

    // Minimal skeleton – in real code:
    // - fetch Google JWKS
    // - verify signature & audience (client ID)
    // - decode payload

    const decoded: any = jwt.decode(idToken);

    if (!decoded || !decoded.sub) {
      throw new UnauthorizedException('Invalid Google token');
    }

    return {
      sub: decoded.sub,
      email: decoded.email,
      emailVerified: decoded.email_verified,
      name: decoded.name,
      picture: decoded.picture,
    };
  }
}
