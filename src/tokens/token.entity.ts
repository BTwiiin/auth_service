import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
  } from 'typeorm';
  import { User } from '../users/user.entity';
  
  export enum TokenType {
    REFRESH = 'refresh',
    EMAIL_VERIFY = 'email_verify',
    PASSWORD_RESET = 'password_reset',
  }
  
  @Entity('tokens')
  export class Token {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;
  
    @Column({ type: 'enum', enum: TokenType })
    type: TokenType;
  
    @Column()
    tokenHash: string;
  
    @CreateDateColumn({ type: 'timestamptz' })
    createdAt: Date;
  
    @Column({ type: 'timestamptz' })
    expiresAt: Date;
  
    // Null = still active
    @Column({ type: 'timestamptz', nullable: true })
    revokedAt: Date | null;
  
    @Column({ type: 'text', nullable: true })
    revokedReason: string | null;
  
    // For refresh token rotation (old token -> new token)
    @ManyToOne(() => Token, { nullable: true })
    @JoinColumn({ name: 'replaced_by_token_id' })
    replacedBy: Token | null;
  
    // Optional, for session listing / security
    @Column({ type: 'text', nullable: true })
    userAgent: string | null;
  
    @Column({ type: 'text', nullable: true })
    ipAddress: string | null;
  }
  