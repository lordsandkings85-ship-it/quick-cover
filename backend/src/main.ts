import { MiddlewareConsumer, Module, NestModule, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { PrismaModule } from './prisma/prisma.module';
import { GlobalExceptionFilter } from './common/http-exception.filter';
import { RequestContextMiddleware } from './common/request-context.middleware';
import { validateStartupEnv } from './config/env.config';
import { OutboxDispatcherService } from './jobs/outbox-dispatcher.service';
import { AuthModule } from './modules/auth/auth.module';
import { CustomersModule } from './modules/customers/customers.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { AgentsModule } from './modules/agents/agents.module';
import { ProductsModule } from './modules/products/products.module';
import { InsurersModule } from './modules/insurers/insurers.module';
import { QuotesModule } from './modules/quotes/quotes.module';
import { ProposalsModule } from './modules/proposals/proposals.module';
import { PoliciesModule } from './modules/policies/policies.module';
import { RenewalsModule } from './modules/renewals/renewals.module';
import { ClaimsModule } from './modules/claims/claims.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { CommissionsModule } from './modules/commissions/commissions.module';
import { SupportModule } from './modules/support/support.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { CmsModule } from './modules/cms/cms.module';
import { SettingsModule } from './modules/settings/settings.module';
import { AdminModule } from './modules/admin/admin.module';
import { CustomerPortalModule } from './modules/customer-portal/customer-portal.module';
import { WorkforceModule } from './modules/workforce/workforce.module';
import { HealthModule } from './modules/health/health.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { PublicModule } from './modules/public/public.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    AuthModule,
    CustomersModule,
    EmployeesModule,
    AgentsModule,
    ProductsModule,
    InsurersModule,
    QuotesModule,
    ProposalsModule,
    PoliciesModule,
    RenewalsModule,
    ClaimsModule,
    PaymentsModule,
    DocumentsModule,
    CommissionsModule,
    SupportModule,
    NotificationsModule,
    ReportsModule,
    CmsModule,
    SettingsModule,
    AdminModule,
    IntegrationsModule,
    PublicModule,
    CustomerPortalModule,
    WorkforceModule,
  ],
  providers: [OutboxDispatcherService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}

function resolveCorsOrigins(isProduction: boolean): string[] {
  const origins = new Set<string>();
  const addCsv = (raw?: string) => {
    if (!raw) return;
    for (const entry of raw.split(',')) {
      const trimmed = entry.trim().replace(/\/+$/, '');
      if (trimmed) origins.add(trimmed);
    }
  };
  addCsv(process.env.FRONTEND_ORIGIN);
  addCsv(process.env.APP_URL);
  for (const hostEnv of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (hostEnv?.trim()) origins.add(`https://${hostEnv.trim().replace(/^https?:\/\//, '')}`);
  }
  if (!isProduction) {
    origins.add('http://localhost:3000');
    origins.add('http://localhost:5173');
  }
  return Array.from(origins);
}

async function bootstrap() {
  const env = validateStartupEnv();
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.enableShutdownHooks();
  app.use(
    helmet({
      hsts: env.isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      noSniff: true,
      frameguard: { action: 'deny' },
    }),
  );
  app.use((_req: unknown, res: { setHeader: (k: string, v: string) => void }, next: () => void) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
    next();
  });
  app.enableCors({
    origin: resolveCorsOrigins(env.isProduction),
    credentials: true,
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new GlobalExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('QuickCover Insurance API')
    .setDescription('Modular monolithic REST API v1 — Public, Customer, Admin, Employee & Agent domains (NestJS + Prisma + PostgreSQL)')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(env.port);
  console.log(
    JSON.stringify({
      event: 'api_started',
      url: `http://localhost:${env.port}/api/v1`,
      docs: `http://localhost:${env.port}/api/docs`,
      nodeEnv: env.nodeEnv,
      integrations: env.integrations,
    }),
  );
}

if (!process.env.JEST_WORKER_ID && !process.env.VITEST) {
  bootstrap();
}
