import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvoiceEntity } from './database/entities/invoice.entity';
import { ClientEntity } from './database/entities/client.entity';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller()
export class HealthController {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoicesRepo: Repository<InvoiceEntity>,
    @InjectRepository(ClientEntity)
    private readonly clientsRepo: Repository<ClientEntity>
  ) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      app: 'billflow-vulnlab',
      env: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('dashboard/stats')
  @UseGuards(JwtAuthGuard)
  async dashboardStats(@Req() req: { user: { sub: number } }) {
    const invoices = await this.invoicesRepo.find({
      where: { ownerId: req.user.sub },
      order: { id: 'DESC' },
    });
    const clientsCount = await this.clientsRepo.count({
      where: { ownerId: req.user.sub },
    });

    const paidRevenue = invoices
      .filter((i) => i.status === 'PAID')
      .reduce((sum, i) => sum + Number(i.totalAmount || 0), 0);

    const pendingCount = invoices.filter(
      (i) => i.status === 'PENDING' || i.status === 'OVERDUE'
    ).length;

    return {
      totalInvoices: invoices.length,
      paidRevenue,
      pendingCount,
      clientsCount,
      recentInvoices: invoices.slice(0, 5),
    };
  }
}
