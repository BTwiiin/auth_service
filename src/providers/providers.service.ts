// providers/providers.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/user.entity';
import { AuthProvider, AuthProviderType } from './provider.entity';
import { UserService } from 'src/users/users.service';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(AuthProvider)
    private readonly providerRepo: Repository<AuthProvider>,
    private readonly usersService: UserService,
  ) {}

  async findByProviderUser(
    provider: AuthProviderType,
    providerUserId: string,
  ): Promise<AuthProvider | null> {
    return this.providerRepo.findOne({
      where: { provider, providerUserId },
      relations: ['user'],
    });
  }

  async linkOrCreateUserFromProvider(params: {
    provider: AuthProviderType;
    providerUserId: string;
    email?: string;
    name?: string;
    emailVerified?: boolean;
  }): Promise<User> {
    const { provider, providerUserId, email, name, emailVerified } = params;

    const existingProvider = await this.findByProviderUser(
      provider,
      providerUserId,
    );
    if (existingProvider) {
      return existingProvider.user;
    }

    let user: User | null = null;
    if (email) {
      user = await this.usersService.findByEmail(email);
    }

    if (!user) {
      user = await this.usersService.create({
        email,
        password: null,
        name,
        isEmailVerified: !!emailVerified,
      });
    } else if (emailVerified && !user.isEmailVerified) {
      user.isEmailVerified = true;
      await this.usersService.save(user);
    }

    const providerEntity = this.providerRepo.create({
      user,
      provider,
      providerUserId,
      providerEmail: email ?? null,
    });
    await this.providerRepo.save(providerEntity);

    return user;
  }
}
