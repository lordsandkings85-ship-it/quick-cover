import { Controller, Get, Put, Param, Body, UseGuards, Injectable, Module } from '@nestjs/common';
import { IsObject, IsString, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class UpsertCmsDto {
  @IsObject() value!: Record<string, any>;
  @IsString() @IsOptional() description?: string;
}

@Injectable()
export class CmsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.systemSetting.findMany({
      where: { key: { startsWith: 'cms:' } },
      orderBy: { key: 'asc' },
    });
  }

  upsert(slug: string, dto: UpsertCmsDto) {
    const key = `cms:${slug}`;
    return this.prisma.systemSetting.upsert({
      where: { key },
      update: { value: dto.value, description: dto.description },
      create: { key, value: dto.value, description: dto.description },
    });
  }
}

@ApiTags('cms')
@Controller('cms')
export class CmsController {
  constructor(private readonly cms: CmsService) {}

  @Get()
  list() {
    return this.cms.list();
  }

  @Put(':slug')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  upsert(@Param('slug') slug: string, @Body() dto: UpsertCmsDto) {
    return this.cms.upsert(slug, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [CmsController], providers: [CmsService] })
export class CmsModule {}
