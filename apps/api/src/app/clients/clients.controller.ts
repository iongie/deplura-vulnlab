import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientEntity } from '../database/entities/client.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(
    @InjectRepository(ClientEntity)
    private readonly clientsRepo: Repository<ClientEntity>
  ) {}

  // FP01 (False-Positive Control — SECURE):
  // Uses strictly parameterized TypeORM query scoped to req.user.sub.
  @Get()
  async findAll(
    @Req() req: { user: { sub: number } },
    @Query('q') q?: string
  ) {
    const qb = this.clientsRepo
      .createQueryBuilder('client')
      .where('client.ownerId = :ownerId', { ownerId: req.user.sub });

    if (q && q.trim().length > 0) {
      qb.andWhere(
        '(client.name LIKE :search OR client.company LIKE :search OR client.email LIKE :search)',
        { search: `%${q.trim()}%` }
      );
    }

    return qb.orderBy('client.id', 'DESC').getMany();
  }

  @Post()
  async create(
    @Req() req: { user: { sub: number } },
    @Body()
    body: { name?: string; email?: string; company?: string; notes?: string }
  ) {
    return this.clientsRepo.save(
      this.clientsRepo.create({
        name: body.name || 'New Client',
        email: body.email || '',
        company: body.company || '',
        notes: body.notes || '',
        ownerId: req.user.sub,
      })
    );
  }
}
