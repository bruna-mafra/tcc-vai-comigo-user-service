/**
 * App Module
 * 
 * Módulo raiz da aplicação.
 * Configura:
 * - Variáveis de ambiente via ConfigModule
 * - Banco de dados PostgreSQL via TypeORM
 * - Módulos de funcionalidade (Users, Auth, Kafka, S3)
 * - Filtros de exceção global
 */

import { Module, GlobalModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER } from '@nestjs/core';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { KafkaModule } from './kafka/kafka.module';
import { S3Module } from './s3/s3.module';
import { User } from './users/entities';
import { HttpExceptionFilter } from './common';

@Module({
  imports: [
    // Carrega variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Configura TypeORM com PostgreSQL
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DATABASE_HOST', 'localhost'),
        port: configService.get<number>('DATABASE_PORT', 5432),
        username: configService.get<string>('DATABASE_USER', 'user'),
        password: configService.get<string>('DATABASE_PASSWORD', 'password'),
        database: configService.get<string>('DATABASE_NAME', 'vai_comigo_users'),
        entities: [User],
        synchronize: configService.get<string>('NODE_ENV', 'development') === 'development',
        logging: configService.get<string>('NODE_ENV', 'development') === 'development',
        cache: {
          duration: 60000, // 1 minuto de cache
        },
      }),
    }),

    // Módulos de funcionalidade
    UsersModule,
    AuthModule,
    KafkaModule,
    S3Module,
  ],
  providers: [
    // Filtro global de exceções HTTP
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
