import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { validateStartupEnv } from '../../config/env.config';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  liveness() {
    return {
      status: 'ok',
      service: 'quickcover-api',
      timestamp: new Date().toISOString(),
    };
  }

  async readiness() {
    const env = validateStartupEnv();
    let database: 'connected' | 'unreachable' = 'unreachable';
    if (env.integrations.database) {
      try {
        await this.prisma.$queryRaw`SELECT 1`;
        database = 'connected';
      } catch {
        database = 'unreachable';
      }
    }

    return {
      status: database === 'connected' ? 'ready' : 'degraded',
      database,
      integrations: env.integrations,
      timestamp: new Date().toISOString(),
    };
  }
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  live() {
    return this.health.liveness();
  }

  @Get('ready')
  ready() {
    return this.health.readiness();
  }
}

@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
