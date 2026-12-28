import { Controller, Get, Post, Patch, Param, Body, Req, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { AgentVerificationStatus } from '@prisma/client';
import { IsString, IsOptional, IsEnum, IsNumber, Min, Max, MinLength } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';
import { hashPassword } from '../../common/crypto.util';

class RegisterAgentDto {
  @IsString() phone!: string;
  @IsString() @IsOptional() email?: string;
  @IsString() @MinLength(8) password!: string;
  @IsString() fullName!: string;
  @IsString() @IsOptional() city?: string;
  @IsString() @IsOptional() pospLicenseNo?: string;
}

class VerifyAgentDto {
  @IsEnum(AgentVerificationStatus) status!: AgentVerificationStatus;
  @IsNumber() @Min(0) @Max(40) @IsOptional() commissionRatePct?: number;
}

@Injectable()
export class AgentsService {
  constructor(private readonly prisma: PrismaService) {}

  list(status?: AgentVerificationStatus) {
    return this.prisma.agent.findMany({
      where: status ? { verificationStatus: status } : {},
      include: { user: { select: { id: true, phone: true, email: true, isActive: true } }, _count: { select: { policies: true, commissions: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async register(dto: RegisterAgentDto) {
    const role = await this.prisma.role.findUnique({ where: { code: 'AGENT' } });
    const agentCode = `AGT-${Math.floor(10000 + Math.random() * 89999)}`;
    return this.prisma.agent.create({
      data: {
        agentCode,
        fullName: dto.fullName,
        city: dto.city,
        pospLicenseNo: dto.pospLicenseNo,
        verificationStatus: 'PENDING',
        user: {
          create: {
            phone: dto.phone,
            email: dto.email,
            passwordHash: hashPassword(dto.password),
            userType: 'AGENT',
            roles: role ? { create: { roleId: role.id } } : undefined,
          },
        },
      },
      include: { user: { select: { id: true, phone: true, email: true } } },
    });
  }

  async verify(id: string, dto: VerifyAgentDto, actorUserId: string) {
    const existing = await this.prisma.agent.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Agent not found.');
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.agent.update({
        where: { id },
        data: {
          verificationStatus: dto.status,
          commissionRatePct: dto.commissionRatePct ?? existing.commissionRatePct,
          verifiedAt: dto.status === 'VERIFIED' ? new Date() : existing.verifiedAt,
          verifiedByUserId: actorUserId,
        },
      });
      await tx.auditLog.create({
        data: { actorUserId, action: `AGENT_${dto.status}`, entity: 'agents', entityId: id },
      });
      return updated;
    });
  }
}

@ApiTags('agents')
@Controller('agents')
export class AgentsController {
  constructor(private readonly agents: AgentsService) {}

  @Post('register')
  register(@Body() dto: RegisterAgentDto) {
    return this.agents.register(dto);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER')
  list() {
    return this.agents.list();
  }

  @Patch(':id/verify')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @RequirePermissions('agents:verify')
  verify(@Param('id') id: string, @Body() dto: VerifyAgentDto, @Req() req: any) {
    return this.agents.verify(id, dto, req.user.sub);
  }
}

@Module({ imports: [AuthModule], controllers: [AgentsController], providers: [AgentsService] })
export class AgentsModule {}
