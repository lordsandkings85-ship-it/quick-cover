import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

/**
 * Propagates correlation IDs (`x-request-id`) and writes structured JSON access logs
 * without ever recording passwords, OTPs, tokens, cookies, or request bodies.
 */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const incoming = req.headers['x-request-id'];
    const requestId = typeof incoming === 'string' && incoming.trim().length > 0 ? incoming.trim().slice(0, 64) : `req-${randomUUID()}`;
    (req as any).requestId = requestId;
    res.setHeader('x-request-id', requestId);

    const start = Date.now();
    res.on('finish', () => {
      const logEntry = {
        level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        statusCode: res.statusCode,
        durationMs: Date.now() - start,
        timestamp: new Date().toISOString(),
      };
      if (process.env.NODE_ENV !== 'test') {
        console.log(JSON.stringify(logEntry));
      }
    });

    next();
  }
}
