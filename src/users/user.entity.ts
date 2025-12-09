import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  password: string | null; // stored hashed password

  @Column({ nullable: true })
  name: string | null;

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ default: 'user' })
  role: string;

  @Column({ default: 'active' })
  status: string; // 'active' | 'blocked'

  @Column({ default: 0 })
  tokenVersion: number; // for access token invalidation
}
