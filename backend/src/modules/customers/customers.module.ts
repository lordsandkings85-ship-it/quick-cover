import { Controller, Get, Patch, Param, Body, Query, Req, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class UpdateCustomerDto {
  @IsString() @IsOptional() fullName?: string;
  @IsString() @IsOptional() city?: string;
  @IsString() @IsOptional() pincode?: string;
  @IsString() @IsOptional() ckycId?: string;
  @IsString() @IsOptional() assignedEmpId?: string;
  @IsString() @IsOptional() assignedAgtId?: string;
}

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  list(search?: string, page = 1, pageSize = 25) {
    const skip = Math.max(0, (page - 1) * pageSize);
    const where = search
      ? { OR: [{ fullName: { contains: search, mode: 'insensitive' as const } }, { city: { contains: search, mode: 'insensitive' as const } }, { user: { phone: { contains: search } } }] }
      : {};
    return this.prisma.customer.findMany({
      where,
      include: { user: { select: { id: true, phone: true, email: true, isActive: true, lastLoginAt: true } }, _count: { select: { policies: true, claims: true } } },
      skip,
      take: Math.min(100, pageSize),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUserId(userId: string) {
    const c = await this.prisma.customer.findUnique({
      where: { userId },
      include: { user: { select: { id: true, phone: true, email: true, isActive: true } }, policies: true, claims: true, tickets: true },
    });
    if (!c) throw new NotFoundException('Customer profile not found.');
    return c;
  }

  async updateByUserId(userId: string, dto: UpdateCustomerDto) {
    const existing = await this.findByUserId(userId);
    return this.prisma.customer.update({
      where: { id: existing.id },
      data: {
        fullName: dto.fullName,
        city: dto.city,
        pincode: dto.pincode,
        ckycId: dto.ckycId,
      },
    });
  }

  async findById(id: string) {
    const c = await this.prisma.customer.findUnique({
      where: { id },
      include: { user: { select: { id: true, phone: true, email: true, isActive: true } }, policies: true, claims: true, tickets: true },
    });
    if (!c) throw new NotFoundException('Customer not found.');
    return c;
  }

  async update(id: string, dto: UpdateCustomerDto) {
    await this.findById(id);
    return this.prisma.customer.update({ where: { id }, data: dto });
  }
}

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get('me')
  me(@Req() req: any) {
    return this.customers.findByUserId(req.user.sub);
  }

  @Patch('me')
  updateMe(@Req() req: any, @Body() dto: UpdateCustomerDto) {
    return this.customers.updateByUserId(req.user.sub, dto);
  }

  @Get()
  @Roles('ADMIN', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER', 'SALES_EXECUTIVE', 'CUSTOMER_SUPPORT')
  list(@Query('search') search?: string, @Query('page') page = '1', @Query('pageSize') pageSize = '25') {
    return this.customers.list(search, Number(page) || 1, Number(pageSize) || 25);
  }

  @Get(':id')
  @Roles('ADMIN', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER', 'SALES_EXECUTIVE', 'CUSTOMER_SUPPORT')
  findOne(@Param('id') id: string) {
    return this.customers.findById(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'INSURANCE_MANAGER', 'OPERATIONS_MANAGER', 'CUSTOMER_SUPPORT')
  update(@Param('id') id: string, @Body() dto: UpdateCustomerDto) {
    return this.customers.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [CustomersController], providers: [CustomersService] })
export class CustomersModule {}
