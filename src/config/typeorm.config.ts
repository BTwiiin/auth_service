import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Token } from 'src/tokens/token.entity';
import { User } from 'src/users/user.entity';

export const typeOrmConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  autoLoadEntities: true,
  synchronize: true, // use migrations instead of this in production
  entities: [User, Token],
});
