/**
 * Kafka Module
 * 
 * Módulo que disponibiliza o serviço Kafka para toda a aplicação.
 * Configura automaticamente o reconhecimento de tópicos na inicialização.
 */

import { Module } from '@nestjs/common';
import { KafkaService } from './kafka.service';

@Module({
  providers: [KafkaService],
  exports: [KafkaService],
})
export class KafkaModule {}
