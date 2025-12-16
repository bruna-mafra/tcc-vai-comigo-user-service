/**
 * Main Entry Point
 * 
 * Arquivo de inicialização da aplicação NestJS.
 * Configura:
 * - Port do servidor
 * - Validação global de DTOs
 * - Documentação Swagger (opcional)
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.SERVICE_PORT || 3001;
  const logger = new Logger('Bootstrap');

  // Pipe global para validação de DTOs
  // Valida todas as requisições contra os DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove campos não definidos no DTO
      forbidNonWhitelisted: true, // Lança erro se houver campos extras
      transform: true, // Transforma automaticamente tipos
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Habilita CORS (adaptá-lo conforme necessário)
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Inicia o servidor
  await app.listen(port, () => {
    logger.log(`🚀 User Service listening on port ${port}`);
    logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

bootstrap().catch((error) => {
  const logger = new Logger('Bootstrap');
  logger.error('Failed to start application', error);
  process.exit(1);
});
