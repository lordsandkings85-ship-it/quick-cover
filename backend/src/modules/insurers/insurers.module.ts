import { Controller, Get, Post, Patch, Param, Body, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateInsurerDto {
  @IsString() code!: string;
  @IsString() name!: string;
  @IsString() @IsOptional() irdaiRegNo?: string;
  @IsString() @IsOptional() apiAdapterKey?: string;
}

class UpdateInsurerDto {
  @IsString() @IsOptional() name?: string;
  @IsBoolean() @IsOptional() isActive?: boolean;
}

@Injectable()
export class InsurersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.insuranceCompany.findMany({
      include: { _count: { select: { products: true, policies: true } } },
      orderBy: { name: 'asc' },
    });
  }

  create(dto: CreateInsurerDto) {
    return this.prisma.insuranceCompany.create({ data: dto });
  }

  async update(id: string, dto: UpdateInsurerDto) {
    const existing = await this.prisma.insuranceCompany.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Insurer not found.');
    return this.prisma.insuranceCompany.update({ where: { id }, data: dto });
  }
}

@ApiTags('insurers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('insurers')
export class InsurersController {
  constructor(private readonly insurers: InsurersService) {}

  @Get()
  list() {
    return this.insurers.list();
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateInsurerDto) {
    return this.insurers.create(dto);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(@Param('id') id: string, @Body() dto: UpdateInsurerDto) {
    return this.insurers.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [InsurersController], providers: [InsurersService] })
export class InsurersModule {}
