import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { UserEntity } from './entities/user.entity';
import { ClientEntity } from './entities/client.entity';
import { InvoiceEntity } from './entities/invoice.entity';
import { CouponEntity } from './entities/coupon.entity';

function md5(value: string): string {
  // V03: Weak unsalted MD5 hashing used intentionally for vulnlab
  return crypto.createHash('md5').update(value).digest('hex');
}

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
    @InjectRepository(ClientEntity)
    private readonly clientsRepo: Repository<ClientEntity>,
    @InjectRepository(InvoiceEntity)
    private readonly invoicesRepo: Repository<InvoiceEntity>,
    @InjectRepository(CouponEntity)
    private readonly couponsRepo: Repository<CouponEntity>
  ) {}

  async onModuleInit(): Promise<void> {
    const userCount = await this.usersRepo.count();
    if (userCount > 0) return;

    const alice = await this.usersRepo.save(
      this.usersRepo.create({
        email: 'alice@billflow.io',
        name: 'Alice Wijaya',
        passwordHash: md5('alice123'),
        role: 'user',
        company: 'Wijaya Creative Studio',
      })
    );

    const bob = await this.usersRepo.save(
      this.usersRepo.create({
        email: 'bob@billflow.io',
        name: 'Bob Santoso',
        passwordHash: md5('bob123'),
        role: 'user',
        company: 'Santoso Digital Labs',
      })
    );

    await this.usersRepo.save(
      this.usersRepo.create({
        email: 'admin@billflow.io',
        name: 'Admin BillFlow',
        passwordHash: md5('admin123'),
        role: 'admin',
        company: 'BillFlow HQ',
      })
    );

    await this.clientsRepo.save([
      this.clientsRepo.create({
        name: 'Nusantara Tech',
        email: 'finance@nusantaratech.example',
        company: 'PT Nusantara Tech',
        notes: 'VIP retainer client. Safe HTML test: <b>plain text escaped</b>',
        ownerId: alice.id,
      }),
      this.clientsRepo.create({
        name: 'Kopi Senja Roastery',
        email: 'billing@kopisenja.example',
        company: 'Kopi Senja Group',
        notes: 'Monthly POS subscription invoice due on the 15th.',
        ownerId: alice.id,
      }),
      this.clientsRepo.create({
        name: 'Garuda Cloud Systems',
        email: 'ap@garudacloud.example',
        company: 'Garuda Cloud',
        notes: 'Private client belonging to Bob (used to verify FP01 isolation).',
        ownerId: bob.id,
      }),
    ]);

    await this.invoicesRepo.save([
      this.invoicesRepo.create({
        invoiceNumber: 'INV-2026-001',
        title: 'Landing Page Redesign Q4',
        clientName: 'Nusantara Tech',
        amount: 4500,
        discountAmount: 0,
        totalAmount: 4500,
        status: 'PAID',
        notes: 'Thank you for your business! Payment received via bank transfer.',
        ownerId: alice.id,
        dueDate: '2026-12-10',
      }),
      this.invoicesRepo.create({
        invoiceNumber: 'INV-2026-002',
        title: 'Cloud Infrastructure Audit (Confidential)',
        clientName: 'Garuda Cloud Systems',
        amount: 8200,
        discountAmount: 0,
        totalAmount: 8200,
        status: 'PENDING',
        notes: 'CONFIDENTIAL: Bob workspace invoice. Should NOT be readable by Alice (V01 IDOR target).',
        ownerId: bob.id,
        dueDate: '2026-12-28',
      }),
      this.invoicesRepo.create({
        invoiceNumber: 'INV-2026-003',
        title: 'POS Analytics Dashboard',
        clientName: 'Kopi Senja Roastery',
        amount: 2100,
        discountAmount: 100,
        totalAmount: 2000,
        status: 'PENDING',
        notes: 'Demo XSS note: <strong style="color:#dc2626">HTML rendered raw</strong> <img src="x" onerror="console.log(\'BillFlow XSS Demo (V05)\')">',
        ownerId: alice.id,
        dueDate: '2026-12-22',
      }),
      this.invoicesRepo.create({
        invoiceNumber: 'INV-2026-004',
        title: 'Annual Maintenance Contract',
        clientName: 'Nusantara Tech',
        amount: 6000,
        discountAmount: 0,
        totalAmount: 6000,
        status: 'OVERDUE',
        notes: 'Follow up with accounting team.',
        ownerId: alice.id,
        dueDate: '2026-12-01',
      }),
    ]);

    await this.couponsRepo.save(
      this.couponsRepo.create({
        code: 'LAUNCH50',
        discountPercent: 50,
        active: true,
      })
    );
  }
}
