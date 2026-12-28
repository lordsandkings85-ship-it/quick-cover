import { Controller, Get, Post, Patch, Param, Body, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { IsString, IsOptional, IsBoolean, MinLength } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';
import { hashPassword } from '../../common/crypto.util';

class CreateEmployeeDto {
  @IsString() phone!: string;
  @IsString() @IsOptional() email?: string;
  @IsString() @MinLength(8) password!: string;
  @IsString() employeeCode!: string;
  @IsString() fullName!: string;
  @IsString() designation!: string;
  @IsString() department!: string;
  @IsString() roleCode!: string;
}

class UpdateEmployeeDto {
  @IsString() @IsOptional() designation?: string;
  @IsString() @IsOptional() department?: string;
  @IsBoolean() @IsOptional() isActive?: boolean;
}

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.employee.findMany({
      include: { user: { select: { id: true, phone: true, email: true, isActive: true, roles: { include: { role: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateEmployeeDto) {
    const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
    if (!role) throw new NotFoundException(`Role "${dto.roleCode}" not found.`);

    return this.prisma.employee.create({
      data: {
        employeeCode: dto.employeeCode,
        fullName: dto.fullName,
        designation: dto.designation,
        department: dto.department,
        user: {
          create: {
            phone: dto.phone,
            email: dto.email,
            passwordHash: hashPassword(dto.password),
            userType: 'EMPLOYEE',
            roles: { create: { roleId: role.id } },
          },
        },
      },
      include: { user: { select: { id: true, phone: true, email: true } } },
    });
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    const emp = await this.prisma.employee.findUnique({ where: { id } });
    if (!emp) throw new NotFoundException('Employee not found.');
    return this.prisma.employee.update({ where: { id }, data: dto });
  }
}

@ApiTags('employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'OPERATIONS_MANAGER', 'INSURANCE_MANAGER')
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Get()
  list() {
    return this.employees.list();
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateEmployeeDto) {
    return this.employees.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN', 'OPERATIONS_MANAGER')
  update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.employees.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [EmployeesController], providers: [EmployeesService] })
export class EmployeesModule {}
