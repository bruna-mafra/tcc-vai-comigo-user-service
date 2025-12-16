/**
 * HTTP Exception Filter
 * 
 * Filtro global para tratar exceções HTTP e retornar respostas padronizadas.
 * Implementa tratamento consistente de erros para toda a aplicação.
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Extrair mensagem e detalhes do erro
    let message = exception.message;
    let errorDetail = '';

    if (typeof exceptionResponse === 'object') {
      const response = exceptionResponse as any;
      message = response.message || exception.message;
      errorDetail = response.error || '';
    }

    const errorResponse: ErrorResponse = {
      statusCode: status,
      message,
      error: errorDetail,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log do erro
    if (status >= 500) {
      this.logger.error(
        `[${request.method}] ${request.url}`,
        exception.stack,
      );
    } else {
      this.logger.warn(
        `[${request.method}] ${request.url} - ${status} ${message}`,
      );
    }

    response.status(status).json(errorResponse);
  }
}
