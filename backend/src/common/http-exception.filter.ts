import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

function isDatabaseUnavailableError(exception: unknown): boolean {
  if (!exception || typeof exception !== 'object') return false;
  const err = exception as { name?: string; code?: string; errorCode?: string; message?: string };
  const code = err.code ?? err.errorCode;
  if (code === 'P1001' || code === 'P1002' || code === 'P1012' || code === 'P1017') return true;
  if (err.name === 'PrismaClientInitializationError') return true;
  if (typeof err.message === 'string' && err.message.includes("Can't reach database server")) return true;
  return false;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let status: number;
    let payload: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      payload = exception.getResponse();
    } else if (isDatabaseUnavailableError(exception)) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      payload = {
        message: 'Database is currently unreachable. Start PostgreSQL and retry.',
      };
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      payload = { message: 'Internal server error' };
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      path: req.url,
      timestamp: new Date().toISOString(),
      error: typeof payload === 'string' ? { message: payload } : payload,
    });
  }
}
