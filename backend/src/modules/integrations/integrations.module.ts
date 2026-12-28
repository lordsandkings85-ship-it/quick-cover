import { Controller, Get, Post, Param, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';
import { RazorpayAdapter } from './adapters/razorpay.adapter';
import { ResendEmailAdapter, SmsOtpAdapter, WhatsAppBusinessAdapter } from './adapters/communication.adapters';
import { ObjectStorageAdapter } from './adapters/storage.adapter';

interface ProviderDescriptor {
  id: string;
  name: string;
  category: string;
  capabilities: string[];
  isConfigured: () => boolean;
}

@Injectable()
export class IntegrationsRegistryService {
  private readonly razorpay = new RazorpayAdapter();
  private readonly resend = new ResendEmailAdapter();
  private readonly sms = new SmsOtpAdapter();
  private readonly whatsapp = new WhatsAppBusinessAdapter();
  private readonly storage = new ObjectStorageAdapter();

  private readonly providers: ProviderDescriptor[] = [
    {
      id: 'razorpay',
      name: 'Razorpay Payment Gateway',
      category: 'PAYMENTS',
      capabilities: ['orders', 'verify', 'webhooks', 'refunds'],
      isConfigured: () => this.razorpay.isConfigured() && this.razorpay.hasWebhookSecret(),
    },
    {
      id: 'resend',
      name: 'Resend Email Service',
      category: 'EMAIL',
      capabilities: ['transactional_email'],
      isConfigured: () => this.resend.isConfigured(),
    },
    {
      id: 'sms_otp',
      name: 'MSG91 / Twilio SMS OTP',
      category: 'SMS',
      capabilities: ['otp_delivery'],
      isConfigured: () => this.sms.isConfigured(),
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business Platform',
      category: 'WHATSAPP',
      capabilities: ['approved_templates'],
      isConfigured: () => this.whatsapp.isConfigured(),
    },
    {
      id: 'object_storage',
      name: 'Private S3 Object Storage',
      category: 'STORAGE',
      capabilities: ['private_upload', 'signed_download'],
      isConfigured: () => this.storage.isConfigured(),
    },
    {
      id: 'insurers',
      name: 'Authorized IRDAI Insurer APIs',
      category: 'INSURER',
      capabilities: ['quotes', 'proposals', 'issuance', 'renewals'],
      isConfigured: () => Boolean(process.env.INSURER_API_BASE_URL && process.env.INSURER_API_KEY),
    },
  ];

  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.providers.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      capabilities: p.capabilities,
      status: p.isConfigured() ? 'SANDBOX' : 'NOT_CONFIGURED',
    }));
  }

  getHealth(id: string) {
    const p = this.providers.find((x) => x.id === id);
    if (!p) throw new NotFoundException(`Integration provider "${id}" not found.`);
    const configured = p.isConfigured();
    return {
      providerId: p.id,
      name: p.name,
      status: configured ? 'SANDBOX' : 'NOT_CONFIGURED',
      checkedAt: new Date().toISOString(),
    };
  }

  listLogs(id: string) {
    return this.prisma.integrationEvent.findMany({
      where: { provider: id },
      orderBy: { recordedAt: 'desc' },
      take: 50,
    });
  }

  async testProbe(id: string) {
    const health = this.getHealth(id);
    await this.prisma.integrationEvent.create({
      data: {
        provider: id,
        eventType: 'HEALTH_PROBE',
        status: health.status,
        message: health.status === 'NOT_CONFIGURED' ? 'Missing environment credentials.' : 'Configuration detected.',
      },
    });
    return health;
  }
}

@ApiTags('admin-integrations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN')
@Controller('admin/integrations')
export class IntegrationsController {
  constructor(private readonly registry: IntegrationsRegistryService) {}

  @Get(':id')
  one(@Param('id') id: string) { return this.registry.getHealth(id); }

  @Get(':id/health')
  health(@Param('id') id: string) { return this.registry.getHealth(id); }

  @Get(':id/logs')
  logs(@Param('id') id: string) { return this.registry.listLogs(id); }

  @Post(':id/test')
  test(@Param('id') id: string) { return this.registry.testProbe(id); }
}

@Module({
  imports: [AuthModule],
  controllers: [IntegrationsController],
  providers: [IntegrationsRegistryService],
  exports: [IntegrationsRegistryService],
})
export class IntegrationsModule {}
