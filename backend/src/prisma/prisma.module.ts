import { Global, Injectable, Module, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    if (!process.env.DATABASE_URL) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('DATABASE_URL is required in production.');
      }
      console.warn(
        '[Prisma] DATABASE_URL is not set. Starting in degraded mode (health/docs work; DB routes require backend/.env).',
      );
      return;
    }

    try {
      await this.$connect();
    } catch (err) {
      if (process.env.NODE_ENV === 'production') throw err;
      console.warn(
        '[Prisma] Could not connect to PostgreSQL. Verify DATABASE_URL in backend/.env and that Postgres is running.',
      );
    }
  }

  async onModuleDestroy() {
    if (process.env.DATABASE_URL) {
      await this.$disconnect().catch(() => undefined);
    }
  }
}

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
