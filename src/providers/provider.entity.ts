// providers/auth-provider.entity.ts
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Unique,
  } from 'typeorm';
  import { User } from '../users/user.entity';
  
  export enum AuthProviderType {
    LOCAL = 'local',
    GOOGLE = 'google',
    APPLE = 'apple',
    YANDEX = 'yandex',
  }
  
  @Entity('auth_providers')
  @Unique(['provider', 'providerUserId'])
  export class AuthProvider {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;
  
    @Column({ type: 'enum', enum: AuthProviderType })
    provider: AuthProviderType;
  
    @Column()
    providerUserId: string; // e.g. Google "sub", Apple "sub", Yandex "id"
  
    @Column({ nullable: true })
    providerEmail: string | null;
  
    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;
  
    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt: Date;
  }
  