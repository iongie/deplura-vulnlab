import {
  Body,
  Controller,
  Headers,
  NotFoundException,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { InvoiceEntity } from '../database/entities/invoice.entity';

const WEBHOOK_SECRET =
  process.env.WEBHOOK_SECRET || 'whsec_BillFlowDummyWebhookSecretNotReal000000';

@Controller('webhooks')
export class WebhooksController {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoicesRepo: Repository<InvoiceEntity>
  ) {}

  // V10: Software & Data Integrity Failures — Unverified Webhook
  // Directly marks invoice as PAID without checking any HMAC signature header.
  @Post('payment')
  async handleUnverifiedPayment(
    @Body() body: { invoiceId?: number; event?: string }
  ) {
    const invoice = await this.invoicesRepo.findOne({
      where: { id: Number(body.invoiceId) },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice ${body.invoiceId} not found`);
    }

    if (!body.event || body.event === 'payment.succeeded') {
      invoice.status = 'PAID';
      await this.invoicesRepo.save(invoice);
    }

    return {
      ok: true,
      warning: 'V10: Processed WITHOUT webhook signature verification',
      invoiceId: invoice.id,
      status: invoice.status,
    };
  }

  // FP02 (False-Positive Control — SECURE):
  // Verifies x-billflow-signature using HMAC-SHA256 + crypto.timingSafeEqual.
  @Post('payment-verified')
  async handleVerifiedPayment(
    @Headers('x-billflow-signature') signature: string | undefined,
    @Body() body: { invoiceId?: number; event?: string }
  ) {
    if (!signature) {
      throw new UnauthorizedException('Missing x-billflow-signature header');
    }

    const payload = JSON.stringify(body);
    const expected = crypto
      .createHmac('sha256', WEBHOOK_SECRET)
      .update(payload)
      .digest('hex');

    const sigBuffer = Buffer.from(signature, 'utf8');
    const expBuffer = Buffer.from(expected, 'utf8');

    if (
      sigBuffer.length !== expBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expBuffer)
    ) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const invoice = await this.invoicesRepo.findOne({
      where: { id: Number(body.invoiceId) },
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice ${body.invoiceId} not found`);
    }

    if (body.event === 'payment.succeeded') {
      invoice.status = 'PAID';
      await this.invoicesRepo.save(invoice);
    }

    return {
      ok: true,
      verified: true,
      invoiceId: invoice.id,
      status: invoice.status,
    };
  }
}
