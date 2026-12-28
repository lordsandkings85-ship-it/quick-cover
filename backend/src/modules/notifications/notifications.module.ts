import { Controller, Get, Post, Body, UseGuards, Injectable, Module } from '@nestjs/common';
import { IsString, IsOptional, IsIn } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class SendNotificationDto {
  @IsString() userId!: string;
  @IsIn(['EMAIL', 'SMS', 'WHATSAPP']) channel!: 'EMAIL' | 'SMS' | 'WHATSAPP';
  @IsString() eventType!: string;
  @IsString() @IsOptional() subject?: string;
  @IsString() body!: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async queue(dto: SendNotificationDto) {
    const providerConfigured =
      (dto.channel === 'EMAIL' && Boolean(process.env.RESEND_API_KEY)) ||
      (dto.channel === 'SMS' && Boolean(process.env.MSG91_AUTH_KEY)) ||
      (dto.channel === 'WHATSAPP' && Boolean(process.env.WHATSAPP_ACCESS_TOKEN));

    return this.prisma.notification.create({
      data: {
        userId: dto.userId,
        channel: dto.channel,
        eventType: dto.eventType,
        subject: dto.subject,
        body: dto.body,
        status: providerConfigured ? 'QUEUED' : 'AWAITING_PROVIDER_KEY',
      },
    });
  }
}

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'OPERATIONS_MANAGER', 'CUSTOMER_SUPPORT')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list() {
    return this.notifications.list();
  }

  @Post()
  queue(@Body() dto: SendNotificationDto) {
    return this.notifications.queue(dto);
  }
}

@Module({ imports: [AuthModule], controllers: [NotificationsController], providers: [NotificationsService] })
export class NotificationsModule {}
