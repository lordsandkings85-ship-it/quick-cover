import { Controller, Get, Put, Param, Body, UseGuards, Injectable, Module } from '@nestjs/common';
import { IsObject, IsString, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard, RolesGuard, Roles, RequirePermissions } from '../../common/auth.guards';
import { AuthModule } from '../auth/auth.module';

class UpdateSettingDto {
  @IsObject() value!: Record<string, any>;
  @IsString() @IsOptional() description?: string;
}

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
  }

  upsert(key: string, dto: UpdateSettingDto) {
    return this.prisma.systemSetting.upsert({
      where: { key },
      update: { value: dto.value, description: dto.description },
      create: { key, value: dto.value, description: dto.description },
    });
  }
}

@ApiTags('settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  list() {
    return this.settings.list();
  }

  @Put(':key')
  @RequirePermissions('settings:write')
  upsert(@Param('key') key: string, @Body() dto: UpdateSettingDto) {
    return this.settings.upsert(key, dto);
  }
}

@Module({ imports: [AuthModule], controllers: [SettingsController], providers: [SettingsService] })
export class SettingsModule {}
