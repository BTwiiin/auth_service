import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

export interface AppleProfile {
  sub: string;
  email?: string;
  emailVerified?: boolean;
}

@Injectable()
export class AppleAuthService {
  async verifyIdToken(idToken: string): Promise<AppleProfile> {
    if (!idToken) {
      throw new UnauthorizedException('Missing idToken');
    }

    const decoded: any = jwt.decode(idToken);

    if (!decoded || !decoded.sub) {
      throw new UnauthorizedException('Invalid Apple token');
    }

    return {
      sub: decoded.sub,
      email: decoded.email,
      emailVerified: decoded.email_verified === 'true' || decoded.email_verified === true,
    };
  }
}
