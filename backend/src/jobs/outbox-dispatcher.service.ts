import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.module';

const MAX_OUTBOX_ATTEMPTS = 5;

/**
 * Transactional outbox dispatcher designed to run from a BullMQ worker or cron job.
 * Marks permanently failing events as DEAD_LETTER after MAX_OUTBOX_ATTEMPTS with
 * bounded exponential backoff between retries.
 */
@Injectable()
export class OutboxDispatcherService {
  constructor(private readonly prisma: PrismaService) {}

  async processBatch(
    handler: (topic: string, payload: Record<string, unknown>, aggregateId: string) => Promise<void>,
    batchSize = 20,
  ): Promise<{ processed: number; failed: number; deadLettered: number }> {
    const now = new Date();
    const pending = await this.prisma.outboxEvent.findMany({
      where: {
        status: 'PENDING',
        OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: now } }],
      },
      orderBy: { createdAt: 'asc' },
      take: Math.min(100, batchSize),
    });

    let processed = 0;
    let failed = 0;
    let deadLettered = 0;

    for (const evt of pending) {
      try {
        await handler(evt.topic, (evt.payload as Record<string, unknown>) ?? {}, evt.aggregateId);
        await this.prisma.outboxEvent.update({
          where: { id: evt.id },
          data: { status: 'DISPATCHED', dispatchedAt: new Date(), lastError: null },
        });
        processed += 1;
      } catch (err) {
        const nextAttempts = evt.attempts + 1;
        const message = err instanceof Error ? err.message : 'Outbox handler error';
        if (nextAttempts >= MAX_OUTBOX_ATTEMPTS) {
          await this.prisma.outboxEvent.update({
            where: { id: evt.id },
            data: { status: 'DEAD_LETTER', attempts: nextAttempts, lastError: message },
          });
          deadLettered += 1;
        } else {
          const backoffMs = Math.min(30 * 60 * 1000, 15_000 * 2 ** (nextAttempts - 1));
          await this.prisma.outboxEvent.update({
            where: { id: evt.id },
            data: {
              attempts: nextAttempts,
              lastError: message,
              nextRetryAt: new Date(Date.now() + backoffMs),
            },
          });
          failed += 1;
        }
      }
    }

    return { processed, failed, deadLettered };
  }
}
