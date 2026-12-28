import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  Injectable,
  Module,
  NotFoundException,
} from '@nestjs/common';
import { IsString, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateTaskDto {
  @IsString() title!: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() priority?: string;
  @IsString() @IsOptional() dueDate?: string;
}

class UpdateTaskDto {
  @IsString() @IsOptional() status?: string;
  @IsString() @IsOptional() priority?: string;
  @IsString() @IsOptional() note?: string;
}

class CreateLeadDto {
  @IsString() fullName!: string;
  @IsString() phone!: string;
  @IsString() @IsOptional() email?: string;
  @IsString() productCode!: string;
  @IsNumber() @Min(0) @IsOptional() estPremium?: number;
}

class UpdateLeadDto {
  @IsString() @IsOptional() status?: string;
  @IsString() @IsOptional() notes?: string;
}

class CommissionDisputeDto {
  @IsString() @IsOptional() commissionId?: string;
  @IsString() reason!: string;
}

class AnnouncementDto {
  @IsString() title!: string;
  @IsString() body!: string;
  @IsString() @IsOptional() audience?: string;
}

const EMPLOYEE_ROLES = [
  'SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN', 'INSURANCE_MANAGER',
  'OPERATIONS_MANAGER', 'SALES_EXECUTIVE', 'UNDERWRITER', 'CLAIMS_MANAGER',
  'CLAIMS_EXECUTIVE', 'CUSTOMER_SUPPORT', 'FINANCE_EXECUTIVE', 'FINANCE_MANAGER',
  'SUPPORT_MANAGER',
];

@Injectable()
export class WorkforceService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveEmployee(userId: string) {
    return this.prisma.employee.findUnique({ where: { userId } });
  }

  private async resolveAgent(userId: string) {
    const agt = await this.prisma.agent.findUnique({
      where: { userId },
      include: { user: { select: { id: true, phone: true, email: true, isActive: true } } },
    });
    if (!agt) throw new NotFoundException('Agent profile not found for this account.');
    return agt;
  }

  async employeeDashboard(userId: string) {
    const emp = await this.resolveEmployee(userId);
    const taskFilter = emp ? { assignedEmpId: emp.id } : {};
    const [openTasks, completedTasks, pendingClaims, openTickets, announcements] = await Promise.all([
      this.prisma.task.count({ where: { ...taskFilter, status: { in: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'] } } }),
      this.prisma.task.count({ where: { ...taskFilter, status: 'COMPLETED' } }),
      this.prisma.claim.count({ where: { status: { in: ['REGISTERED', 'UNDER_REVIEW', 'DOCUMENTS_REQUIRED'] } } }),
      this.prisma.supportTicket.count({ where: { status: { not: 'RESOLVED' } } }),
      this.prisma.internalAnnouncement.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);
    return { openTasks, completedTasks, pendingClaims, openTickets, announcements };
  }

  async listTasks(userId: string) {
    const emp = await this.resolveEmployee(userId);
    return this.prisma.task.findMany({
      where: emp ? { assignedEmpId: emp.id } : {},
      include: { comments: true, history: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async createTask(userId: string, dto: CreateTaskDto) {
    const emp = await this.resolveEmployee(userId);
    const taskRef = `TSK-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          taskRef,
          title: dto.title,
          description: dto.description,
          priority: dto.priority || 'MEDIUM',
          status: emp ? 'ASSIGNED' : 'OPEN',
          assignedEmpId: emp?.id ?? null,
          assignedById: userId,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        },
      });
      await tx.taskHistory.create({
        data: { taskId: task.id, actorId: userId, toState: task.status, note: 'Task created.' },
      });
      return task;
    });
  }

  async updateTask(userId: string, id: string, dto: UpdateTaskDto) {
    const existing = await this.prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Task not found.');
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.task.update({
        where: { id },
        data: {
          status: dto.status ?? existing.status,
          priority: dto.priority ?? existing.priority,
          completedAt: dto.status === 'COMPLETED' ? new Date() : existing.completedAt,
        },
      });
      if (dto.status && dto.status !== existing.status) {
        await tx.taskHistory.create({
          data: { taskId: id, actorId: userId, fromState: existing.status, toState: dto.status, note: dto.note },
        });
      }
      return updated;
    });
  }

  async commentTask(userId: string, taskId: string, body: string) {
    const existing = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) throw new NotFoundException('Task not found.');
    return this.prisma.taskComment.create({ data: { taskId, authorId: userId, body } });
  }

  async agentDashboard(userId: string) {
    const agt = await this.resolveAgent(userId);
    const [leads, customers, policies, commissions] = await Promise.all([
      this.prisma.lead.count({ where: { assignedAgtId: agt.id } }),
      this.prisma.customer.count({ where: { assignedAgtId: agt.id } }),
      this.prisma.policy.count({ where: { agentId: agt.id } }),
      this.prisma.commission.aggregate({ where: { agentId: agt.id }, _sum: { amount: true } }),
    ]);
    return {
      agent: { id: agt.id, verificationStatus: agt.verificationStatus, phone: agt.user.phone, email: agt.user.email },
      metrics: { leads, customers, policies, totalCommission: Number(commissions._sum.amount ?? 0) },
    };
  }

  async agentLeads(userId: string) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.lead.findMany({ where: { assignedAgtId: agt.id }, orderBy: { createdAt: 'desc' } });
  }

  async createAgentLead(userId: string, dto: CreateLeadDto) {
    const agt = await this.resolveAgent(userId);
    const leadRef = `LD-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.$transaction(async (tx) => {
      const lead = await tx.lead.create({
        data: {
          leadRef,
          fullName: dto.fullName,
          phone: dto.phone,
          email: dto.email,
          productCode: dto.productCode,
          estPremium: dto.estPremium,
          source: 'AGENT',
          assignedAgtId: agt.id,
        },
      });
      await tx.leadActivity.create({ data: { leadId: lead.id, actorId: userId, action: 'CREATED', note: 'Lead registered by agent.' } });
      return lead;
    });
  }

  async agentCustomers(userId: string) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.customer.findMany({
      where: { assignedAgtId: agt.id },
      select: { id: true, fullName: true, city: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async agentPolicies(userId: string) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.policy.findMany({
      where: { agentId: agt.id },
      include: { product: true, insurer: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async agentCommissions(userId: string) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.commission.findMany({
      where: { agentId: agt.id },
      include: { policy: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async agentCredentials(userId: string) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.agentCredential.findMany({ where: { agentId: agt.id }, orderBy: { createdAt: 'desc' } });
  }

  async createDispute(userId: string, dto: CommissionDisputeDto) {
    const agt = await this.resolveAgent(userId);
    return this.prisma.commissionDispute.create({
      data: { agentId: agt.id, commissionId: dto.commissionId, reason: dto.reason },
    });
  }

  listAnnouncements() {
    return this.prisma.internalAnnouncement.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  }

  createAnnouncement(userId: string, dto: AnnouncementDto) {
    return this.prisma.internalAnnouncement.create({
      data: { title: dto.title, body: dto.body, audience: dto.audience || 'ALL', authorId: userId },
    });
  }
}

@ApiTags('employee')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...EMPLOYEE_ROLES)
@Controller('employee')
export class EmployeePortalController {
  constructor(private readonly workforce: WorkforceService, private readonly prisma: PrismaService) {}

  @Get('dashboard') dashboard(@Req() req: any) { return this.workforce.employeeDashboard(req.user.sub); }
  @Get('tasks') tasks(@Req() req: any) { return this.workforce.listTasks(req.user.sub); }
  @Post('tasks') createTask(@Req() req: any, @Body() dto: CreateTaskDto) { return this.workforce.createTask(req.user.sub, dto); }
  @Patch('tasks/:id') updateTask(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateTaskDto) { return this.workforce.updateTask(req.user.sub, id, dto); }
  @Post('tasks/:id/comments') commentTask(@Req() req: any, @Param('id') id: string, @Body() body: { body: string }) { return this.workforce.commentTask(req.user.sub, id, body.body); }
  @Get('customers') customers() { return this.prisma.customer.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Get('leads') leads() { return this.prisma.lead.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Patch('leads/:id') updateLead(@Param('id') id: string, @Body() dto: UpdateLeadDto) { return this.prisma.lead.update({ where: { id }, data: dto }); }
  @Get('quotes') quotes() { return this.prisma.quote.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Get('proposals') proposals() { return this.prisma.proposal.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Get('claims') claims() { return this.prisma.claim.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Get('support-tickets') tickets() { return this.prisma.supportTicket.findMany({ take: 50, orderBy: { createdAt: 'desc' } }); }
  @Get('performance') performance(@Req() req: any) { return this.workforce.employeeDashboard(req.user.sub); }
  @Get('notifications') notifications() { return this.workforce.listAnnouncements(); }
}

@ApiTags('agent')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('AGENT', 'ADMIN', 'SUPER_ADMIN')
@Controller('agent')
export class AgentPortalController {
  constructor(private readonly workforce: WorkforceService, private readonly prisma: PrismaService) {}

  @Get('dashboard') dashboard(@Req() req: any) { return this.workforce.agentDashboard(req.user.sub); }
  @Get('profile') profile(@Req() req: any) { return this.workforce.agentDashboard(req.user.sub); }
  @Get('credentials') credentials(@Req() req: any) { return this.workforce.agentCredentials(req.user.sub); }
  @Get('leads') leads(@Req() req: any) { return this.workforce.agentLeads(req.user.sub); }
  @Post('leads') createLead(@Req() req: any, @Body() dto: CreateLeadDto) { return this.workforce.createAgentLead(req.user.sub, dto); }
  @Patch('leads/:id') updateLead(@Param('id') id: string, @Body() dto: UpdateLeadDto) { return this.prisma.lead.update({ where: { id }, data: dto }); }
  @Get('customers') customers(@Req() req: any) { return this.workforce.agentCustomers(req.user.sub); }
  @Get('products') products() { return this.prisma.insuranceProduct.findMany({ where: { isActive: true }, include: { insurer: true } }); }
  @Get('policies') policies(@Req() req: any) { return this.workforce.agentPolicies(req.user.sub); }
  @Get('commissions') commissions(@Req() req: any) { return this.workforce.agentCommissions(req.user.sub); }
  @Get('commission-statements') statements(@Req() req: any) { return this.workforce.agentCommissions(req.user.sub); }
  @Post('commission-disputes') dispute(@Req() req: any, @Body() dto: CommissionDisputeDto) { return this.workforce.createDispute(req.user.sub, dto); }
  @Get('notifications') notifications() { return this.workforce.listAnnouncements(); }
}

@ApiTags('admin-workforce')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'ORGANIZATION_ADMIN', 'ADMIN')
@Controller('admin')
export class WorkforceAdminController {
  constructor(private readonly workforce: WorkforceService) {}

  @Get('announcements') listAnnouncements() { return this.workforce.listAnnouncements(); }
  @Post('announcements') postAnnouncement(@Req() req: any, @Body() dto: AnnouncementDto) { return this.workforce.createAnnouncement(req.user.sub, dto); }
}

@Module({
  imports: [AuthModule],
  controllers: [EmployeePortalController, AgentPortalController, WorkforceAdminController],
  providers: [WorkforceService],
})
export class WorkforceModule {}
