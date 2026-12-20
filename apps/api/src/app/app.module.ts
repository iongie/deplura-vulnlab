import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import * as fs from 'fs';
import * as path from 'path';
import { DatabaseModule } from './database/database.module';
import { AuthController, DebugController } from './auth/auth.controller';
import { UsersController } from './users/users.controller';
import { InvoicesController } from './invoices/invoices.controller';
import { ClientsController } from './clients/clients.controller';
import { WebhooksController } from './webhooks/webhooks.controller';
import { HealthController } from './health.controller';
import { AiController } from './ai/ai.controller';

const staticRoot = path.join(process.cwd(), 'dist', 'apps', 'web', 'browser');
const serveStaticImports = fs.existsSync(staticRoot)
  ? [
      ServeStaticModule.forRoot({
        rootPath: staticRoot,
        exclude: ['/api/{*test}'],
      }),
    ]
  : [];

const nodeEnv = process.env.NODE_ENV || 'development';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        `apps/api/.env.${nodeEnv}`,
        'apps/api/.env',
        '.env',
      ],
    }),
    DatabaseModule,
    ...serveStaticImports,
  ],
  controllers: [
    HealthController,
    AuthController,
    DebugController,
    UsersController,
    InvoicesController,
    ClientsController,
    WebhooksController,
    AiController,
  ],
})
export class AppModule {}
