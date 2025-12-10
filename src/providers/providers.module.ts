import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from 'src/users/users.module';
import { AuthProvider } from './provider.entity';
import { ProvidersService } from './providers.service';
import { ProvidersAuthController } from '../auth/providers.controller';
import { GoogleAuthService } from './provider-services/google-auth.service';
import { AppleAuthService } from './provider-services/apple-auth.service';

@Module({
  imports: [TypeOrmModule.forFeature([AuthProvider]), UsersModule],
  providers: [ProvidersService, GoogleAuthService, AppleAuthService],
  exports: [ProvidersService, GoogleAuthService, AppleAuthService],
})
export class ProvidersModule {}
