import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('invoices')
export class InvoiceEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  invoiceNumber!: string;

  @Column()
  title!: string;

  @Column()
  clientName!: string;

  @Column({ type: 'float', default: 0 })
  amount!: number;

  @Column({ type: 'float', default: 0 })
  discountAmount!: number;

  @Column({ type: 'float', default: 0 })
  totalAmount!: number;

  @Column({ default: 'PENDING' })
  status!: 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE';

  @Column({ type: 'text', default: '' })
  notes!: string;

  @Column({ nullable: true })
  logoUrl?: string;

  @Column()
  ownerId!: number;

  @Column({ default: '2026-12-31' })
  dueDate!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
