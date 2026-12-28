import { Controller, Get, Post, Patch, Param, Body, UseGuards, Injectable, Module } from '@nestjs/common';
import { TicketStatus } from '@prisma/client';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateTicketDto {
  @IsString() customerId!: string;
  @IsString() @IsOptional() policyNumber?: string;
  @IsString() subject!: string;
  @IsString() @IsOptional() priority?: string;
}

class UpdateTicketDto {
  @IsEnum(TicketStatus) status!: TicketStatus;
  @IsString() @IsOptional() assignedEmpId?: string;
}

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.supportTicket.findMany({
      include: { customer: true, assignedEmp: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  create(dto: CreateTicketDto) {
    const ticketRef = `TKT-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.supportTicket.create({
      data: {
        ticketRef,
        customerId: dto.customerId,
        policyNumber: dto.policyNumber,
        subject: dto.subject,
        priority: dto.priority ?? 'NORMAL',
        status: 'OPEN',
      },
    });
  }

  update(id: string, dto: UpdateTicketDto) {
    return this.prisma.supportTicket.update({ where: { id }, data: dto });
  }
}

@ApiTags('support')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get('tickets')
  list() {
    return this.support.list();
  }

  @Post('tickets')
  create(@Body() dto: CreateTicketDto) {
    return this.support.create(dto);
  }

  @Patch('tickets/:id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'CUSTOMER_SUPPORT', 'SUPPORT_MANAGER', 'OPERATIONS_MANAGER', 'INSURANCE_MANAGER')
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.support.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [SupportController], providers: [SupportService] })
export class SupportModule {}
