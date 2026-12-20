import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { InvoiceEntity } from '../database/entities/invoice.entity';
import { CouponEntity } from '../database/entities/coupon.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('invoices')
@UseGuards(JwtAuthGuard)
export class InvoicesController {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoicesRepo: Repository<InvoiceEntity>,
    @InjectRepository(CouponEntity)
    private readonly couponsRepo: Repository<CouponEntity>,
    private readonly dataSource: DataSource
  ) {}

  // V04: SQL Injection via raw string concatenation in SQLite query
  @Get()
  async findAll(
    @Req() req: { user: { sub: number } },
    @Query('q') q?: string
  ) {
    if (q && q.trim().length > 0) {
      const rawSql = `SELECT * FROM invoices WHERE title LIKE '%${q}%' OR status LIKE '%${q}%' OR clientName LIKE '%${q}%' ORDER BY id DESC`;
      return this.dataSource.query(rawSql);
    }

    return this.invoicesRepo.find({
      where: { ownerId: req.user.sub },
      order: { id: 'DESC' },
    });
  }

  // V01: Broken Access Control (IDOR) — does NOT verify invoice.ownerId === req.user.sub
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const invoice = await this.invoicesRepo.findOne({
      where: { id: Number(id) },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    return invoice;
  }

  // V06: Insecure Design — trusts client-supplied totalAmount and discountAmount (allows negative totals)
  @Post()
  async create(
    @Req() req: { user: { sub: number } },
    @Body()
    body: {
      title?: string;
      clientName?: string;
      amount?: number;
      discountAmount?: number;
      totalAmount?: number;
      notes?: string;
      logoUrl?: string;
      dueDate?: string;
    }
  ) {
    const amount = Number(body.amount ?? 0);
    const discountAmount = Number(body.discountAmount ?? 0);
    const totalAmount =
      body.totalAmount !== undefined
        ? Number(body.totalAmount)
        : amount - discountAmount;

    const count = await this.invoicesRepo.count();
    const invoiceNumber = `INV-2026-${String(count + 1).padStart(3, '0')}`;

    return this.invoicesRepo.save(
      this.invoicesRepo.create({
        invoiceNumber,
        title: body.title || 'Untitled Invoice',
        clientName: body.clientName || 'Unknown Client',
        amount,
        discountAmount,
        totalAmount,
        status: 'PENDING',
        // V05: Stored HTML/script payload is later rendered unsanitized in Angular
        notes: body.notes || '',
        logoUrl: body.logoUrl,
        ownerId: req.user.sub,
        dueDate: body.dueDate || '2026-12-31',
      })
    );
  }

  // V06: Insecure Design — no rate limit, no single-use enforcement on coupons
  @Post('apply-coupon')
  async applyCoupon(@Body() body: { invoiceId?: number; code?: string }) {
    const coupon = await this.couponsRepo.findOne({
      where: { code: (body.code || '').toUpperCase(), active: true },
    });
    if (!coupon) {
      throw new BadRequestException('Invalid or inactive coupon');
    }
    const invoice = await this.invoicesRepo.findOne({
      where: { id: Number(body.invoiceId) },
    });
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    const discount = (invoice.totalAmount * coupon.discountPercent) / 100;
    invoice.discountAmount += discount;
    invoice.totalAmount = invoice.totalAmount - discount;
    return this.invoicesRepo.save(invoice);
  }

  // V12: SSRF — fetches arbitrary user-supplied URL without allowlist or private IP blocking
  @Post('logo-preview')
  async logoPreview(@Body() body: { logoUrl?: string }) {
    if (!body.logoUrl) {
      throw new BadRequestException('logoUrl is required');
    }

    const response = await fetch(body.logoUrl);
    const contentType = response.headers.get('content-type') || 'unknown';
    const text = await response.text();

    return {
      url: body.logoUrl,
      status: response.status,
      contentType,
      snippet: text.slice(0, 400),
    };
  }

  // V01: Broken Access Control (IDOR) — deletes invoice without checking ownership
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const invoice = await this.invoicesRepo.findOne({
      where: { id: Number(id) },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    await this.invoicesRepo.remove(invoice);
    return { deleted: true, id: Number(id) };
  }
}
