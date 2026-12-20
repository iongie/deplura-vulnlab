import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { AllExceptionsFilter } from './app/common/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // V07: Security Misconfiguration
  // - Overly permissive CORS reflecting any Origin with credentials enabled
  // - No helmet() / no CSP, HSTS, X-Frame-Options, X-Content-Type-Options
  // - X-Powered-By header intentionally left enabled
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('api');

  // V07: Verbose global exception filter exposing stack traces
  app.useGlobalFilters(new AllExceptionsFilter());

  // Fallback robots.txt when static web bundle is not built
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/robots.txt', (_req: unknown, res: { type: (t: string) => { send: (b: string) => void } }) => {
    res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  Logger.log(
    `BillFlow VulnLab API running on http://localhost:${port}/api (env=${process.env.NODE_ENV || 'development'})`
  );
}

bootstrap();
