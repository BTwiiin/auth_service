import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { TokensModule } from 'src/tokens/tokens.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt-access.strategy';
import { EmailModule } from 'src/email/email.module';
import { ProvidersModule } from 'src/providers/providers.module';
import { ProvidersAuthController } from './providers.controller';

@Module({
  imports: [
    UsersModule,
    TokensModule,
    EmailModule,
    ProvidersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET || 'dev-secret', // change for prod
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController, ProvidersAuthController],
  providers: [AuthService, JwtAuthGuard, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
