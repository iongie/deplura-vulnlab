import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { UserEntity } from './entities/user.entity';
import { ClientEntity } from './entities/client.entity';
import { InvoiceEntity } from './entities/invoice.entity';
import { CouponEntity } from './entities/coupon.entity';
import { SeedService } from './seed.service';

const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'billflow.sqlite');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: dbPath,
      autoSave: true,
      entities: [UserEntity, ClientEntity, InvoiceEntity, CouponEntity],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([UserEntity, ClientEntity, InvoiceEntity, CouponEntity]),
  ],
  providers: [SeedService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
