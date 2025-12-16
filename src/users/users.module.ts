/**
 * Users Module
 * 
 * Módulo que agrupa toda a funcionalidade de gerenciamento de usuários.
 * Implementa o padrão Modular do NestJS para melhor organização.
 * 
 * Dependências:
 * - TypeORM para persistência de dados
 * - KafkaModule para publicação de eventos
 * - S3Module para gerenciamento de imagens
 * - ConfigModule para variáveis de ambiente
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UsersRepository } from './repositories';
import { User } from './entities';
import { KafkaModule } from '../kafka/kafka.module';
import { S3Module } from '../s3/s3.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    KafkaModule,
    S3Module,
  ],
  providers: [UsersService, UsersRepository],
  controllers: [UsersController],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
