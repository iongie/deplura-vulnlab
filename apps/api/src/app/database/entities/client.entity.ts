import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('clients')
export class ClientEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  email!: string;

  @Column({ default: '' })
  company!: string;

  @Column({ type: 'text', default: '' })
  notes!: string;

  @Column()
  ownerId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
