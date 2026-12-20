import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column()
  name!: string;

  // V03: Stored as unsalted MD5 hash
  @Column()
  passwordHash!: string;

  @Column({ default: 'user' })
  role!: 'user' | 'admin';

  @Column({ default: 'BillFlow Workspace' })
  company!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
