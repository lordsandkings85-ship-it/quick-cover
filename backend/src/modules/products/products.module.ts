import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Injectable, Module, NotFoundException } from '@nestjs/common';
import { InsuranceCategory } from '@prisma/client';
import { IsString, IsEnum, IsNumber, IsBoolean, IsOptional, Min, Max } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class CreateProductDto {
  @IsString() insurerId!: string;
  @IsString() code!: string;
  @IsString() name!: string;
  @IsEnum(InsuranceCategory) category!: InsuranceCategory;
  @IsNumber() @Min(0) @Max(28) gstRatePct!: number;
  @IsString() taxTreatment!: string;
}

class UpdateProductDto {
  @IsString() @IsOptional() name?: string;
  @IsNumber() @Min(0) @Max(28) @IsOptional() gstRatePct?: number;
  @IsBoolean() @IsOptional() isActive?: boolean;
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  list(category?: InsuranceCategory) {
    return this.prisma.insuranceProduct.findMany({
      where: category ? { category, isActive: true } : {},
      include: { insurer: true, coverages: true, addons: true },
      orderBy: { name: 'asc' },
    });
  }

  listCategories() {
    return Object.values(InsuranceCategory);
  }

  async findById(id: string) {
    const p = await this.prisma.insuranceProduct.findUnique({
      where: { id },
      include: { insurer: true, coverages: true, addons: true },
    });
    if (!p) throw new NotFoundException('Product not found.');
    return p;
  }

  create(dto: CreateProductDto) {
    return this.prisma.insuranceProduct.create({ data: dto });
  }

  async update(id: string, dto: UpdateProductDto) {
    const p = await this.prisma.insuranceProduct.findUnique({ where: { id } });
    if (!p) throw new NotFoundException('Product not found.');
    return this.prisma.insuranceProduct.update({ where: { id }, data: dto });
  }
}

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query('category') category?: InsuranceCategory) {
    return this.products.list(category);
  }

  @Get('categories')
  categories() {
    return this.products.listCategories();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.products.findById(id);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'INSURANCE_MANAGER')
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'INSURANCE_MANAGER')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [ProductsController], providers: [ProductsService] })
export class ProductsModule {}
